export interface Movie {
  id: string;
  title: string;
  year: number;
  posterUrl: string;
  description?: string;
  genres?: string[];
  director?: string;
  cast?: string[];
  rating?: number;
  votes?: number;
  runtime?: number;
  tagline?: string;
}

export type Direction = "left" | "right";

const ID_KEY = "swypr-id";

// The id is the only credential: it lives in this browser and is sent as a header.
function visitorId(): string {
  let id = localStorage.getItem(ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(ID_KEY, id);
  }
  return id;
}

async function call(url: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(url, {
    ...init,
    headers: { "X-Swypr-Id": visitorId(), "Content-Type": "application/json" },
  }).catch(() => {
    throw new Error("Could not reach Swypr. Check your connection.");
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? "Something went wrong.");
  }
  return response;
}

const list = async (url: string): Promise<Movie[]> => (await (await call(url)).json()).data;

export const fetchFeed = () => list("/movies?limit=10");
export const fetchLikes = () => list("/likes");
export const saveSwipe = async (id: string, direction: Direction) => {
  await call(`/movies/${encodeURIComponent(id)}/swipe`, {
    method: "POST",
    body: JSON.stringify({ direction }),
  });
};
