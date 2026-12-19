import { MovieService } from "./movie.service";
import { NotFoundError } from "../errors";
import { buildMovie } from "../tests/factories/movie.factory";

const USER = "user";
const stored = (id: string) => ({ ...buildMovie({ id }), popularity: 1 });

describe("MovieService", () => {
  let repo: { findById: jest.Mock; findUnswiped: jest.Mock; upsertMany: jest.Mock };
  let swipes: { upsert: jest.Mock; findByUser: jest.Mock };
  let service: MovieService;

  beforeEach(() => {
    repo = { findById: jest.fn(), findUnswiped: jest.fn(), upsertMany: jest.fn() };
    swipes = { upsert: jest.fn(), findByUser: jest.fn().mockResolvedValue([]) };
    service = new MovieService(repo as any, swipes as any);
  });

  it("returns a movie without its internal popularity", async () => {
    repo.findById.mockResolvedValue(stored("1"));
    await expect(service.getMovieById("1")).resolves.toEqual(buildMovie({ id: "1" }));
  });

  it("throws NotFoundError for an unknown movie", async () => {
    repo.findById.mockResolvedValue(undefined);
    await expect(service.getMovieById("999")).rejects.toThrow(NotFoundError);
  });

  it("does not save a swipe on an unknown movie", async () => {
    repo.findById.mockResolvedValue(undefined);
    await expect(
      service.swipeMovie({ userId: USER, movieId: "999", direction: "left" }),
    ).rejects.toThrow(NotFoundError);
    expect(swipes.upsert).not.toHaveBeenCalled();
  });

  it("saves a swipe", async () => {
    repo.findById.mockResolvedValue(stored("1"));
    await service.swipeMovie({ userId: USER, movieId: "1", direction: "right" });
    expect(swipes.upsert).toHaveBeenCalledWith(USER, "1", "right");
  });
});
