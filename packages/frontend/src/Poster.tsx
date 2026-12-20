import { ReactElement, useState } from "react";
import { Movie } from "./api";

// field, first ink, second ink
const INKS: Record<string, [string, string, string]> = {
  Action: ["#c8381e", "#ffb238", "#4a0d1f"],
  Adventure: ["#b8621b", "#ffd36b", "#17464a"],
  Animation: ["#0d8c89", "#ffd23f", "#ff6f61"],
  Comedy: ["#e89a0c", "#ff5d73", "#2b2a6f"],
  Crime: ["#43206b", "#ff6f61", "#140a2b"],
  Drama: ["#9d1b48", "#ff9d76", "#2a0a2e"],
  Fantasy: ["#1f6b4a", "#c9f27a", "#0b2b3a"],
  Horror: ["#6e1216", "#ff5a36", "#14060c"],
  Mystery: ["#2f3a7d", "#8fd3ff", "#111338"],
  Romance: ["#d2457a", "#ffd0b5", "#5a1650"],
  "Science Fiction": ["#105f9c", "#7ef0d4", "#0a1640"],
  Thriller: ["#2e5260", "#f2e26b", "#0d1b24"],
};

export const inksFor = (movie: Movie) => INKS[movie.genres?.[0] ?? ""] ?? INKS.Thriller;

const seedOf = (text: string) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

type Motif = (a: string, b: string, x: number) => ReactElement;

// Each motif draws in the top of a 200 x 300 sheet; the title sits below.
const MOTIFS: Motif[] = [
  // planet and orbit
  (a, b, x) => (
    <>
      <circle cx={100 + x} cy="105" r="62" fill={a} />
      <circle cx={122 + x} cy="92" r="54" fill={b} opacity="0.55" />
      <ellipse cx={100 + x} cy="105" rx="112" ry="26" fill="none" stroke={a} strokeWidth="3" transform={`rotate(-18 ${100 + x} 105)`} />
    </>
  ),
  // rising sun over ridges
  (a, b, x) => (
    <>
      <circle cx={100 + x} cy="112" r="58" fill={a} />
      {[118, 132, 146, 160].map((y, i) => (
        <rect key={y} x="0" y={y} width="200" height={2 + i * 1.6} fill={b} />
      ))}
      <path d={`M-10 205 L${55 + x} 128 L${105 + x} 188 L${148 + x} 140 L210 215 V300 H-10Z`} fill={b} />
    </>
  ),
  // projector beams
  (a, b, x) => (
    <>
      <path d={`M${100 + x} -10 L${18 + x} 230 H${92 + x}Z`} fill={a} opacity="0.9" />
      <path d={`M${100 + x} -10 L${110 + x} 230 H${190 + x}Z`} fill={a} opacity="0.45" />
      <circle cx={100 + x} cy="152" r="34" fill={b} />
    </>
  ),
  // two lenses
  (a, b, x) => (
    <>
      <circle cx={74 + x} cy="112" r="54" fill={a} />
      <circle cx={126 + x} cy="112" r="54" fill={b} opacity="0.8" />
    </>
  ),
  // nested arches
  (a, b, x) => (
    <>
      {[86, 66, 46, 26].map((r, i) => (
        <path key={r} d={`M${100 + x - r} 190 V${116} a${r} ${r} 0 0 1 ${r * 2} 0 V190Z`} fill={i % 2 ? b : a} />
      ))}
    </>
  ),
];

function Art({ movie }: { movie: Movie }) {
  const [field, a, b] = inksFor(movie);
  const seed = seedOf(movie.id + movie.title);
  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="200" height="300" fill={field} />
      {MOTIFS[(seed >>> 4) % MOTIFS.length](a, b, (seed % 17) - 8)}
    </svg>
  );
}

export function Poster({ movie, titled = true }: { movie: Movie; titled?: boolean }) {
  const [field] = inksFor(movie);
  const [failed, setFailed] = useState(false);
  const photo = movie.posterUrl && !failed;
  return (
    <div className={photo ? "poster" : "poster drawn"} style={{ background: field }}>
      {photo ? (
        <img src={movie.posterUrl} alt="" draggable={false} onError={() => setFailed(true)} />
      ) : (
        <Art movie={movie} />
      )}
      {titled && (
        <div className="poster-type">
          <h2>{movie.title}</h2>
          <p>
            {movie.year || ""}
            {movie.director ? `, ${movie.director}` : ""}
          </p>
        </div>
      )}
    </div>
  );
}
