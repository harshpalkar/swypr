import express = require("express");
import path = require("path");
import cors = require("cors");
import routes = require("./routes");
import notFoundMiddleware = require("./middlewares/notFound.middleware");
import errorMiddleware = require("./middlewares/error.middleware");
import swaggerUi = require("swagger-ui-express");
import { openApiDocument } from "./docs/openapi";
import { createRateLimit } from "./middlewares/rateLimit.middleware";
import requestLogger = require("./middlewares/requestLogger.middleware");
const app = express();

// the built web page, when there is one; same path from src/ and dist/
const webDir = path.resolve(__dirname, "../../frontend/dist");

if (process.env.NODE_ENV === "production") {
  // one proxy in front when hosted, so the visitor's own address is limited
  app.set("trust proxy", 1);
}

// global middlewares
app.use(cors());
// before the body parser, so requests it rejects are still logged
app.use(requestLogger);
app.use(express.json());
app.use(express.static(webDir));

// generous for a person swiping, tight for a script
if (process.env.NODE_ENV !== "test") {
  app.use(["/movies", "/likes"], createRateLimit(900));
}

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
