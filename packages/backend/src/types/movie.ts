export interface Movie {
  id: string;
  title: string;
  posterUrl: string;
  year: number;
  description?: string;
  imdbRating?: string;
  // TMDB's average out of 10, and how many people voted
  rating?: number;
  votes?: number;
  runtime?: number;
  tagline?: string;
  genres?: string[];
  director?: string;
  cast?: string[];
}

export interface CatalogMovie extends Movie {
  // higher is more popular
  popularity: number;
}

export type Direction = "left" | "right";

export interface Swipe {
  movie: CatalogMovie;
  direction: Direction;
}
