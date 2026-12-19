export interface Movie {
  id: string;
  title: string;
  posterUrl: string;
  year: number;
  description?: string;
  imdbRating?: string;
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
