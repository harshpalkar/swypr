# Stage 1: Fix the Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A backend where every test runs, errors return the right status, and type check, build and root scripts work.

**Architecture:** No new features or layers. Fix two test files and the error middleware, then the project configuration.

**Tech Stack:** Node, TypeScript, Express 5, Zod 4, Jest, Supertest, npm workspaces.

**Spec:** [docs/superpowers/specs/2026-12-19-swypr-v1-design.md](../specs/2026-12-19-swypr-v1-design.md), build order step 1.

## Global Constraints

- CommonJS only.
- Layers stay routes → controllers → services → repositories.
- Error bodies are `{ "status": "error", "message": string }`.
- Unknown routes return 404. Validation failures return 400.
- Only the non-breaking `npm audit fix`; never `--force`.
- Never stage `sprint_stats.md`, `AI_Productivity_Slide.pptx` or `.claude/`. Add files by path.
- Do not push.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Commands run from `packages/backend` unless a step says otherwise.

## Review Focus

Each is pinned by a test in Task 3.

1. Malformed JSON on swipe: 400, not 500.
2. Swipe with no body or no JSON content type: 400.
3. Unknown URL, or wrong method on a known one: 404.
4. Badly encoded URL such as `/movies/%`: 400.
5. Oversized body: 413.

---

### Task 1: Save current work, then fix the route tests

**Files:**
- Modify: `src/tests/test-utils/mockServices.ts`, `src/tests/routes/movie.routes.spec.ts`

**Interfaces:**
- Produces: `mockMovieController: { getAll: jest.Mock; getById: jest.Mock; swipeMovie: jest.Mock }`

- [ ] **Step 1: Branch and commit the existing step 10–13 work** (from the repo root)

```bash
git switch -c stage-1
git add packages/backend/package.json packages/backend/package-lock.json packages/backend/src "packages/backend/Swypr plan.md" docs/superpowers
git commit -m "feat: openapi docs, contract tests, factories, logging, v1 design" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 2: Confirm the failure**

Run: `npx jest src/tests/routes`
Expected: FAIL, `Cannot access 'movieControllerMock' before initialization`

- [ ] **Step 3: Move the mock into `mockServices.ts`**

Export it as `mockMovieController`. In the spec, import it **above** the `app` import (the order matters) and return it from the `jest.mock` factory. Remove the local `movieControllerMock`.

- [ ] **Step 4: Run all tests**

Run: `npx jest`
Expected: 15 tests pass; only the contract suite still fails.

- [ ] **Step 5: Commit** `test: fix route test mock initialisation`

---

### Task 2: Fix the contract tests

**Files:**
- Modify: `src/tests/contracts/openapi.contract.spec.ts`

- [ ] **Step 1: Rewrite the helper**

The validator takes one operation's `responses`, and a response without content expects `null`, so a 204 must be passed as `undefined`.

```ts
const validate = (path: string, method: string, status: number, body: unknown) =>
  new OpenAPIResponseValidator({
    responses: (openApiDocument.paths as any)[path][method].responses,
  }).validateResponse(status, status === 204 ? undefined : body);

const expectContract = (path: string, method: string, status: number, body: unknown) => {
  expect(validate(path, method, status, body)).toBeUndefined();
};
```

Delete the old top-level `validator`.

- [ ] **Step 2: Add a test proving a mismatch is caught**

```ts
it("rejects a response that breaks the contract", () => {
  expect(validate("/movies/{id}", "get", 200, { data: { id: 1 } })).toBeDefined();
});
```

- [ ] **Step 3: Run all tests**

Run: `npx jest`
Expected: 4 suites, 20 tests, all pass.

- [ ] **Step 4: Commit** `test: fix openapi contract validation`

---

### Task 3: Correct error statuses

**Files:**
- Create: `src/tests/routes/errors.spec.ts`
- Modify: `src/middlewares/notFound.middleware.ts`, `src/middlewares/error.middleware.ts`
- Delete: `src/utils/httpError.ts`

- [ ] **Step 1: Write the failing tests** (real app, no mocks)

```ts
import request from "supertest";
import app from "../../app";

