import { Movie } from "../../types/movie";

type MovieOverrides = Partial<Movie>;

export const buildMovie = (overrides: MovieOverrides = {}): Movie => ({
  id: "1",
  title: "Inception",
  posterUrl: "https://image.tmdb.org/t/p/w500/inception.jpg",
  year: 2010,
  ...overrides,
});
