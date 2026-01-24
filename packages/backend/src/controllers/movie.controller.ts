import { Request, Response, NextFunction } from "express";
import { MovieService } from "../services/movie.service";
import {
  movieIdParamsSchema,
  movieListQuerySchema,
  swipedBodySchema,
} from "../validators/movie.validator";

const movieService = new MovieService();
export class MovieController {
  getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const query = movieListQuerySchema.parse(req.query);
      const movies = movieService.getAll(query);
      res.status(200).json({ data: movies });
    } catch (err) {
      next(err);
    }
  }

  getById(req: Request, res: Response, next: NextFunction) {
    try {
      const params = movieIdParamsSchema.parse(req.params);
      const movie = movieService.getById(params.id);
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

  swipeMovie(req: Request, res: Response, next: NextFunction) {
    try {
      const params = movieIdParamsSchema.parse(req.params);
      const body = swipedBodySchema.parse(req.body);
      movieService.swipeMovie({
        movieId: params.id,
        direction: body.direction,
      });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
