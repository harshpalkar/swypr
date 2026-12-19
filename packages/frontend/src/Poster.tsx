import { Movie } from "./api";

const FIELDS: Record<string, string> = {
  Action: "#e4572e",
  Adventure: "#d9822b",
  Animation: "#0f9d9a",
  Comedy: "#f3a712",
  Crime: "#5b2a86",
  Drama: "#b4204f",
  Fantasy: "#2f7d4f",
  Horror: "#8c1c13",
  Mystery: "#3f4a8a",
  Romance: "#e25a86",
  "Science Fiction": "#1677b8",
  Thriller: "#46525e",
};

export function Poster({ movie }: { movie: Movie }) {
  const field = FIELDS[movie.genres?.[0] ?? ""] ?? "#46525e";
  return (
    <div className="poster" style={{ background: field }}>
      {movie.posterUrl ? (
        <img src={movie.posterUrl} alt="" draggable={false} />
      ) : (
        <span className="poster-shape" aria-hidden="true" />
      )}
      <div className="poster-type">
        <h2>{movie.title}</h2>
        <p>
          {movie.year || ""}
          {movie.director ? `, ${movie.director}` : ""}
        </p>
      </div>
    </div>
  );
}
