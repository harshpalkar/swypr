import { dataSource } from "../db";
import { SwipeEntity } from "../db/entities";
import { Direction, Swipe } from "../types/movie";
import { toMovie } from "./mappers";

const swipes = () => dataSource.getRepository(SwipeEntity);

class SwipeRepository {
  async upsert(userId: string, movieId: string, direction: Direction): Promise<void> {
    await swipes().upsert(
      { userId, movieId, direction, createdAt: new Date() },
      ["userId", "movieId"],
    );
  }

  // newest first
  async findByUser(userId: string): Promise<Swipe[]> {
    const rows = await swipes().find({
      where: { userId },
      relations: { movie: true },
      order: { createdAt: "DESC" },
    });
    return rows.map((row) => ({ direction: row.direction, movie: toMovie(row.movie!) }));
  }
}

export default new SwipeRepository();
