import { PointerEvent, useEffect, useState } from "react";
import { Direction, Movie } from "./api";
import { inksFor, Poster } from "./Poster";
import { useFeed } from "./useFeed";

// how far a card must be dragged to count
const COMMIT = 90;

const Cross = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);
const Heart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20.5C5 15.8 2.5 12.4 2.5 8.8A4.8 4.8 0 0 1 12 7.2a4.8 4.8 0 0 1 9.500 1.600c0 3.600-2.500 7-9.500 11.700z" fill="currentColor" />
  </svg>
);

export function SwipeScreen() {
  const { movie, next, loading, error, swipe, retry } = useFeed();
  const [drag, setDrag] = useState<{ id: string; from: number; dx: number } | null>(null);
  // the card that was just swiped, kept on screen while it flies off
  const [leaving, setLeaving] = useState<{ movie: Movie; direction: Direction; from: number } | null>(null);
  const dx = drag && drag.id === movie?.id ? drag.dx : 0;

  const act = (direction: Direction) => {
    setDrag(null);
    if (!movie) return;
    setLeaving({ movie, direction, from: dx });
    swipe(movie, direction);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === "ArrowLeft") act("left");
      if (event.key === "ArrowRight") act("right");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // the page takes its light from the film on screen
  const light = movie && inksFor(movie)[0];
  useEffect(() => {
    if (light) document.documentElement.style.setProperty("--light", light);
  }, [light]);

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

  const release = () => {
    if (dx > COMMIT) act("right");
    else if (dx < -COMMIT) act("left");
    else setDrag(null);
  };

  return (
    <section className="swipe">
      <div className="deck">
        {next && (
          <div className="card under" aria-hidden="true" key={`under-${next.id}`}>
            <Poster movie={next} />
          </div>
        )}
        <div
          key={movie.id}
          className={dx ? "card top dragging" : "card top"}
          style={{ transform: `translateX(${dx}px) rotate(${dx / 18}deg)` }}
          onPointerDown={(e: PointerEvent) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            setDrag({ id: movie.id, from: e.clientX, dx: 0 });
          }}
          onPointerMove={(e) => drag && setDrag({ ...drag, dx: e.clientX - drag.from })}
          onPointerUp={release}
          onPointerCancel={() => setDrag(null)}
        >
          <Poster movie={movie} />
          {Math.abs(dx) > 30 && (
            <span className={dx > 0 ? "stamp like" : "stamp skip"}>{dx > 0 ? "Like" : "Skip"}</span>
          )}
        </div>
        {leaving && leaving.movie.id !== movie.id && (
          <div
            key={`leaving-${leaving.movie.id}`}
            className={`card leaving ${leaving.direction}`}
            style={{ "--from": `${leaving.from}px` } as React.CSSProperties}
            onAnimationEnd={() => setLeaving(null)}
            aria-hidden="true"
          >
            <Poster movie={leaving.movie} />
          </div>
        )}
      </div>

      <div className="actions">
        <button className="skip" onClick={() => act("left")}>
          <Cross />
          Skip
        </button>
        <button className="like" onClick={() => act("right")}>
          <Heart />
          Like
        </button>
      </div>

      <div className="details">
        {error && <p role="alert">{error}</p>}
        <ul className="genres">
          {movie.genres?.map((genre) => <li key={genre}>{genre}</li>)}
        </ul>
        <p className="about">{movie.description}</p>
        <p className="hint">Drag the poster, or use the left and right arrow keys.</p>
        {movie.id.startsWith("sample-") && (
          <p className="sample">These are sample films, shown until a TMDB key is added.</p>
        )}
      </div>
    </section>
  );
}
