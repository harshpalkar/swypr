import { Router } from "express";
import { MovieController } from "../controllers/movie.controller";

const router = Router();
const controller = new MovieController();

router.get("/", controller.getAll.bind(controller));
router.get("/:id", controller.getById.bind(controller));

export = router;