const swipe = () => request(app).post("/movies/1/swipe");

describe("error statuses", () => {
  it.each([
    ["unknown URL", () => request(app).get("/nope"), 404],
    ["wrong method", () => request(app).delete("/movies/1"), 404],
    ["malformed JSON", () => swipe().set("Content-Type", "application/json").send("{bad"), 400],
    ["no body", () => swipe(), 400],
    ["badly encoded URL", () => request(app).get("/movies/%"), 400],
    ["oversized body", () => swipe().send({ direction: "a".repeat(200_000) }), 413],
  ])("%s", async (_name, send, status) => {
    const response = await send();
    expect(response.status).toBe(status);
    expect(response.body.status).toBe("error");
  });
});
```

- [ ] **Step 2: Run them**

Run: `npx jest src/tests/routes/errors.spec.ts`
Expected: FAIL, with 500 for most cases; "no body" already passes.

- [ ] **Step 3: Fix the middleware**

- `notFound.middleware.ts`: pass `new NotFoundError("Route not found")`.
- `error.middleware.ts`: for errors that are neither `ZodError` nor `BaseError`, if `err.status` is from 400 to 499, use it as the status, with `err.message` when `err.expose` is true and `"Bad request"` otherwise. Everything else stays a logged 500.
- Remove the `HttpError` imports and delete `httpError.ts`.

- [ ] **Step 4: Run all tests**

Run: `npx jest`
Expected: 5 suites, 26 tests, all pass.

- [ ] **Step 5: Commit** `fix: return 4xx for unknown routes and bad requests`

---

### Task 4: Type check and build

**Files:**
- Create: `tsconfig.build.json`
- Modify: `package.json`
- Delete: `datasource.ts` (empty; stage 2 puts the data source under `src/db`)

**Interfaces:**
- Produces: scripts `typecheck`, `build`, `start`

- [ ] **Step 1:** Delete `datasource.ts`.
- [ ] **Step 2:** Add `tsconfig.build.json` extending `tsconfig.json`, excluding `src/**/*.spec.ts` and `src/tests`.
- [ ] **Step 3:** Add scripts `"typecheck": "tsc --noEmit -p ."`, `"build": "tsc -p tsconfig.build.json"`, `"start": "node dist/server.js"`.
- [ ] **Step 4: Verify**

Run: `npm run typecheck && npm run build && ls dist`
Expected: no errors; `dist` holds `server.js` and no `tests` folder.

Run: `npm start`, request `http://localhost:4000/health` (use the port in `.env` if set), then stop the process.
Expected: `{"status":"ok"}`

- [ ] **Step 5: Commit** `chore: add typecheck, build and start scripts`

---

### Task 5: Root workspaces and dependency fixes

**Files:**
- Modify: `package.json` (repo root)
- Create: `package-lock.json` (repo root)
- Delete: `packages/backend/package-lock.json` (npm workspaces use one root lockfile)

- [ ] **Step 1:** In the root `package.json`, set `"workspaces": ["packages/*"]` and add `"test": "npm --workspace backend test"`.
- [ ] **Step 2:** Delete the backend lockfile and `packages/backend/node_modules`, then run `npm install` from the root. Versions may move within their allowed ranges, and unused packages in the root `node_modules` are removed.
- [ ] **Step 3:** Run `npm audit fix` from the root. Record what `npm audit` still reports.
- [ ] **Step 4: Verify** (from the root)

Run: `npm test && npm run build:backend && npm --workspace backend run typecheck`
Expected: 26 tests pass; no errors.

- [ ] **Step 5: Commit** (from the root)

```bash
git add package.json package-lock.json packages/backend/package.json packages/backend/package-lock.json
git commit -m "chore: fix workspaces and apply audit fixes" -m "Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>"
```
