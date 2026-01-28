import { NotFoundError } from "../errors";
import { Movie } from "../types/movie";
import movieRepository from "../repositories/movie.repository";
const movies: Movie[] = [
  {
    id: "1",
    title: "Inception",
    posterUrl: "https://image.tmdb.org/t/p/w500/inception.jpg",
    year: 2010,
  },
  {
    id: "2",
    title: "Interstellar",
    posterUrl: "https://image.tmdb.org/t/p/w500/interstellar.jpg",
    year: 2014,
  },
];

type GetAllInput = {
  limit?: number;
};

type SwipeInput = {
  movieId: string;
  direction: "left" | "right";
};

export class MovieService {
  constructor(private readonly repo = movieRepository) {}

  getAllMovies(): Movie[] {
    return this.repo.findAll();
  }

  getMovieById(id: string): Movie | any {
    const movie = this.repo.findById(id);
    if (!movie) {
      throw new NotFoundError("Movie not found");
    }
    return movie;
  }

  deleteMovie(id: string): void {
    const deleted = this.repo.deleteById(id);

    if (!deleted) {
      throw new NotFoundError(`Movie with id ${id} not found`);
    }
  }

  swipeMovie(input: SwipeInput) {
    const movie = this.repo.findById(input.movieId);
    if (!movie) {
      throw new NotFoundError("Movie not found");
    }
    if (input.direction === "right") {
      // code will be written later
    }
  }
}
