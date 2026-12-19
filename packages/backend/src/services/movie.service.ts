import { NotFoundError } from "../errors";
import { Direction, Movie } from "../types/movie";
import movieRepository from "../repositories/movie.repository";
import swipeRepository from "../repositories/swipe.repository";

type SwipeInput = {
  userId: string;
  movieId: string;
  direction: Direction;
};

export class MovieService {
  constructor(
    private readonly repo = movieRepository,
    private readonly swipes = swipeRepository,
  ) {}

  async getSuggestions(userId: string, limit: number): Promise<Movie[]> {
    const candidates = await this.repo.findUnswiped(userId, true);
    return candidates.slice(0, limit).map(withoutPopularity);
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
