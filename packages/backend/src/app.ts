import express = require("express");
import cors = require("cors");
import routes = require("./routes");
import notFoundMiddleware = require("./middlewares/notFound.middleware");
import errorMiddleware = require("./middlewares/error.middleware");
import movieRoutes = require("./routes/movie.routes");
const app = express();

// global middlewares
app.use(cors());
app.use(express.json());

// routes
app.use("/", routes);

// health check
app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

// fallthrough handlers
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export = app;
