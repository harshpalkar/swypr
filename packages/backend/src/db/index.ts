import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { MovieEntity, SwipeEntity } from "./entities";
import { Init1797700000000 } from "./migrations/1797700000000-init";
import { FilmDetails1797800000000 } from "./migrations/1797800000000-film-details";

export const dataSource = new DataSource({
  type: "postgres",
  url: env.DATABASE_URL,
  entities: [MovieEntity, SwipeEntity],
  migrations: [Init1797700000000, FilmDetails1797800000000],
  migrationsRun: true,
  extra: { max: 5 },
});
