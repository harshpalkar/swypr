import { env } from "../../config/env";
import { CatalogSource } from "./catalog";
import { sampleCatalog } from "./sample.catalog";
import { createTmdbCatalog } from "./tmdb.catalog";

export const catalog: CatalogSource = env.TMDB_API_KEY
  ? createTmdbCatalog(env.TMDB_API_KEY)
  : sampleCatalog;

export type { CatalogSource };
