import request from "supertest";
import app from "../../app";
import movieRepository from "../../repositories/movie.repository";
import { MovieService } from "../../services/movie.service";
import { useDatabase } from "../test-utils/db";
import { buildMovie } from "../factories/movie.factory";

const ME = "11111111-1111-4111-8111-111111111111";
const FRIEND = "22222222-2222-4222-8222-222222222222";

const feed = (id = ME, query = "") =>
  request(app).get(`/movies${query}`).set("X-Swypr-Id", id);
const swipe = (movieId: string, direction: string, id = ME) =>
  request(app).post(`/movies/${movieId}/swipe`).set("X-Swypr-Id", id).send({ direction });
const likes = (id = ME) => request(app).get("/likes").set("X-Swypr-Id", id);
const ids = (response: request.Response) => response.body.data.map((m: { id: string }) => m.id);

describe("swiping", () => {
  useDatabase();
  beforeEach(async () => {
    await movieRepository.upsertMany(
      ["1", "2", "3"].map((id) => ({ ...buildMovie({ id: `sample-${id}` }), popularity: 10 - Number(id) })),
    );
  });

  it.each(["/movies", "/likes"])("requires a visitor id on %s", async (path) => {
    expect((await request(app).get(path)).status).toBe(400);
    expect((await request(app).get(path).set("X-Swypr-Id", "me")).status).toBe(400);
  });

  it("does not show a swiped film again, but still shows it to others", async () => {
    expect((await swipe("sample-1", "left")).status).toBe(204);
    expect(ids(await feed(ME, "?limit=2"))).toEqual(["sample-2", "sample-3"]);
    expect(ids(await feed(FRIEND, "?limit=3"))).toEqual(["sample-1", "sample-2", "sample-3"]);
  });

  it("lists liked films, newest first", async () => {
    await swipe("sample-1", "right");
    await swipe("sample-2", "left");
    await swipe("sample-3", "right");
    expect(ids(await likes())).toEqual(["sample-3", "sample-1"]);
    expect(ids(await likes(FRIEND))).toEqual([]);
  });

  it("lets a later swipe replace the earlier one", async () => {
    await swipe("sample-1", "right");
    await swipe("sample-1", "left");
    expect(ids(await likes())).toEqual([]);
  });

  it("returns 404 for a swipe on an unknown film", async () => {
    expect((await swipe("nope", "right")).status).toBe(404);
  });

  it("survives the same film twice in one page", async () => {
    const film = { ...buildMovie({ id: "sample-9" }), popularity: 1 };
    await expect(movieRepository.upsertMany([film, film])).resolves.toBeUndefined();
  });

  it("serves the film's rating, running time, tagline and cast", async () => {
    const details = { rating: 7.8, votes: 1200, runtime: 148, tagline: "A line", cast: ["A", "B"] };
    await movieRepository.upsertMany([{ ...buildMovie({ id: "sample-9", ...details }), popularity: 99 }]);
    expect((await feed()).body.data[0]).toMatchObject(details);
  });

  it("brings cached sample films up to date at startup", async () => {
    await movieRepository.upsertMany([{ ...buildMovie({ id: "sample-1" }), popularity: 1 }]);
    await new MovieService().prepare();
    expect((await request(app).get("/movies/sample-1")).body.data.runtime).toBe(148);
  });

  it("honours limit", async () => {
    expect(ids(await feed(ME, "?limit=2"))).toHaveLength(2);
  });
});
