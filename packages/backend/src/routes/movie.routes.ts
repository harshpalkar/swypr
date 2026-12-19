import { Router } from "express";
import { MovieController } from "../controllers/movie.controller";

const router = Router();
const controller = new MovieController();

router.get("/", controller.getAll.bind(controller));
router.get("/:id", controller.getById.bind(controller));
router.post("/:id/swipe", controller.swipeMovie.bind(controller));

export = router;
