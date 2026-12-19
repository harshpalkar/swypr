import { PointerEvent, useEffect, useState } from "react";
import { Direction } from "./api";
import { Poster } from "./Poster";
import { useFeed } from "./useFeed";

// how far a card must be dragged to count
const COMMIT = 90;

export function SwipeScreen() {
  const { movie, loading, error, swipe, retry } = useFeed();
  const [drag, setDrag] = useState<{ from: number; dx: number } | null>(null);
  const act = (direction: Direction) => {
    setDrag(null);
    if (movie) swipe(movie, direction);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key === "ArrowLeft") act("left");
      if (event.key === "ArrowRight") act("right");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!movie) {
    if (loading) return <p className="note">Finding films. The first visit can take a minute.</p>;
    if (error)
      return (
        <div className="note">
          <p role="alert">{error}</p>
          <button onClick={retry}>Try again</button>
        </div>
      );
    return (
      <div className="note">
        <p>You have seen every film we have for now. Your likes are under Liked.</p>
        <button onClick={retry}>Look again</button>
      </div>
    );
  }

  const dx = drag?.dx ?? 0;
  const release = () => {
    if (dx > COMMIT) act("right");
    else if (dx < -COMMIT) act("left");
    else setDrag(null);
  };

  return (
    <section className="swipe">
      <div
        key={movie.id}
        className={drag ? "card dragging" : "card"}
        style={{ transform: `translateX(${dx}px) rotate(${dx / 18}deg)` }}
        onPointerDown={(e: PointerEvent) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          setDrag({ from: e.clientX, dx: 0 });
        }}
        onPointerMove={(e) => drag && setDrag({ from: drag.from, dx: e.clientX - drag.from })}
        onPointerUp={release}
        onPointerCancel={() => setDrag(null)}
      >
        <Poster movie={movie} />
        {Math.abs(dx) > 30 && (
          <span className={dx > 0 ? "stamp like" : "stamp skip"}>{dx > 0 ? "Like" : "Skip"}</span>
        )}
      </div>

      <div className="actions">
        <button className="skip" onClick={() => act("left")}>
          Skip
        </button>
        <button className="like" onClick={() => act("right")}>
          Like
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      <p className="genres">{movie.genres?.join(", ")}</p>
      <p className="about">{movie.description}</p>
      {movie.id.startsWith("sample-") && (
        <p className="genres sample">These are sample films, shown until a TMDB key is added.</p>
      )}
    </section>
  );
}
