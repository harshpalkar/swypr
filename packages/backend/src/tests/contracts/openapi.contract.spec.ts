import request from "supertest";
import app from "../../app";
import { openApiDocument } from "../../docs/openapi";
import movieRepository = require("../../repositories/movie.repository");
import { buildMovie } from "../factories/movie.factory";

const OpenAPIResponseValidator =
  require("openapi-response-validator").default ||
  require("openapi-response-validator");

const validate = (
  path: string,
  method: string,
  status: number,
  body: unknown,
) =>
  new OpenAPIResponseValidator({
    responses: (openApiDocument.paths as any)[path][method].responses,
  }).validateResponse(status, status === 204 ? undefined : body);

const expectContract = (
  path: string,
  method: string,
  status: number,
  body: unknown,
) => {
  expect(validate(path, method, status, body)).toBeUndefined();
};

describe("OpenAPI contract", () => {
  beforeEach(() => {
    movieRepository.deleteById("1");
    movieRepository.deleteById("2");
    movieRepository.create(buildMovie({ id: "1" }));
  });

  it("validates GET /movies response", async () => {
    const response = await request(app).get("/movies");

    expect(response.status).toBe(200);
    expectContract("/movies", "get", response.status, response.body);
  });

  it("validates GET /movies/:id response", async () => {
    const response = await request(app).get("/movies/1");

    expect(response.status).toBe(200);
    expectContract("/movies/{id}", "get", response.status, response.body);
  });

  it("validates POST /movies/:id/swipe response", async () => {
    const response = await request(app)
      .post("/movies/1/swipe")
      .send({ direction: "left" });

    expect(response.status).toBe(204);
    expectContract("/movies/{id}/swipe", "post", response.status, response.body);
  });

  it("validates GET /movies/:id 404 response", async () => {
    const response = await request(app).get("/movies/999");

    expect(response.status).toBe(404);
    expectContract("/movies/{id}", "get", response.status, response.body);
  });

  it("rejects a response that breaks the contract", () => {
    expect(
      validate("/movies/{id}", "get", 200, { data: { id: 1 } }),
    ).toBeDefined();
  });
});
