import { Request, Response, NextFunction } from "express";
import HttpError = require("../utils/httpError");
import { BadRequestError, BaseError, NotFoundError } from "../errors";
import logger = require("../utils/logger");
import { ZodError } from "zod";

function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  let statusCode = 500;
  let message = "Internal Server Error";

  if (err instanceof ZodError) {
    statusCode = 400;
    message = err.issues[0]?.message || "Invalid request";
  } else if (err instanceof BaseError) {
    if (err instanceof NotFoundError) {
      statusCode = 404;
    } else if (err instanceof BadRequestError) {
      statusCode = 400;
    }
    message = err.message;
  } else {
    logger.error({ err }, "Unhandled error");
  }
  return res.status(statusCode).json({
    status: "error",
    message,
  });
}

export = errorMiddleware;
