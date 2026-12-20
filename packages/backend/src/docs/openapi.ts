import { z } from "zod";
import {
  OpenAPIRegistry,
  OpenApiGeneratorV3,
  extendZodWithOpenApi,
} from "@asteasolutions/zod-to-openapi";
import {
  movieIdParamsSchema,
  movieListQuerySchema,
  swipedBodySchema,
} from "../validators/movie.validator";

extendZodWithOpenApi(z);

const registry = new OpenAPIRegistry();

const visitorHeaders = z.object({ "X-Swypr-Id": z.uuid() });

const errorResponseSchema = z.object({
  status: z.literal("error"),
  message: z.string(),
});

const movieSchema = z.object({
  id: z.string(),
  title: z.string(),
  posterUrl: z.string(),
  year: z.number(),
  description: z.string().optional(),
  imdbRating: z.string().optional(),
  genres: z.array(z.string()).optional(),
  director: z.string().optional(),
  cast: z.array(z.string()).optional(),
  rating: z.number().optional(),
  votes: z.number().optional(),
  runtime: z.number().optional(),
  tagline: z.string().optional(),
});

const movieListResponseSchema = z.object({
  data: z.array(movieSchema),
});

const movieResponseSchema = z.object({
  data: movieSchema,
});

const healthResponseSchema = z.object({
  status: z.literal("ok"),
});

registry.register("ErrorResponse", errorResponseSchema);
registry.register("Movie", movieSchema);
registry.register("MovieListResponse", movieListResponseSchema);
registry.register("MovieResponse", movieResponseSchema);
registry.register("HealthResponse", healthResponseSchema);

registry.registerPath({
  method: "get",
  path: "/health",
  responses: {
    200: {
      description: "Health check",
      content: {
        "application/json": {
          schema: healthResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/movies",
  request: {
    headers: visitorHeaders,
    query: movieListQuerySchema,
  },
  responses: {
    200: {
      description: "Unswiped films for this visitor",
      content: {
        "application/json": {
          schema: movieListResponseSchema,
        },
      },
    },
    400: {
      description: "Invalid query parameters",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/movies/{id}",
  request: {
    params: movieIdParamsSchema,
  },
  responses: {
    200: {
      description: "Get a movie by id",
      content: {
        "application/json": {
          schema: movieResponseSchema,
        },
      },
    },
    400: {
      description: "Invalid request parameters",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    404: {
      description: "Movie not found",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: "/movies/{id}/swipe",
  request: {
    headers: visitorHeaders,
    params: movieIdParamsSchema,
    body: {
      content: {
        "application/json": {
          schema: swipedBodySchema,
        },
      },
    },
  },
  responses: {
    204: {
      description: "Swipe recorded",
    },
    400: {
      description: "Invalid request",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
    404: {
      description: "Movie not found",
      content: {
        "application/json": {
          schema: errorResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: "/likes",
  request: { headers: visitorHeaders },
  responses: {
    200: {
      description: "Films this visitor liked, newest first",
      content: { "application/json": { schema: movieListResponseSchema } },
    },
    400: {
      description: "Missing visitor id",
      content: { "application/json": { schema: errorResponseSchema } },
    },
  },
});

const generator = new OpenApiGeneratorV3(registry.definitions);

export const openApiDocument = generator.generateDocument({
  openapi: "3.0.0",
  info: {
    title: "Swypr API",
    version: "1.0.0",
  },
});
