import { useState } from "react";
import { HomeScreen } from "./HomeScreen";
import { LikedScreen } from "./LikedScreen";
import { SwipeScreen } from "./SwipeScreen";

export function App() {
  const [tab, setTab] = useState<"Home" | "Swipe" | "Liked">("Home");
  return (
    <>
      <header>
        <h1>
          <button className="brand" onClick={() => setTab("Home")}>
            Swypr
          </button>
        </h1>
        <nav>
          {(["Swipe", "Liked"] as const).map((name) => (
            <button key={name} aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === "Home" && <HomeScreen onStart={() => setTab("Swipe")} />}
        {tab === "Swipe" && <SwipeScreen />}
        {tab === "Liked" && <LikedScreen />}
      </main>
      <footer>
        <img src="/tmdb.svg" alt="TMDB" width="95" height="41" />
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </footer>
    </>
  );
}
