import pinoHttp from "pino-http";
import logger = require("../utils/logger");

const requestLogger = pinoHttp({
  logger,
  autoLogging: process.env.NODE_ENV !== "test",
});

export = requestLogger;
