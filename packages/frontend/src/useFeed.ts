import { useCallback, useEffect, useRef, useState } from "react";
import { Direction, fetchFeed, Movie, saveSwipe } from "./api";

export function useFeed() {
  const [queue, setQueue] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const swiped = useRef(new Set<string>());

  // Keeps the card on screen and replaces what follows with fresh suggestions.
  const refresh = useCallback(async () => {
    const fresh = (await fetchFeed()).filter((m) => !swiped.current.has(m.id));
    setQueue((current) => {
      const head = current.filter((m) => !swiped.current.has(m.id)).slice(0, 1);
      return [...head, ...fresh.filter((m) => m.id !== head[0]?.id)];
    });
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
    setLoading(false);
  }, [refresh]);

  useEffect(() => {
    load();
  }, [load]);

  async function swipe(movie: Movie, direction: Direction) {
    if (swiped.current.has(movie.id)) return;
    swiped.current.add(movie.id);
    setQueue((current) => current.filter((m) => m.id !== movie.id));
    setError("");
    try {
      await saveSwipe(movie.id, direction);
    } catch {
      swiped.current.delete(movie.id);
      setQueue((current) => [movie, ...current]);
      setError(`Your swipe on ${movie.title} was not saved. Try it again.`);
      return;
    }
    // a failed top-up is not worth an alert while there are still cards
    await refresh().catch((err) => setError((err as Error).message));
  }

  return { movie: queue[0], loading, error, swipe, retry: load };
}
