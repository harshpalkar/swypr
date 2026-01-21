import { z } from "zod";

// params
const movieIdParamsSchema = z.object({
  id: z.string().min(1, "movie ID is required."),
});

// Query
const movieListQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : 10))
    .refine((v) => v > 0 && v <= 50, "limit must be 0-50"),
});

// Body
const swipedBodySchema = z.object({
  direction: z.enum(["left", "right"]),
});

module.exports = {
  movieIdParamsSchema,
  movieListQuerySchema,
  swipedBodySchema,
};
