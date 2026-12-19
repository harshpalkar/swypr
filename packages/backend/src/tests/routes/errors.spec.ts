import request from "supertest";
import app from "../../app";

const swipe = () =>
  request(app)
    .post("/movies/1/swipe")
    .set("X-Swypr-Id", "11111111-1111-4111-8111-111111111111");

describe("error statuses", () => {
  it.each([
    ["unknown URL", () => request(app).get("/nope"), 404],
    ["wrong method", () => request(app).delete("/movies/1"), 404],
    ["malformed JSON", () => swipe().set("Content-Type", "application/json").send("{bad"), 400],
    ["no body", () => swipe(), 400],
    ["badly encoded URL", () => request(app).get("/movies/%"), 400],
    ["oversized body", () => swipe().send({ direction: "a".repeat(200_000) }), 413],
  ])("%s", async (_name, send, status) => {
    const response = await send();
    expect(response.status).toBe(status);
    expect(response.body.status).toBe("error");
  });
});
