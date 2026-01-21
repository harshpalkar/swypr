import { Request, Response, NextFunction } from "express";
import { MovieService } from "../services/movie.service";
// import {
//   movieIdParamsSchema,
//   movieListQuerySchema,
//   swipedBodySchema,
// } from "../validators/movie.validator";

const movieService = new MovieService();
export class MovieController {
  getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const movies = movieService.getAll();
      res.status(200).json({ data: movies });
    } catch (err) {
      next(err);
    }
  }

  getById(req: Request, res: Response, next: NextFunction) {
    try {
      const movie = movieService.getById("1");
      if (!movie) {
        res.status(400).json({
          message: "Movie not found",
        });
      }
      res.status(200).json({ data: movie });
    } catch (err) {
      next(err);
    }
  }
}
