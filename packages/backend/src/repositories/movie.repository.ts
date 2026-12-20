import { dataSource } from "../db";
import { MovieEntity } from "../db/entities";
import { CatalogMovie } from "../types/movie";
import { toMovie } from "./mappers";

const movies = () => dataSource.getRepository(MovieEntity);

class MovieRepository {
  async findById(id: string): Promise<CatalogMovie | undefined> {
    const row = await movies().findOneBy({ id });
    return row ? toMovie(row) : undefined;
  }

  async upsertMany(list: CatalogMovie[]): Promise<void> {
    if (list.length === 0) return;
    // Postgres rejects an upsert that names a row twice
    const unique = [...new Map(list.map((m) => [m.id, m])).values()];
    const rows = unique.map((m) => ({
      id: m.id,
      title: m.title,
      year: m.year,
      posterUrl: m.posterUrl,
      description: m.description ?? null,
      genres: m.genres ?? [],
      director: m.director ?? null,
      cast: m.cast ?? [],
      popularity: m.popularity,
      rating: m.rating ?? null,
      votes: m.votes ?? null,
      runtime: m.runtime ?? null,
      tagline: m.tagline ?? null,
    }));
    await movies().upsert(rows, ["id"]);
  }

  // Sample films are only offered when there is no real catalog.
  async findUnswiped(userId: string, sample: boolean): Promise<CatalogMovie[]> {
    const rows = await movies()
      .createQueryBuilder("m")
      .where(`m.id ${sample ? "LIKE" : "NOT LIKE"} 'sample-%'`)
      .andWhere(
        "NOT EXISTS (SELECT 1 FROM swipe s WHERE s.movie_id = m.id AND s.user_id = :userId)",
        { userId },
      )
      .orderBy("m.popularity", "DESC")
      .addOrderBy("m.id", "ASC")
      .getMany();
    return rows.map(toMovie);
  }
}

export default new MovieRepository();
