import { NotFoundError, ServiceUnavailableError } from "../errors";
import { Direction, Movie, Swipe } from "../types/movie";
import movieRepository from "../repositories/movie.repository";
import { rank } from "./recommendation";
import logger = require("../utils/logger");
import swipeRepository from "../repositories/swipe.repository";
import { catalog as defaultCatalog, CatalogSource } from "../repositories/catalog";

const LOW_WATER = 10;
const PAGES_PER_REFILL = 3;
// how far to read when a visitor has swiped everything cached, and for how long
const PAGES_WHEN_EMPTY = 25;
const REFILL_DEADLINE_MS = 15_000;

type SwipeInput = {
  userId: string;
  movieId: string;
  direction: Direction;
};

export class MovieService {
  constructor(
    private readonly repo = movieRepository,
    private readonly swipes = swipeRepository,
    private readonly catalog: CatalogSource = defaultCatalog,
  ) {}

  // Restarting at page 1 after a restart is harmless: saving is an upsert.
  private nextPage = 1;
  private refilling?: Promise<boolean>;
  private readonly expanded = new Set<string>();

  // Sample films are cached like any other, so an older copy needs replacing.
  async prepare(): Promise<void> {
    if (!this.catalog.sample) return;
    const films = await this.catalog.popular(1);
    if (films) await this.repo.upsertMany(films);
  }

  async getSuggestions(userId: string, limit: number): Promise<Movie[]> {
    const history = await this.swipes.findByUser(userId);
    let candidates = await this.repo.findUnswiped(userId, this.catalog.sample);
    if (candidates.length === 0) {
      // nothing to show, so this request has to wait
      let reachable = await this.startRefill(userId, history);
      candidates = await this.repo.findUnswiped(userId, this.catalog.sample);
      // the refill we joined may have been topping up for someone else
      if (candidates.length === 0 && reachable) {
        reachable = await this.startRefill(userId, history);
        candidates = await this.repo.findUnswiped(userId, this.catalog.sample);
      }
      if (!reachable && candidates.length === 0) {
        throw new ServiceUnavailableError("Films are unavailable right now. Try again soon.");
      }
    } else if (candidates.length < LOW_WATER) {
      this.startRefill(userId, history).catch((err) =>
        logger.warn({ err: (err as Error).message }, "Refill failed"),
      );
    }
    return rank(candidates, history, limit).map(withoutPopularity);
  }

  // one refill at a time, shared by everyone who needs it
  private startRefill(userId: string, history: Swipe[]): Promise<boolean> {
    this.refilling ??= this.refill(userId, history).finally(() => {
      this.refilling = undefined;
    });
    return this.refilling;
  }

  // false when the catalog could not be reached
  private async refill(userId: string, history: Swipe[]): Promise<boolean> {
    const deadline = Date.now() + REFILL_DEADLINE_MS;
    const liked = history.filter((s) => s.direction === "right").slice(0, 3);
    for (const { movie } of liked) {
      if (this.expanded.has(movie.id)) continue;
      const similar = await this.catalog.similar(movie.id);
      if (similar === null) break;
      await this.repo.upsertMany(similar);
      this.expanded.add(movie.id);
    }
    for (let page = 1; page <= PAGES_WHEN_EMPTY && Date.now() < deadline; page++) {
      const films = await this.catalog.popular(this.nextPage);
      if (films === null) return false;
      // an empty page is the end of the list; start over next time
      if (films.length === 0) {
        this.nextPage = 1;
        break;
      }
      await this.repo.upsertMany(films);
      this.nextPage++;
      const left = (await this.repo.findUnswiped(userId, this.catalog.sample)).length;
      if (left >= LOW_WATER || (left > 0 && page >= PAGES_PER_REFILL)) break;
    }
    return true;
  }

  async getMovieById(id: string): Promise<Movie> {
    const movie = await this.repo.findById(id);
    if (!movie) {
      throw new NotFoundError("Movie not found");
    }
    return withoutPopularity(movie);
  }

  async getLikes(userId: string): Promise<Movie[]> {
    const history = await this.swipes.findByUser(userId);
    return history
      .filter((swipe) => swipe.direction === "right")
      .map((swipe) => withoutPopularity(swipe.movie));
  }

  async swipeMovie({ userId, movieId, direction }: SwipeInput): Promise<void> {
    await this.getMovieById(movieId);
    await this.swipes.upsert(userId, movieId, direction);
  }
}

// popularity orders the cache; it is not part of the API
function withoutPopularity<T extends Movie & { popularity?: number }>({ popularity, ...movie }: T) {
  return movie;
}
