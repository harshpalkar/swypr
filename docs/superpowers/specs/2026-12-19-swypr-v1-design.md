# Swypr v1 design

Status: approved 2026-12-19.

Anything marked **(my call)** was not discussed. Change it if you disagree.

## Intent

Swypr is a learning project that other people will also use on a hosted site. Visitors swipe on films, and the suggestions adapt to what they like.

## Goals

- Start swiping from a link, with no sign-up.
- Real films from TMDB.
- Suggestions that change with each swipe.
- A list of liked films.
- Friends can compare likes through a link **(proposed by me, built last)**.
- Runs on free services.

## Non-goals

- Accounts, passwords, or keeping likes across devices.
- Recommendations based on other users' tastes (possible later, from the stored swipes).
- Native apps.
- Ads or paid features. TMDB's free API is non-commercial only.

## Would count as failure

- A visitor has to register before swiping.
- A film comes back after it was swiped.
- Likes disappear when the server restarts.
- The TMDB key or database URL reaches the browser or the repo.

## Approaches

| Approach | Trade-off |
|---|---|
| A. Browser only, likes stored locally | No server to run, but no friend matching and little backend learning |
| B. Browser to browser (WebRTC) | No database, but both people must be online and some networks block it |
| **C. Anonymous ID with our API and database** (chosen) | Needs hosting and a database, keeps the backend work, friends can swipe at different times |

C was chosen.

## Constraints

- Node, TypeScript, Express, CommonJS only.
- Layers stay routes → controllers → services → repositories.
- Controllers validate with Zod. Services hold logic and throw domain errors. Repositories hold no logic.

One rule in `Swypr plan.md` cannot hold: "do not modify services" when repositories move to a database. Database calls are asynchronous, so services, controllers and their tests become `async`. Database failures surface as 500.

This design replaces steps 14 onward of `Swypr plan.md`. Login (steps 17–19) is dropped.

## Stack

- Database: Neon (Postgres).
- ORM: TypeORM, already a dependency, with migrations **(my call; the old plan said Prisma or Drizzle)**.
- Web page: React with Vite in `packages/frontend`, served by the Express app so there is one deploy and no cross-origin setup **(my call)**.
- Hosting: one Render free web service. It sleeps after 15 idle minutes, so the page shows a loading state on first visit.

## Identity

- On first visit the browser creates a random UUID, stores it in `localStorage`, and sends it as an `X-Swypr-Id` header **(my call)**.
- Requests that need it and lack a valid UUID get 400.
- The ID acts as the password. It never appears in a shared link or a log.
- Clearing browser data starts over.

## API

| Endpoint | Behaviour |
|---|---|
| `GET /movies?limit=` | Unswiped films for this ID, best first. Honours `limit` (default 10, range 1–50) **(my call to reuse this route)** |
| `GET /movies/:id` | One film, or 404 |
| `POST /movies/:id/swipe` | Saves `left` or `right`; swiping the same film again replaces the earlier choice. 204, or 404 for an unknown film |
| `GET /likes` | Films this ID swiped right, newest first |
| `GET /share` | This ID's share code, created on first request |
| `GET /matches/:code` | Films both this ID and the code's owner liked |
| `GET /health`, `/docs` | As today |

Unknown routes return 404. Validation failures return 400.

## Data

- `movie`: TMDB id, title, year, poster URL, description, genres, director, top three cast **(three is my call)**.
- `swipe`: user ID, movie id, direction, time. Unique per user and movie.
- `user`: ID and share code.

Films are cached in `movie` when first fetched. Posters stay as TMDB image links.

## Films and suggestions

All of this section is **(my call)** apart from scoring by genre, director and cast.

- Candidates come from TMDB's popular list, plus TMDB's recommendations for films the person liked.
- Each right swipe adds 1 to the film's genres, director and cast for that person. Each left swipe subtracts 1.
- A candidate's score is the average of its genre scores, plus its director score, plus the average of its cast scores.
- With fewer than 5 right swipes, show popular films.
- After that, every fifth card is a popular film regardless of score.
- Scores are computed from stored swipes when asked for, not saved separately.
- When unswiped candidates run low, fetch the next page of the popular list.
- Adult titles are excluded.
- If TMDB is unreachable, serve cached films. If there are none, return 503.
- Every endpoint is added to the OpenAPI document and covered by a contract test.

## Screens

- **Swipe:** one film card with poster, title, year and description. Drag or use like and skip buttons.
- **Liked:** the list of liked films, with a button to copy the share link.
- **Matches:** opened from a friend's link; lists films you both liked, and says so when there are none yet.
- Every screen credits TMDB with its logo and the notice "This product uses the TMDB API but is not endorsed or certified by TMDB."

Visual style is left to the builder.

## Public-site basics (my call)

- A per-IP rate limit on the API.
- The share code shows only overlapping likes, never the owner's full list or ID.

## Secrets and accounts

You create the TMDB key, Neon database and Render service, and enter `DATABASE_URL` and `TMDB_API_KEY` yourself. They go in `.env` locally and Render's settings when hosted. A committed `.env.example` lists the names.

## Testing

- Jest and Supertest, as now.
- Tests never call real TMDB or Neon.
- The scoring rules get direct unit tests.

## Build order

1. Fix the two test files that crash, unknown routes returning 500, the type check, and the root workspace paths. Apply the non-breaking `npm audit fix`.
2. Neon, migrations, saved swipes, anonymous ID.
3. Films from TMDB.
4. Suggestions.
5. Web page and hosting.
6. Friend matching.

Each stage should leave the tests passing and gets its own implementation plan.
