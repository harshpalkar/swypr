import { useEffect, useState } from "react";
import { fetchLikes, Movie } from "./api";
import { Poster } from "./Poster";

export function LikedScreen() {
  const [movies, setMovies] = useState<Movie[]>();
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    fetchLikes().then(setMovies, (err: Error) => setError(err.message));
  };
  useEffect(load, []);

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
      <ul className="liked">
        {movies.map((movie, i) => (
          <li key={movie.id} style={{ animationDelay: `${Math.min(i, 11) * 45}ms` }}>
            <Poster movie={movie} />
          </li>
        ))}
      </ul>
    </section>
  );
}
