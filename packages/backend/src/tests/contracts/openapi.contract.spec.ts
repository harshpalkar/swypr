import request from "supertest";
import app from "../../app";
import { openApiDocument } from "../../docs/openapi";
import movieRepository from "../../repositories/movie.repository";
import { useDatabase } from "../test-utils/db";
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

const ME = "11111111-1111-4111-8111-111111111111";

describe("OpenAPI contract", () => {
  useDatabase();
  beforeEach(async () => {
    await movieRepository.upsertMany([{ ...buildMovie({ id: "sample-1" }), popularity: 1 }]);
  });

  it("validates GET /movies response", async () => {
    const response = await request(app).get("/movies").set("X-Swypr-Id", ME);

    expect(response.status).toBe(200);
    expectContract("/movies", "get", response.status, response.body);
  });

  it("validates GET /movies/:id response", async () => {
    const response = await request(app).get("/movies/sample-1");

    expect(response.status).toBe(200);
    expectContract("/movies/{id}", "get", response.status, response.body);
  });

  it("validates POST /movies/:id/swipe response", async () => {
    const response = await request(app)
      .post("/movies/sample-1/swipe")
      .set("X-Swypr-Id", ME)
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

  it("validates GET /likes response", async () => {
    await request(app)
      .post("/movies/sample-1/swipe")
      .set("X-Swypr-Id", ME)
      .send({ direction: "right" });
    const response = await request(app).get("/likes").set("X-Swypr-Id", ME);

    expect(response.body.data).toHaveLength(1);
    expectContract("/likes", "get", response.status, response.body);
  });
});
