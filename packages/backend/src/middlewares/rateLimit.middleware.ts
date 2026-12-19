import { rateLimit } from "express-rate-limit";

export const createRateLimit = (limit: number) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { status: "error", message: "Too many requests" },
  });
