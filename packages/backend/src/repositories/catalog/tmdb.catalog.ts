import { CatalogMovie } from "../../types/movie";
import logger = require("../../utils/logger");
import { CatalogSource } from "./catalog";

const BASE = "https://api.themoviedb.org/3";

export function createTmdbCatalog(key: string, request: typeof fetch = fetch): CatalogSource {
  // TMDB issues a short v3 key and a long v4 token; accept either
  const token = key.startsWith("eyJ");

  async function get(path: string): Promise<any> {
    const url = new URL(BASE + path);
    if (!token) url.searchParams.set("api_key", key);
    const response = await request(url, {
      headers: token ? { Authorization: `Bearer ${key}` } : {},
      signal: AbortSignal.timeout(8000),
    });
    // the URL carries the key, so it stays out of the message
    if (!response.ok) throw new Error(`TMDB answered ${response.status}`);
    return response.json();
  }

  async function details(id: number): Promise<CatalogMovie | null> {
    try {
      const film = await get(`/movie/${id}?append_to_response=credits`);
      const director = film.credits?.crew?.find((p: any) => p.job === "Director")?.name;
      return {
        id: String(film.id),
        title: film.title,
        year: Number(film.release_date?.slice(0, 4)) || 0,
        posterUrl: film.poster_path ? `https://image.tmdb.org/t/p/w500${film.poster_path}` : "",
        ...(film.overview ? { description: film.overview } : {}),
        genres: (film.genres ?? []).map((g: any) => g.name),
        ...(director ? { director } : {}),
        cast: (film.credits?.cast ?? []).slice(0, 3).map((p: any) => p.name),
        popularity: film.popularity ?? 0,
        // an average with no votes behind it is not a rating
        ...(film.vote_count ? { rating: Math.round(film.vote_average * 10) / 10, votes: film.vote_count } : {}),
        ...(film.runtime ? { runtime: film.runtime } : {}),
        ...(film.tagline ? { tagline: film.tagline } : {}),
      };
    } catch (err) {
      logger.warn({ err: (err as Error).message, movieId: id }, "TMDB details failed");
      return null;
    }
  }

  async function list(path: string): Promise<CatalogMovie[] | null> {
    try {
      const { results } = await get(path);
      const films = await Promise.all(
        results.filter((r: any) => !r.adult).map((r: any) => details(r.id)),
      );
      const found = films.filter((film): film is CatalogMovie => film !== null);
      // every lookup failing is an outage, not the end of the list
      return films.length > 0 && found.length === 0 ? null : found;
    } catch (err) {
      logger.warn({ err: (err as Error).message }, "TMDB list failed");
      return null;
    }
  }

  return {
    sample: false,
    // TMDB serves no more than 500 pages
    popular: async (page) => (page > 500 ? [] : list(`/movie/popular?page=${page}`)),
    similar: (movieId) => list(`/movie/${encodeURIComponent(movieId)}/recommendations`),
  };
}
