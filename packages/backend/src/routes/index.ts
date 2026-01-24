import { Router } from "express";
import movieRoutes = require("./movie.routes");

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.use("/movies", movieRoutes);

export = router;
