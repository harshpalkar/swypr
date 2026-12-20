import { PointerEvent, useEffect, useState } from "react";
import { Direction, Movie } from "./api";
import { inksFor, Poster } from "./Poster";
import { Stars } from "./Stars";
import { useFeed } from "./useFeed";

// how far a card must be dragged to count
const COMMIT = 90;

const duration = (minutes: number) =>
  minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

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

  // how far towards a decision the card has been dragged, from -1 to 1
  const pull = Math.max(-1, Math.min(1, dx / COMMIT));

  return (
    <section
      className={drag ? "swipe holding" : "swipe"}
      style={{ "--like-pull": Math.max(0, pull), "--skip-pull": Math.max(0, -pull) } as React.CSSProperties}
    >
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
            <span className={leaving.direction === "right" ? "stamp like" : "stamp skip"}>
              {leaving.direction === "right" ? "Like" : "Skip"}
            </span>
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
        <div className="about-film" key={movie.id}>
          {movie.posterUrl && (
            <p className="title">
              {movie.title}
              <span>
                {movie.year || ""}
                {movie.director ? `, ${movie.director}` : ""}
              </span>
            </p>
          )}
          {movie.rating && (
            <p className="rating">
              <Stars rating={movie.rating} />
              <strong>{movie.rating.toFixed(1)}</strong>
              {movie.votes && <span>{movie.votes.toLocaleString("en-US")} votes on TMDB</span>}
            </p>
          )}
          <ul className="genres">
            {movie.genres?.map((genre) => <li key={genre}>{genre}</li>)}
            {movie.runtime && <li className="runtime">{duration(movie.runtime)}</li>}
          </ul>
          {movie.tagline && <p className="tagline">{movie.tagline}</p>}
          <p className="about">{movie.description}</p>
          {!!movie.cast?.length && <p className="cast">Starring {movie.cast.join(", ")}</p>}
        </div>
        <p className="hint">Drag the poster, or use the left and right arrow keys.</p>
        {movie.id.startsWith("sample-") && (
          <p className="sample">These are sample films, shown until a TMDB key is added.</p>
        )}
      </div>
    </section>
  );
}
