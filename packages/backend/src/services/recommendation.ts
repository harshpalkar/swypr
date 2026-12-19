import { CatalogMovie, Swipe } from "../types/movie";

const LIKES_BEFORE_TASTE_COUNTS = 5;
const EVERY_NTH_IS_POPULAR = 5;

const traits = (movie: CatalogMovie) => ({
  genres: (movie.genres ?? []).map((g) => `genre:${g}`),
  director: movie.director ? [`director:${movie.director}`] : [],
  cast: (movie.cast ?? []).map((c) => `cast:${c}`),
});

export function rank(candidates: CatalogMovie[], history: Swipe[], limit: number): CatalogMovie[] {
  const byPopularity = [...candidates].sort(
    (a, b) => b.popularity - a.popularity || a.id.localeCompare(b.id),
  );
  if (history.filter((s) => s.direction === "right").length < LIKES_BEFORE_TASTE_COUNTS) {
    return byPopularity.slice(0, limit);
  }

  const taste = new Map<string, number>();
  for (const { movie, direction } of history) {
    for (const trait of Object.values(traits(movie)).flat()) {
      taste.set(trait, (taste.get(trait) ?? 0) + (direction === "right" ? 1 : -1));
    }
  }
  // each group is averaged, so a film with many genres gets no head start
  const score = (movie: CatalogMovie) =>
    Object.values(traits(movie)).reduce(
      (total, group) =>
        total +
        (group.length ? group.reduce((sum, t) => sum + (taste.get(t) ?? 0), 0) / group.length : 0),
      0,
    );
  // sort is stable, so ties stay in popularity order
  const byTaste = [...byPopularity].sort((a, b) => score(b) - score(a));

  const chosen = new Set<CatalogMovie>();
  while (chosen.size < Math.min(limit, candidates.length)) {
    const position = history.length + chosen.size + 1;
    const source = position % EVERY_NTH_IS_POPULAR === 0 ? byPopularity : byTaste;
    chosen.add(source.find((movie) => !chosen.has(movie))!);
  }
  return [...chosen];
}
