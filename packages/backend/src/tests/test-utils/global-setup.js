// One in-memory Postgres for the whole run, spoken to like any other database.
const { PGlite } = require("@electric-sql/pglite");
const { PGLiteSocketServer } = require("@electric-sql/pglite-socket");

module.exports = async () => {
  const db = await PGlite.create();
  const server = new PGLiteSocketServer({ db, port: 0, host: "127.0.0.1", maxConnections: 10 });
  const listening = new Promise((resolve) =>
    server.addEventListener("listening", (event) => resolve(event.detail.port)),
  );
  await server.start();
  const port = await listening;
  process.env.DATABASE_URL = `postgres://postgres@127.0.0.1:${port}/postgres`;
  // empty, not deleted: dotenv would read a real key back from .env and tests would call TMDB
  process.env.TMDB_API_KEY = "";
  globalThis.__pg = { db, server };
};
