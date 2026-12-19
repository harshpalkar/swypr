import request from "supertest";
import app from "../../app";
import logger = require("../../utils/logger");
import errorMiddleware = require("../../middlewares/error.middleware");

// Request logging is off under NODE_ENV=test, so turn it on and collect the lines.
jest.mock("../../utils/logger", () => {
  process.env.NODE_ENV = "development";
  const lines: string[] = [];
  const pino = jest.requireActual("pino");
  return Object.assign(pino({}, { write: (line: string) => lines.push(line) }), {
    lines,
  });
});

describe("request logging", () => {
  it("logs a request the body parser rejects", async () => {
    await request(app)
      .post("/movies/1/swipe")
      .set("Content-Type", "application/json")
      .send("{bad");

    const { lines } = logger as unknown as { lines: string[] };
    expect(lines.join("")).toContain('"statusCode":400');
  });

  it("keeps the visitor id out of the log", async () => {
    await request(app).get("/nope").set("X-Swypr-Id", "secret-visitor-id");

    const { lines } = logger as unknown as { lines: string[] };
    expect(lines.join("")).not.toContain("secret-visitor-id");
  });

  it("keeps query parameters out of the log when the database fails", () => {
    // TypeORM errors carry the query's parameters, which include the visitor id
    const error = Object.assign(new Error("connection lost"), {
      parameters: ["secret-visitor-id"],
      driverError: { code: "08006", detail: "secret-visitor-id" },
    });
    const res = { status: () => res, json: () => res };

    errorMiddleware(error, {} as any, res as any, () => {});

    const { lines } = logger as unknown as { lines: string[] };
    expect(lines.join("")).toContain("connection lost");
    expect(lines.join("")).not.toContain("secret-visitor-id");
  });
});
