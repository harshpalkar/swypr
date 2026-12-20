import { MovieRow } from "../db/entities";
import { CatalogMovie } from "../types/movie";

export const toMovie = (row: MovieRow): CatalogMovie => ({
  id: row.id,
  title: row.title,
  year: row.year,
  posterUrl: row.posterUrl,
  genres: row.genres,
  cast: row.cast,
  popularity: row.popularity,
  ...(row.description ? { description: row.description } : {}),
  ...(row.director ? { director: row.director } : {}),
  ...(row.rating ? { rating: row.rating } : {}),
  ...(row.votes ? { votes: row.votes } : {}),
  ...(row.runtime ? { runtime: row.runtime } : {}),
  ...(row.tagline ? { tagline: row.tagline } : {}),
});
