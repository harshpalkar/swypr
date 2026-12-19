import { z } from "zod";

// params
export const movieIdParamsSchema = z.object({
  id: z.string().min(1, "movie ID is required."),
});

// Query
export const movieListQuerySchema = z.object({
  limit: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : 10))
    .refine((v) => v > 0 && v <= 50, "limit must be 1-50"),
});

// X-Swypr-Id header
export const visitorIdSchema = z.uuid("A valid X-Swypr-Id header is required");

// Body
export const swipedBodySchema = z.object({
  direction: z.enum(["left", "right"]),
});
