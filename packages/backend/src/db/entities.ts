import { EntitySchema } from "typeorm";

export interface MovieRow {
  id: string;
  title: string;
  year: number;
  posterUrl: string;
  description: string | null;
  genres: string[];
  director: string | null;
  cast: string[];
  popularity: number;
  rating: number | null;
  votes: number | null;
  runtime: number | null;
  tagline: string | null;
}

export interface SwipeRow {
  userId: string;
  movieId: string;
  direction: "left" | "right";
  createdAt: Date;
  movie?: MovieRow;
}

export const MovieEntity = new EntitySchema<MovieRow>({
  name: "movie",
  columns: {
    id: { type: "text", primary: true },
    title: { type: "text" },
    year: { type: "int" },
    posterUrl: { type: "text", name: "poster_url" },
    description: { type: "text", nullable: true },
    genres: { type: "jsonb" },
    director: { type: "text", nullable: true },
    cast: { type: "jsonb", name: "top_cast" },
    popularity: { type: "double precision" },
    rating: { type: "double precision", nullable: true },
    votes: { type: "int", nullable: true },
    runtime: { type: "int", nullable: true },
    tagline: { type: "text", nullable: true },
  },
});

export const SwipeEntity = new EntitySchema<SwipeRow>({
  name: "swipe",
  columns: {
    userId: { type: "uuid", primary: true, name: "user_id" },
    movieId: { type: "text", primary: true, name: "movie_id" },
    direction: { type: "text" },
    createdAt: { type: "timestamptz", name: "created_at" },
  },
  relations: {
    movie: { type: "many-to-one", target: "movie", joinColumn: { name: "movie_id" } },
  },
});
