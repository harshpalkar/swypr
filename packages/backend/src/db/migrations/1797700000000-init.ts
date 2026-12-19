import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1797700000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE movie (
      id text PRIMARY KEY,
      title text NOT NULL,
      year int NOT NULL,
      poster_url text NOT NULL,
      description text,
      genres jsonb NOT NULL,
      director text,
      top_cast jsonb NOT NULL,
      popularity double precision NOT NULL
    )`);
    await runner.query(`CREATE TABLE swipe (
      user_id uuid NOT NULL,
      movie_id text NOT NULL REFERENCES movie(id),
      direction text NOT NULL CHECK (direction IN ('left', 'right')),
      created_at timestamptz NOT NULL,
      PRIMARY KEY (user_id, movie_id)
    )`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query("DROP TABLE swipe");
    await runner.query("DROP TABLE movie");
  }
}
