import { useEffect, useState } from "react";
import { fetchLikes, Movie } from "./api";
import { Poster } from "./Poster";
import { Stars } from "./Stars";

// the glow behind the tickets, a cinema lobby in deep red
const LOBBY = "#6b1a2b";

export function LikedScreen() {
  const [movies, setMovies] = useState<Movie[]>();
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    fetchLikes().then(setMovies, (err: Error) => setError(err.message));
  };
  useEffect(load, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--light", LOBBY);
  }, []);

  if (error)
    return (
      <div className="note">
        <p role="alert">{error}</p>
        <button onClick={load}>Try again</button>
      </div>
    );
  if (!movies) return <p className="note">Loading your likes.</p>;
  if (movies.length === 0)
    return <p className="note">No likes yet. Swipe right on a film and it lands here.</p>;

  return (
    <section>
      <p className="count">
        {movies.length === 1 ? "1 film you liked" : `${movies.length} films you liked`}
      </p>
      <ul className="tickets">
        {movies.map((movie, i) => (
          <li className="ticket" key={movie.id} style={{ animationDelay: `${Math.min(i, 11) * 45}ms` }}>
            <div className="stub">
              <Poster movie={movie} titled={false} />
            </div>
            <div className="admit">
              <h2>{movie.title}</h2>
              <p className="meta">
                {movie.year || ""}
                {movie.director ? `, ${movie.director}` : ""}
              </p>
              {movie.rating && (
                <p className="rating">
                  <Stars rating={movie.rating} />
                  <strong>{movie.rating.toFixed(1)}</strong>
                </p>
              )}
              <p className="admit-one" aria-hidden="true">
                Admit one
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
