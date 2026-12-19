import app = require("./app");
import { env } from "./config/env";
import logger = require("./utils/logger");

app.listen(env.PORT, () => {
  logger.info(`Server is running on port ${env.PORT}`);
});
