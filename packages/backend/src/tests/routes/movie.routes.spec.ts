import request from "supertest";
import app from "../../app";
import { BadRequestError } from "../../errors";
import { buildMovie } from "../factories/movie.factory";

const movieControllerMock = {
  getAll: jest.fn(),
  getById: jest.fn(),
  swipeMovie: jest.fn(),
};

jest.mock("../../controllers/movie.controller", () => ({
  MovieController: jest.fn().mockImplementation(() => movieControllerMock),
}));

describe("Movie routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /movies", () => {
    it("wires to MovieController.getAll", async () => {
      movieControllerMock.getAll.mockImplementation((_req, res) => {
        res.status(200).json({ data: [] });
      });

      const response = await request(app).get("/movies");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: [] });
      expect(movieControllerMock.getAll).toHaveBeenCalledTimes(1);
    });
  });

  describe("GET /movies/:id", () => {
    it("wires to MovieController.getById with params", async () => {
      movieControllerMock.getById.mockImplementation((req, res) => {
        const movie = buildMovie({ id: req.params.id });
        res.status(200).json({ data: movie });
      });

      const response = await request(app).get("/movies/123");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: buildMovie({ id: "123" }) });
      expect(movieControllerMock.getById).toHaveBeenCalledTimes(1);
    });
  });

  describe("POST /movies/:id/swipe", () => {
    it("wires to MovieController.swipeMovie", async () => {
      movieControllerMock.swipeMovie.mockImplementation((_req, res) => {
        res.status(204).send();
      });

      const response = await request(app)
        .post("/movies/123/swipe")
        .send({ direction: "left" });

      expect(response.status).toBe(204);
      expect(movieControllerMock.swipeMovie).toHaveBeenCalledTimes(1);
    });

    it("propagates validation errors to error middleware", async () => {
      movieControllerMock.swipeMovie.mockImplementation((_req, _res, next) => {
        next(new BadRequestError("invalid swipe"));
      });

      const response = await request(app)
        .post("/movies/123/swipe")
        .send({ direction: "sideways" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        status: "error",
        message: "invalid swipe",
      });
      expect(movieControllerMock.swipeMovie).toHaveBeenCalledTimes(1);
    });
  });
});
