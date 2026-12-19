import { Request, Response, NextFunction } from "express";
import {
  BadRequestError,
  BaseError,
  NotFoundError,
  ServiceUnavailableError,
} from "../errors";
import logger = require("../utils/logger");
import { ZodError } from "zod";

// Errors raised by Express and its body parser carry their own status.
type ClientError = Error & { status?: number; expose?: boolean };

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
    } else if (err instanceof ServiceUnavailableError) {
      statusCode = 503;
    }
    message = err.message;
  } else if (isClientError(err)) {
    statusCode = err.status;
    message = err.expose ? err.message : "Bad request";
  } else {
    // name the fields: database errors carry query parameters, visitor id included
    const { name, message: cause, stack, driverError } = err as Error & { driverError?: { code?: string } };
    logger.error({ err: { name, message: cause, stack, code: driverError?.code } }, "Unhandled error");
  }
  return res.status(statusCode).json({
    status: "error",
    message,
  });
}

function isClientError(err: ClientError): err is ClientError & { status: number } {
  return typeof err.status === "number" && err.status >= 400 && err.status < 500;
}

export = errorMiddleware;
