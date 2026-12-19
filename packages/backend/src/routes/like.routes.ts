import { Router } from "express";
import { MovieController } from "../controllers/movie.controller";

const router = Router();
const controller = new MovieController();

router.get("/", controller.getLikes.bind(controller));

export = router;
