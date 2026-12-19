# SWYPR — NEXT TECHNICAL EXECUTION PLAN

## PROJECT CONTEXT

Backend stack:

- Node.js
- TypeScript
- Express
- CommonJS modules ONLY
- No ESM

Architecture:
routes → controllers → services → repositories

Rules:

- Controllers: Zod validation only, no business logic
- Services: business logic + throw domain errors
- Repositories: in-memory, NEVER throw
- Global error middleware maps domain errors → HTTP

Testing:

- Jest + ts-jest
- Supertest used
- Service tests COMPLETE
- Controller tests COMPLETE
- Route tests COMPLETE

Constraints:

- DO NOT introduce database until specified
- DO NOT retest service logic
- DO NOT break architecture layers

---

# CURRENT STATE

The backend is:

- Fully layered and modular
- Fully tested at service + controller + route levels
- Stable and deterministic

Next goal:
→ Move from "internally correct" to "externally reliable + integratable"

---

# PHASE 1 — API CONTRACT (CURRENT PHASE)

## STEP 10 — OPENAPI DOCUMENTATION

### Objective

Generate OpenAPI spec directly from Zod schemas without duplication.

### Tasks

- Install:
  - zod-to-openapi
  - swagger-ui-express
- Create:
  - src/docs/openapi.ts (registry + generator)
- Register:
  - All Zod schemas
  - All routes
- Expose:
  - GET /docs (Swagger UI)
- Ensure:
  - No controller/service changes
  - Docs match actual API behavior

### Acceptance Criteria

- Swagger UI loads
- All endpoints visible
- Schemas match Zod
- No tests break

---

## STEP 11 — CONTRACT TESTING

### Objective

Ensure API responses conform to OpenAPI spec.

### Tasks

- Add contract test layer
- Validate:
  - Response shape
  - Status codes
- Compare:
  - Express response vs OpenAPI spec

### Rules

- Do NOT test business logic
- Do NOT duplicate controller tests
- Only verify contract compliance

### Acceptance Criteria

- Contract mismatches fail tests
- Breaking changes detected early

---

## STEP 12 — TEST DATA FACTORIES

### Objective

Centralize test data creation.

### Tasks

- Create:
  - tests/factories/
- Implement:
  - movie.factory.ts
- Replace:
  - Inline payloads in tests

### Benefits

- Consistent test data
- Easier schema updates
- Cleaner tests

---

## STEP 13 — ENV + LOGGING

### Objective

Make backend production-aware.

### Tasks

#### Env Validation

- Use Zod to validate:
  - PORT
  - NODE_ENV
- Fail fast on invalid env

#### Logging

- Introduce logger (pino recommended)
- Log:
  - Requests
  - Errors
- Replace console.log

### Acceptance Criteria

- App fails on bad env
- Logs are structured and readable

---

# PHASE 2 — DATABASE INTEGRATION

## STEP 14 — DATABASE SETUP

### Objective

Introduce persistent storage.

### Tasks

- Choose:
  - PostgreSQL
- ORM:
  - Prisma OR Drizzle (pick one)
- Setup:
  - DB connection
  - Config files

---

## STEP 15 — REPOSITORY REPLACEMENT

### Objective

Replace in-memory repositories.

### Tasks

- Implement DB-backed repositories
- Keep interface SAME
- Do NOT modify services

### Rules

- No logic in repositories
- No error throwing

---

## STEP 16 — MIGRATIONS + SEEDING

### Tasks

- Create migration system
- Add seed script
- Ensure local dev setup works

---

# PHASE 3 — AUTHENTICATION

## STEP 17 — USER DOMAIN

### Tasks

- Create:
  - User entity
  - User schema
- Add:
  - User service
  - User repository

---

## STEP 18 — AUTH SYSTEM

### Tasks

- Implement:
  - JWT auth
- Add:
  - login
  - signup
- Hash passwords (bcrypt)

---

## STEP 19 — PROTECTED ROUTES

### Tasks

- Middleware:
  - authenticate user
- Apply:
  - to protected endpoints

---

# PHASE 4 — FRONTEND

## STEP 20 — FRONTEND SETUP

### Stack

- React or Next.js

### Tasks

- Setup project
- API client layer

---

## STEP 21 — API INTEGRATION

### Tasks

- Connect frontend to backend
- Handle:
  - loading states
  - error states

---

## STEP 22 — CORE UI FEATURES

### Tasks

- Implement:
  - main user flows
- Ensure:
  - usability

---

# PHASE 5 — PRODUCTION

## STEP 23 — DEPLOY BACKEND

### Options

- Railway / Render / AWS

### Tasks

- Setup environment variables
- Deploy API

---

## STEP 24 — DEPLOY FRONTEND

### Tasks

- Deploy UI
- Connect to live backend

---

## STEP 25 — CI/CD

### Tasks

- Run tests on push
- Prevent broken deploys

---

## STEP 26 — MONITORING

### Tasks

- Add logging service
- Track errors

---

# FINAL STATE

Swypr is considered "running" when:

- API is stable and documented
- Data persists
- Users can authenticate
- Frontend interacts correctly
- App is deployed and accessible
- Errors are observable
- Changes can be deployed safely

---

# EXECUTION RULES (CRITICAL)

- NEVER break architecture layers
- NEVER duplicate validation logic
- NEVER mix concerns
- ALWAYS write testable code
- ALWAYS prefer clarity over cleverness

---

# INSTRUCTION TO CODEX

When executing any step:

1. Do NOT refactor unrelated files
2. Do NOT introduce new patterns
3. Follow existing folder structure
4. Keep changes minimal and focused
5. Ask for clarification if ambiguity exists
