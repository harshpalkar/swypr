import express = require("express");
import request from "supertest";
import { createRateLimit } from "../../middlewares/rateLimit.middleware";

describe("rate limit", () => {
  it("answers 429 in the usual error shape once over the limit", async () => {
    const app = express();
    app.use(createRateLimit(2));
    app.get("/", (_req, res) => res.send("ok"));

    await request(app).get("/");
    await request(app).get("/");
    const response = await request(app).get("/");

    expect(response.status).toBe(429);
    expect(response.body).toEqual({ status: "error", message: "Too many requests" });
  });
});
