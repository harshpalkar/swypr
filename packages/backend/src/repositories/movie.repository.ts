import { Movie } from "../types/movie";
const movies: Movie[] = [];
class MovieRepository {
  findAll(): Movie[] {
    return movies;
  }

  findById(id: string): Movie | undefined {
    return movies.find((m) => m.id === id);
  }

  create(movie: Movie): Movie {
    movies.push(movie);
    return movie;
  }

  deleteById(id: string): boolean {
    const index = movies.findIndex((m) => m.id === id);
    if (index === -1) {
      return false;
    }
    movies.splice(index, 1);
    return true;
  }
}

export = new MovieRepository();
