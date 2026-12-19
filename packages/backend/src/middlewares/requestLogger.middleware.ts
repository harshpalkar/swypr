import pinoHttp from "pino-http";
import logger = require("../utils/logger");

const requestLogger = pinoHttp({
  logger,
  // headers stay out of the log: the visitor id acts as a password
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.url }),
  },
  autoLogging: process.env.NODE_ENV !== "test",
});

export = requestLogger;
