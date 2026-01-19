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

export class MovieService {
  getAll(): Movie[] {
    return movies;
  }

  getById(id: string): Movie | any {
    return movies.find((m) => m.id === id);
  }
}
