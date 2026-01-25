import { NotFoundError } from "../errors";
import { Movie } from "../types/movie";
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
  getAll(query: GetAllInput): Movie[] {
    const limit = query.limit ?? movies.length;
    return movies.splice(0, limit);
  }

  getById(id: string): Movie | any {
    const movie = movies.find((m) => m.id === id);
    if (!movie) {
      throw new NotFoundError("Movie not found");
    }
    return movie;
  }

  swipeMovie(input: SwipeInput) {
    const movie = movies.find((m) => m.id === input.movieId);
    if (!movie) {
      throw new NotFoundError("Movie not found");
    }
    if (input.direction === "right") {
      // code will be written later
    }
  }
}
