import { Request, Response, NextFunction } from "express";
import { MovieService } from "../services/movie.service";
import {
  movieIdParamsSchema,
  movieListQuerySchema,
  swipedBodySchema,
  visitorIdSchema,
} from "../validators/movie.validator";

const movieService = new MovieService();
const visitorId = (req: Request) => visitorIdSchema.parse(req.header("x-swypr-id"));

export class MovieController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = visitorId(req);
      const { limit } = movieListQuerySchema.parse(req.query);
      const movies = await movieService.getSuggestions(userId, limit);
      res.status(200).json({ data: movies });
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const params = movieIdParamsSchema.parse(req.params);
      const movie = await movieService.getMovieById(params.id);
      res.status(200).json({ data: movie });
    } catch (err) {
      next(err);
    }
  }

  async getLikes(req: Request, res: Response, next: NextFunction) {
    try {
      const movies = await movieService.getLikes(visitorId(req));
      res.status(200).json({ data: movies });
    } catch (err) {
      next(err);
    }
  }

  async swipeMovie(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = visitorId(req);
      const params = movieIdParamsSchema.parse(req.params);
      const body = swipedBodySchema.parse(req.body);
      await movieService.swipeMovie({
        userId,
        movieId: params.id,
        direction: body.direction,
      });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
