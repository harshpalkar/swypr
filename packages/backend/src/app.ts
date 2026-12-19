import express = require("express");
import cors = require("cors");
import routes = require("./routes");
import notFoundMiddleware = require("./middlewares/notFound.middleware");
import errorMiddleware = require("./middlewares/error.middleware");
import swaggerUi = require("swagger-ui-express");
import { openApiDocument } from "./docs/openapi";
import requestLogger = require("./middlewares/requestLogger.middleware");
const app = express();

// global middlewares
app.use(cors());
// before the body parser, so requests it rejects are still logged
app.use(requestLogger);
app.use(express.json());

// routes
app.use("/", routes);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

// health check
app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

// fallthrough handlers
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export = app;
