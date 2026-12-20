// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Movie } from "./api";
import { App } from "./App";

const film = (id: string, title: string) => ({ id, title, year: 2000, posterUrl: "", genres: ["Drama"] });
const ok = (data: unknown) => new Response(JSON.stringify({ data }), { status: 200 });

let feed: Movie[] = [film("1", "First"), film("2", "Second")];
let likes: Movie[] = [film("9", "Loved One")];
let failSwipe = false;
let failFeed = false;
let hangSwipe = false;
const calls: { url: string; init?: RequestInit }[] = [];

beforeEach(() => {
  feed = [film("1", "First"), film("2", "Second")];
  likes = [film("9", "Loved One")];
  failSwipe = false;
  failFeed = false;
  hangSwipe = false;
  calls.length = 0;
  localStorage.clear();
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    if (url.endsWith("/swipe")) {
      if (hangSwipe) return new Promise<Response>(() => {});
      if (failSwipe) return new Response("{}", { status: 500 });
      feed = feed.filter((f) => !url.includes(`/${f.id}/`));
      return new Response(null, { status: 204 });
    }
    if (url.startsWith("/likes")) return ok(likes);
    if (failFeed) return new Response(JSON.stringify({ message: "Films are unavailable" }), { status: 503 });
    return ok(feed);
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const heading = (name: string) => screen.findByRole("heading", { name });
const header = (i: number) => (calls[i].init?.headers as Record<string, string>)["X-Swypr-Id"];

// the app opens on the homepage
const swiping = () => {
  const view = render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Start swiping" }));
  return view;
};

describe("App", () => {
  it("shows the TMDB logo with the attribution notice on every screen", async () => {
    swiping();
    const logo = await screen.findByRole("img", { name: "TMDB" });
    expect(logo.getAttribute("src")).toBe("/tmdb.svg");
    expect(screen.getByText(/not endorsed or certified by TMDB/)).toBeTruthy();
  });

  it("opens on the homepage and saves no swipes from there", async () => {
    render(<App />);
    screen.getByRole("heading", { name: "Find something to watch tonight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });

    expect(calls.some((c) => c.url.endsWith("/swipe"))).toBe(false);
  });

  it("previews up to three posters on the homepage", async () => {
    feed = ["1", "2", "3", "4"].map((id) => film(id, `Film ${id}`));
    const { container } = render(<App />);

    await waitFor(() => expect(container.querySelectorAll(".fan .poster")).toHaveLength(3));
  });

  it("can still start when the homepage preview fails to load", async () => {
    failFeed = true;
    render(<App />);
    failFeed = false;
    fireEvent.click(screen.getByRole("button", { name: "Start swiping" }));
    await heading("First");
  });

  it("goes back to the homepage from the name at the top", async () => {
    swiping();
    await heading("First");
    fireEvent.click(screen.getByRole("button", { name: "Swypr" }));
    screen.getByRole("button", { name: "Start swiping" });
  });

  it("shows the first film and keeps one visitor id", async () => {
    swiping();
    await heading("First");
    cleanup();
    swiping();
    await heading("First");
    expect(header(0)).toMatch(/^[0-9a-f-]{36}$/);
    expect(header(1)).toBe(header(0));
  });

  it("saves a like and moves to the next film", async () => {
    swiping();
    await heading("First");
    fireEvent.click(screen.getByRole("button", { name: "Like" }));

    await heading("Second");
    const post = calls.find((c) => c.url === "/movies/1/swipe");
    expect(post?.init?.body).toBe('{"direction":"right"}');
  });

  it("skips with the left arrow key", async () => {
    swiping();
    await heading("First");
    fireEvent.keyDown(window, { key: "ArrowLeft" });

    await heading("Second");
    expect(calls.find((c) => c.url === "/movies/1/swipe")?.init?.body).toBe('{"direction":"left"}');
  });

  it("leaves browser shortcuts alone", async () => {
    swiping();
    await heading("First");
    fireEvent.keyDown(window, { key: "ArrowLeft", altKey: true });
    fireEvent.keyDown(window, { key: "ArrowLeft", metaKey: true });

    expect(calls.some((c) => c.url.endsWith("/swipe"))).toBe(false);
  });

  it("shows a film's poster, and its own artwork if the image will not load", async () => {
    feed = [{ ...film("1", "First"), posterUrl: "https://images.test/first.jpg" }];
    const { container } = swiping();
    await heading("First");
    const image = () => container.querySelector('img[src="https://images.test/first.jpg"]');
    expect(container.querySelector(".poster > svg")).toBeNull();

    fireEvent.error(image()!);

    expect(image()).toBeNull();
    expect(container.querySelector(".poster > svg")).toBeTruthy();
  });

  it("shows the rating, running time, tagline and cast", async () => {
    feed = [{ ...film("1", "First"), rating: 7.8, votes: 1200, runtime: 148, tagline: "A line", cast: ["Ann", "Bo"] }];
    swiping();
    await heading("First");

    screen.getByRole("img", { name: "Rated 7.8 out of 10" });
    screen.getByText("1,200 votes on TMDB");
    screen.getByText("2h 28m");
    screen.getByText("A line");
    screen.getByText("Starring Ann, Bo");
  });

  it("shows no stars for a film without a rating", async () => {
    swiping();
    await heading("First");
    expect(screen.queryByRole("img", { name: /Rated/ })).toBeNull();
  });

  it("brings the film back when the swipe cannot be saved", async () => {
    failSwipe = true;
    swiping();
    await heading("First");
    fireEvent.click(screen.getByRole("button", { name: "Like" }));

    await screen.findByRole("alert");
    await heading("First");
  });

  it("explains a failed load and retries", async () => {
    failFeed = true;
    swiping();
    await screen.findByText("Films are unavailable");
    failFeed = false;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await heading("First");
  });

  it("says when there is nothing left", async () => {
    feed = [];
    swiping();
    await screen.findByText(/seen every film/);
  });

  it("says when the films are samples", async () => {
    feed = [film("sample-1", "First")];
    swiping();
    await screen.findByText(/sample films/);
  });

  it("does not claim the films ran out while a swipe is still being saved", async () => {
    feed = [film("1", "First")];
    hangSwipe = true;
    swiping();
    await heading("First");
    fireEvent.click(screen.getByRole("button", { name: "Like" }));

    await screen.findByText(/Finding films/);
    expect(screen.queryByText(/seen every film/)).toBeNull();
  });

  it("can look again once the films run out", async () => {
    feed = [];
    swiping();
    await screen.findByText(/seen every film/);
    feed = [film("3", "Third")];
    fireEvent.click(screen.getByRole("button", { name: "Look again" }));
    await heading("Third");
  });

  it("lists liked films", async () => {
    swiping();
    await heading("First");
    fireEvent.click(screen.getByRole("button", { name: "Liked" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Loved One" })).toBeTruthy());
  });

  it("shows each liked film as a ticket with its year, director and rating", async () => {
    likes = [{ ...film("9", "Loved One"), year: 2021, director: "Dee Rees", rating: 8.1, votes: 300 }];
    swiping();
    await heading("First");
    fireEvent.click(screen.getByRole("button", { name: "Liked" }));
    const ticket = (await screen.findByRole("heading", { name: "Loved One" })).closest("li")!;
    expect(ticket.textContent).toContain("2021, Dee Rees");
    expect(ticket.textContent).toContain("8.1");
    expect(ticket.querySelector('[role="img"]')?.getAttribute("aria-label")).toBe("Rated 8.1 out of 10");
  });

  it("lights the liked screen deep red", async () => {
    swiping();
    await heading("First");
    fireEvent.click(screen.getByRole("button", { name: "Liked" }));
    await heading("Loved One");
    expect(document.documentElement.style.getPropertyValue("--light")).toBe("#6b1a2b");
  });
});
