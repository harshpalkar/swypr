import express = require("express");
import cors = require("cors");
import routes = require("./routes");
import notFoundMiddleware = require("./middlewares/notFound.middleware");
import errorMiddleware = require("./middlewares/error.middleware");
import movieRoutes = require("./routes/movie.routes");
const app = express();
app.use(cors());
app.use(express.json());

app.use("/", routes);
app.use("/movies", movieRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

export = app;
