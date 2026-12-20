import { createTmdbCatalog } from "./tmdb.catalog";

const json = (body: unknown, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => body });

const detail = (id: number, extra = {}) => ({
  id,
  title: `Film ${id}`,
  release_date: "2010-07-15",
  poster_path: "/p.jpg",
  overview: "About it",
  popularity: 50,
  vote_average: 7.84,
  vote_count: 1200,
  runtime: 148,
  tagline: "A line",
  adult: false,
  genres: [{ name: "Drama" }],
  credits: {
    crew: [{ job: "Writer", name: "W" }, { job: "Director", name: "D" }],
    cast: [{ name: "A" }, { name: "B" }, { name: "C" }, { name: "E" }],
  },
  ...extra,
});

describe("TMDB catalog", () => {
  const fetchMock = jest.fn();
  const catalog = createTmdbCatalog("k3y", fetchMock as unknown as typeof fetch);

  beforeEach(() => fetchMock.mockReset());

  it("maps a popular page with director and top three cast", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ results: [{ id: 7 }] }))
      .mockResolvedValueOnce(json(detail(7)));

    await expect(catalog.popular(2)).resolves.toEqual([
      {
        id: "7",
        title: "Film 7",
        year: 2010,
        posterUrl: "https://image.tmdb.org/t/p/w500/p.jpg",
        description: "About it",
        genres: ["Drama"],
        director: "D",
        cast: ["A", "B", "C"],
        popularity: 50,
        rating: 7.8,
        votes: 1200,
        runtime: 148,
        tagline: "A line",
      },
    ]);
    expect(String(fetchMock.mock.calls[0][0])).toContain("/movie/popular?page=2&api_key=k3y");
  });

  it("leaves out a rating nobody has voted on, and an unknown running time", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ results: [{ id: 7 }] }))
      .mockResolvedValueOnce(json(detail(7, { vote_average: 0, vote_count: 0, runtime: 0, tagline: "" })));

    const [movie] = (await catalog.popular(1))!;
    for (const key of ["rating", "votes", "runtime", "tagline"]) expect(movie).not.toHaveProperty(key);
  });

  it("asks for recommendations of a liked film", async () => {
    fetchMock.mockResolvedValueOnce(json({ results: [] }));
    await expect(catalog.similar("7")).resolves.toEqual([]);
    expect(String(fetchMock.mock.calls[0][0])).toContain("/movie/7/recommendations");
  });

  it("leaves out adult titles and films whose details fail", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ results: [{ id: 1 }, { id: 2, adult: true }, { id: 3 }] }))
      .mockResolvedValueOnce(json(detail(1)))
      .mockResolvedValueOnce(json({}, false));

    const movies = await catalog.popular(1);
    expect(movies?.map((m) => m.id)).toEqual(["1"]);
  });

  it("counts a page whose details all fail as unreachable", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ results: [{ id: 1 }] }))
      .mockResolvedValueOnce(json({}, false));
    await expect(catalog.popular(1)).resolves.toBeNull();
  });

  it("treats pages past TMDB's last as the end", async () => {
    await expect(catalog.popular(501)).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns null when TMDB cannot be reached", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    await expect(catalog.popular(1)).resolves.toBeNull();
  });
});
