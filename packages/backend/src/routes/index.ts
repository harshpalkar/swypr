import { Router } from "express";
import movieRoutes = require("./movie.routes");
import likeRoutes = require("./like.routes");

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.use("/movies", movieRoutes);
router.use("/likes", likeRoutes);

export = router;
