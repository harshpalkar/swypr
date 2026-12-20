import app = require("./app");
import { env } from "./config/env";
import logger = require("./utils/logger");
import { dataSource } from "./db";
import { MovieService } from "./services/movie.service";

async function start() {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. For a local database run: npm run local");
  }
  await dataSource.initialize();
  await new MovieService().prepare();
  app.listen(env.PORT, () => {
    logger.info(`Server is running on port ${env.PORT}`);
  });
}

start().catch((err) => {
  logger.error({ err }, "Failed to start");
  process.exit(1);
});
