import { CatalogMovie } from "../../types/movie";

// null means the source could not be reached; an empty list means it has no more.
export interface CatalogSource {
  sample: boolean;
  popular(page: number): Promise<CatalogMovie[] | null>;
  similar(movieId: string): Promise<CatalogMovie[] | null>;
}
