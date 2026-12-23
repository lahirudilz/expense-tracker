# Project Status

- **Current Phase:** Phase 2 (Database & Authentication) — Complete (awaiting user approval for Phase 3)
- **Last Updated:** 2026-12-23
- **Overall Progress:** Flyway `V1` schema (`users`, `refresh_tokens`), JWT + rotating refresh token auth, user profile APIs, Expo SecureStore integration, and mobile Login/Register/Profile screens are implemented and verified.

## Confirmed Technical Decisions
- **JDK:** JDK `25.0.1 LTS` locally, targeting Java `21` bytecode (`<java.version>21</java.version>`) for portability.
- **Database:** `postgres:17-alpine` via Docker Compose (`expense-tracker-postgres`, port `5432`) + Flyway migrations (`ddl-auto: validate`).
- **JWT Library:** `io.jsonwebtoken` (`jjwt`) `0.12.6` (HS256 short-lived access tokens) + SHA-256 hashed opaque refresh tokens with family-based reuse detection (`@Transactional(noRollbackFor = AppException.class)`).
- **Mobile Testing Target:** Physical **iOS** device via Expo Go / dev build over LAN Wi-Fi (`http://10.171.71.49:8080/api/v1` in local gitignored `mobile/.env`).

## Verified Checks (Phase 2 — 2026-12-23)
- `mvn test -B` (`backend/`): **13/13 passed** (`0` failures, `0` errors, `0` skipped):
  - `AuthAndProfileIntegrationTest` (Testcontainers `postgres:17-alpine`, Flyway `V1`, `ddl-auto: validate`): **2/2 passed** — full register, profile read/update, refresh rotation, reuse detection revoking token family, logout, and cross-user isolation + `401` on unauthenticated `/api/v1/users/me`.
  - `AuthServiceTest` (JUnit 5 + Mockito): **4/4 passed** — duplicate email `409`, bad password `401`, refresh rotation, family revocation on reuse.
  - `JwtServiceTest`: **4/4 passed** — HS256 token issue/parse, tampered token rejection, SHA-256 refresh hashing, key length validation.
  - `HealthControllerTest` (`@WebMvcTest`): **3/3 passed** — health `200`/`503` and `401` on unauthenticated `/api/v1/users/me`.
- Mobile (`mobile/`):
  - `npx expo export --platform ios` → **Exit 0** (1507 modules bundled into Hermes bytecode).
  - `npx tsc --noEmit` → **Exit 0** (strict TypeScript; experimental `typedRoutes` removed from `app.json`).

## Workspace & Tooling Snapshot
- **Workspace:** `d:\APPS\expense-tracker` (Git repo initialized; `.env` and `mobile/.env` verified gitignored).
- **Java:** JDK `25.0.1 LTS` at `C:\Program Files\Java\jdk-25`. (`JAVA_HOME` still recommended to set persistently in User env vars; see `README.md`.)
- **Maven:** `3.9.6`.
- **Node.js / npm:** `v22.13.1` / `10.2.5`.
- **Git:** `2.47.1.windows.2`.
- **Docker Compose:** `v2.32.4-desktop.1`.
- **Android Studio / SDK:** Installed (platforms 32–34 only; `ANDROID_HOME` unset), not blocking iOS physical-device testing.

## Phase Checklist
- [x] **Phase 0:** Workspace inspection, risk review, compatible version research, `AGENTS.md` + `docs/*` created.
- [x] **Phase 1:** Environment setup, repo scaffolding (`mobile/`, `backend/`, `infrastructure/`, `docker-compose.yml`, `.env.example`, `README.md`), `GET /api/v1/health`, mobile landing screen & verification.
- [x] **Phase 2:** PostgreSQL & Flyway `V1` (`users`, `refresh_tokens`), JWT + rotating refresh tokens, logout & profile APIs, Expo SecureStore, Login/Register/Profile screens, auth & isolation tests.
- [ ] **Phase 3:** Category & transaction management (`categories`, `transactions` Flyway migrations, default category seeding, CRUD/filtering/pagination, mobile UI).
- [ ] **Phase 4:** Transaction & category management.
- [ ] **Phase 5:** Dashboard & budget management.
- [ ] **Phase 6:** Financial analytics.
- [ ] **Phase 7:** Recurring transaction engine.
- [ ] **Phase 8:** Mobile UI refinement & integration.
- [ ] **Phase 9:** Security review & automated testing.
- [ ] **Phase 10:** Cloud deployment & production Android/iOS builds.

## Next Step
- **Phase 3:** Implement Category & Transaction management (`V2__create_categories_and_transactions.sql`, default income/expense category seeding on registration, CRUD + search/filter/pagination APIs, strict positive `BigDecimal` validation, and mobile Transactions/Categories screens).
