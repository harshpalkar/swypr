import { useEffect, useState } from "react";
import { fetchFeed, Movie } from "./api";
import { inksFor, Poster } from "./Poster";

export function HomeScreen({ onStart }: { onStart: () => void }) {
  // the posters are a preview only, so a failure here just leaves the space empty
  const [films, setFilms] = useState<Movie[]>([]);
  useEffect(() => {
    fetchFeed().then(
      (list) => setFilms(list.slice(0, 3)),
      () => {},
    );
  }, []);

  useEffect(() => {
    if (films[0]) document.documentElement.style.setProperty("--light", inksFor(films[0])[0]);
  }, [films]);

  return (
    <section className="home">
      <div className="fan" aria-hidden="true">
        {films.map((movie) => (
          <Poster key={movie.id} movie={movie} />
        ))}
      </div>
      <div className="pitch">
        <h2>Find something to watch tonight</h2>
        <p>
          Swipe right on a film you like and left on one you don't. Your likes are saved, and what you see next
          follows them. No sign-up.
        </p>
        <button onClick={onStart}>Start swiping</button>
      </div>
    </section>
  );
}
