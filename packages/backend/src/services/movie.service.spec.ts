import { MovieService } from "./movie.service";
import { NotFoundError, ServiceUnavailableError } from "../errors";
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

describe("MovieService suggestions", () => {
  let repo: { findUnswiped: jest.Mock; upsertMany: jest.Mock };
  let swipes: { findByUser: jest.Mock };
  let catalog: { sample: boolean; popular: jest.Mock; similar: jest.Mock };
  let service: MovieService;
  const films = (n: number) => Array.from({ length: n }, (_, i) => stored(String(i)));

  beforeEach(() => {
    repo = { findUnswiped: jest.fn(), upsertMany: jest.fn() };
    swipes = { findByUser: jest.fn().mockResolvedValue([]) };
    catalog = { sample: false, popular: jest.fn(), similar: jest.fn().mockResolvedValue([]) };
    service = new MovieService(repo as any, swipes as any, catalog);
  });

  it("fetches the next popular page when fewer than 10 films remain", async () => {
    repo.findUnswiped.mockResolvedValueOnce([]).mockResolvedValue(films(12));
    catalog.popular.mockResolvedValue(films(12));

    await expect(service.getSuggestions("u", 3)).resolves.toHaveLength(3);
    expect(catalog.popular).toHaveBeenCalledWith(1);
    expect(repo.upsertMany).toHaveBeenCalledWith(films(12));
  });

  it("does not call the catalog while enough films remain", async () => {
    repo.findUnswiped.mockResolvedValue(films(10));
    await service.getSuggestions("u", 3);
    expect(catalog.popular).not.toHaveBeenCalled();
  });

  it("serves cached films when the catalog is unreachable", async () => {
    repo.findUnswiped.mockResolvedValue(films(2));
    catalog.popular.mockResolvedValue(null);
    await expect(service.getSuggestions("u", 10)).resolves.toHaveLength(2);
  });

  it("answers 503 when unreachable with nothing cached", async () => {
    repo.findUnswiped.mockResolvedValue([]);
    catalog.popular.mockResolvedValue(null);
    await expect(service.getSuggestions("u", 10)).rejects.toThrow(ServiceUnavailableError);
  });

  it("answers from the cache without waiting for a slow catalog", async () => {
    repo.findUnswiped.mockResolvedValue(films(2));
    catalog.popular.mockReturnValue(new Promise(() => {}));
    await expect(service.getSuggestions("u", 10)).resolves.toHaveLength(2);
  });

  it("runs one refill at a time", async () => {
    repo.findUnswiped.mockResolvedValue(films(2));
    catalog.popular.mockReturnValue(new Promise(() => {}));
    await Promise.all([service.getSuggestions("u", 10), service.getSuggestions("v", 10)]);
    await new Promise(setImmediate);
    expect(catalog.popular).toHaveBeenCalledTimes(1);
  });

  it("reads past pages the visitor has already swiped", async () => {
    let page = 0;
    catalog.popular.mockImplementation(async (n: number) => ((page = n), films(1)));
    repo.findUnswiped.mockImplementation(async () => (page >= 6 ? films(1) : []));
    await expect(service.getSuggestions("u", 10)).resolves.toHaveLength(1);
  });

  it("returns an empty list when every film has been swiped", async () => {
    repo.findUnswiped.mockResolvedValue([]);
    catalog.popular.mockResolvedValue([]);
    await expect(service.getSuggestions("u", 10)).resolves.toEqual([]);
  });
});
