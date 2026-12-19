import { useState } from "react";
import { LikedScreen } from "./LikedScreen";
import { SwipeScreen } from "./SwipeScreen";

export function App() {
  const [tab, setTab] = useState<"Swipe" | "Liked">("Swipe");
  return (
    <>
      <header>
        <h1>Swypr</h1>
        <nav>
          {(["Swipe", "Liked"] as const).map((name) => (
            <button key={name} aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main>{tab === "Swipe" ? <SwipeScreen /> : <LikedScreen />}</main>
      <footer>This product uses the TMDB API but is not endorsed or certified by TMDB.</footer>
    </>
  );
}
