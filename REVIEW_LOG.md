# Review log

## Pass 1 — backend initial review

- Commands: `npm install`; `node --check` on all 19 backend JavaScript files; `npm run test:api`.
- Issues found: the first API test setup attempted to update a Mongoose model from a parent process without connecting it to the in-memory database; a partial book update assigned undefined required fields. Frontend dependency versions also had a Vite/plugin peer conflict.
- Fixes: connected the API test process to the in-memory MongoDB; changed book updates to include only supplied fields; pinned a compatible React/Vite plugin version.
- Result: not clean; fixes applied.

## Pass 2 — backend verification

- Commands: fresh `node --check` on all backend files; `npm run test:api` with local HTTP access.
- Issues found: none in the backend checks.
- Fixes: none.
- Result: clean.

## Pass 3 — full-stack verification

- Commands: fresh `npm install` in backend and frontend; backend syntax check; `npm run build` in frontend; API test.
- Issues found: backend API test passes all implemented checks. Frontend build is blocked on this Windows environment by Application Control blocking Rollup's native `.node` binary (`ERR_DLOPEN_FAILED`), despite dependencies installing successfully. This is an environment policy limitation, not a source error.
- Fixes: corrected the Vite/plugin dependency conflict before the build attempt.
- Result: not clean due to documented environment limitation.

## Pass 4 — final source review

- Commands: manual read-through of backend routes/controllers/models/middleware, frontend routes/pages/API calls, README, and Postman collection; fresh backend syntax check.
- Issues found: none in source review. The frontend build limitation remains documented above.
- Fixes: none.
- Result: clean for source review; the requested two consecutive fully clean passes could not be honestly claimed because the host policy prevents the frontend build.

## Pass 5 — final verification after frontend route completion

- Commands: fresh backend syntax check; final `npm run test:api`; final `npm run build` retry with unrestricted local execution.
- Issues found: backend checks remained clean. The frontend build still fails before compiling because Windows Application Control blocks Rollup's native binary.
- Fixes: none required in application source; the limitation is external to the project.
- Result: backend clean; full-stack pass not clean due the same documented host limitation. No false claim of two consecutive fully clean full-stack passes is made.

## Pass 6 — Windows Rollup compatibility fix

- Commands: refreshed frontend dependencies with the Rollup WebAssembly override; `npm ls rollup @rollup/wasm-node`; `npm run build`; `npm run dev -- --host 127.0.0.1`.
- Issues found: Windows Application Control blocked Rollup's native `.node` module.
- Fixes: configured Vite's Rollup dependency to resolve to `@rollup/wasm-node`, refreshed the frontend lockfile, and verified the dev server at `http://127.0.0.1:5173/`.
- Result: clean. Frontend build and dev startup now pass.
## PATCH/OpenAPI change review passes

### Pass 1
- Commands: backend syntax check, `npm install`, API test on port 5000.
- Result: not clean because port 5000 was already occupied by an older backend process; the test connected to that process.

### Pass 2
- Commands: backend syntax check, `npm install`, API test on isolated port 5001.
- Result: clean. PATCH success, authorization, validation, OpenAPI JSON, and admin deletion all passed.

### Pass 3
- Commands: fresh backend syntax check, `npm install`, API test on isolated port 5001.
- Result: clean.

### Pass 4
- Commands: fresh backend syntax check, `npm install`, API test on isolated port 5001.
- Result: clean.

The live `http://localhost:5000/api-docs.json` check could not be performed because the existing port-5000 process/socket was inaccessible. A fresh test server on port 5001 served and validated the same route successfully.

## Deployment-readiness review

### Pass 1
- Commands: backend `npm ci`, `node --check` for all backend files, backend API tests including CORS, frontend `npm ci`, `npm run build`, and Rollup lockfile inspection.
- Result: clean. CORS allow/block, health without MongoDB, API tests, frontend build, and cross-platform lockfile checks passed.

### Pass 2
- Commands: fresh backend `npm ci`, syntax checks, full API/CORS tests; fresh frontend `npm ci`, build, and lockfile inspection.
- Result: clean.

### Pass 3
- Commands: fresh backend `npm ci`, syntax checks, full API/CORS tests; fresh frontend `npm ci`, build, and lockfile inspection.
- Result: clean.

Linux note: WSL is not installed, so `npm ci && npm run build` was not actually run on Linux. The lockfile contains the platform-independent `@rollup/wasm-node` package and no Windows/Linux/macOS Rollup native package entries.

Secret scan: `backend/.env` exists locally and is ignored; it contains only the pre-existing local development JWT secret and local MongoDB URI. No Atlas URI, real JWT secret, API key, or GitHub token was found. `.env.example` files contain placeholders.

## Master task completion pass

- Added request issue/due/return timestamps, atomic pending-to-final transitions, return/cancel endpoints, copy-safe issue/return behavior, request search/status/limit filtering, admin stats and student summaries.
- Added ISBN uniqueness, book search across ISBN/title/author, availability/sort filters and category listing; tightened registration email/password validation and copy constraints.
- Expanded OpenAPI documentation for the new endpoints.
- Rebuilt frontend around role-specific student/admin routes, dashboard, catalogue and CRUD controls, filters, request/return management, students, and responsive styling. Added shared token interceptor and 401 logout handling.
- Expanded idempotent seed with two demo students, 15 varied books, and example request states.
- API verification: `npm run test:api` passed all expanded assertions, including CORS, auth/roles, ISBN uniqueness, filtering, approval/double-approval, return/double-return, cancellation, request rejection, stats/students, copy constraints, and cascading deletion.
- Frontend verification: `npm run build` passed (101 modules transformed). Backend JavaScript syntax checks passed.
- Browser walkthrough was not run in this pass; UI route and flows were checked by implementation review plus production build. Live third-party deployment intentionally remains the owner's manual step per task instructions.

## No-database demo deployment mode

- Added `DEMO_MODE=true`: backend boots without MongoDB, loads sample admin/students/books/request data in memory, and supports registration, book management, requests, approvals/returns, statistics and student listing.
- Demo data is shared among visitors to the running service and is temporary; Render restarts/sleep can clear changes. MongoDB mode remains the default when the flag is false.
- Verification: `npm run test:demo` passed all smoke checks against the running local demo server. MongoDB API suite remains available separately. No live Render or Vercel deployment has been made.
