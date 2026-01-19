import { Request, Response, NextFunction } from "express";
import HttpError = require("../utils/httpError");

function notFoundMiddleware(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, "Route not found"));
}

export = notFoundMiddleware;
