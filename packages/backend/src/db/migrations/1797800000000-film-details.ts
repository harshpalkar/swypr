import { MigrationInterface, QueryRunner } from "typeorm";

export class FilmDetails1797800000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`ALTER TABLE movie
      ADD rating double precision,
      ADD votes int,
      ADD runtime int,
      ADD tagline text`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query("ALTER TABLE movie DROP rating, DROP votes, DROP runtime, DROP tagline");
  }
}
