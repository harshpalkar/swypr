import { NotFoundError, ServiceUnavailableError } from "../errors";
import { Direction, Movie, Swipe } from "../types/movie";
import movieRepository from "../repositories/movie.repository";
import { rank } from "./recommendation";
import swipeRepository from "../repositories/swipe.repository";
import { catalog as defaultCatalog, CatalogSource } from "../repositories/catalog";

const LOW_WATER = 10;
const PAGES_PER_REFILL = 3;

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

  async getSuggestions(userId: string, limit: number): Promise<Movie[]> {
    const history = await this.swipes.findByUser(userId);
    let candidates = await this.repo.findUnswiped(userId, this.catalog.sample);
    if (candidates.length < LOW_WATER) {
      const reachable = await this.refill(userId, history);
      candidates = await this.repo.findUnswiped(userId, this.catalog.sample);
      if (!reachable && candidates.length === 0) {
        throw new ServiceUnavailableError("Films are unavailable right now. Try again soon.");
      }
    }
    return rank(candidates, history, limit).map(withoutPopularity);
  }

  // false when the catalog could not be reached
  private async refill(userId: string, history: Swipe[]): Promise<boolean> {
    for (const { movie } of history.filter((s) => s.direction === "right").slice(0, 3)) {
      await this.repo.upsertMany((await this.catalog.similar(movie.id)) ?? []);
    }
    for (let i = 0; i < PAGES_PER_REFILL; i++) {
      const films = await this.catalog.popular(this.nextPage);
      if (films === null) return false;
      // an empty page is the end of the list; start over next time
      if (films.length === 0) {
        this.nextPage = 1;
        return true;
      }
      await this.repo.upsertMany(films);
      this.nextPage++;
      const left = await this.repo.findUnswiped(userId, this.catalog.sample);
      if (left.length >= LOW_WATER) break;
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
