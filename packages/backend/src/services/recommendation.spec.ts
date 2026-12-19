import { rank } from "./recommendation";
import { CatalogMovie, Direction, Swipe } from "../types/movie";

const film = (id: string, popularity: number, genres: string[], extra: Partial<CatalogMovie> = {}): CatalogMovie => ({
  id, title: id, year: 2000, posterUrl: "", popularity, genres, cast: [], ...extra,
});
const swiped = (direction: Direction, movie: CatalogMovie): Swipe => ({ direction, movie });
const likes = (n: number, genre: string) =>
  Array.from({ length: n }, (_, i) => swiped("right", film(`liked${i}`, 1, [genre])));
const ids = (list: CatalogMovie[]) => list.map((m) => m.id);

const popular = film("popular", 100, ["Romance"]);
const fitting = film("fitting", 1, ["Horror"]);

describe("rank", () => {
  it("goes by popularity with fewer than 5 likes", () => {
    expect(ids(rank([fitting, popular], likes(4, "Horror"), 2))).toEqual(["popular", "fitting"]);
  });

  it("goes by taste from 5 likes on", () => {
    expect(ids(rank([popular, fitting], likes(5, "Horror"), 2))).toEqual(["fitting", "popular"]);
  });

  it("pushes down what was skipped", () => {
    const history = [...likes(5, "Drama"), swiped("left", film("x", 1, ["Romance"]))];
    expect(ids(rank([popular, fitting], history, 2))).toEqual(["fitting", "popular"]);
  });

  it.each([
    ["director", { director: "D" }],
    ["cast", { cast: ["A"] }],
  ])("counts the %s", (_name, trait) => {
    const history = Array.from({ length: 5 }, (_, i) =>
      swiped("right", film(`l${i}`, 1, [], trait)),
    );
    expect(ids(rank([popular, film("same", 1, [], trait)], history, 1))).toEqual(["same"]);
  });

  it("makes every fifth card a popular one", () => {
    const horror = Array.from({ length: 6 }, (_, i) => film(`h${i}`, 1, ["Horror"]));
    // 5 swipes done, so the fifth card from here is the tenth
    const order = ids(rank([popular, ...horror], likes(5, "Horror"), 6));
    expect(order.indexOf("popular")).toBe(4);
    expect(new Set(order).size).toBe(6);
  });
});
