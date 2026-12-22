# Project Status

- **Current Phase:** Phase 1 — Complete (awaiting user verification on physical iOS device & approval for Phase 2)
- **Last Updated:** 2026-12-23
- **Overall Progress:** Monorepo foundation, Dockerized PostgreSQL 17, Spring Boot 4.2 health API, and Expo SDK 58 mobile landing screen are scaffolded and verified.

## Confirmed Technical Decisions
- **JDK:** JDK `25.0.1 LTS` locally, targeting Java `21` bytecode (`<java.version>21</java.version>`) for portability.
- **Database:** `postgres:17-alpine` via Docker Compose (`expense-tracker-postgres`, port `5432`).
- **JWT Library:** `io.jsonwebtoken` (`jjwt`) `0.12.6` (resolved cleanly with Spring Boot `4.2.1`; wired in Phase 3).
- **Mobile Testing Target:** Physical **iOS** device via Expo Go / dev build over LAN Wi-Fi (`http://10.171.71.49:8080/api/v1` in local gitignored `mobile/.env`).

## Verified Checks (Phase 1 — 2026-12-23)
- `docker compose up -d`: `expense-tracker-postgres` (`postgres:17-alpine`) **Up & healthy** on `5432`.
- `mvn test`: **3/3 passed** (`HealthControllerTest`: DB UP `200`, DB DOWN `503`, private route protected `403`).
- `mvn package -DskipTests`: **BUILD SUCCESS** (Spring Boot `4.2.1` + Flyway + OpenAPI `3.2.0` + `jjwt 0.12.6`).
- Live Spring Boot smoke test vs. PostgreSQL:
  - `GET http://localhost:8080/api/v1/health` → **HTTP 200** (`status: UP`, `database: UP`).
  - `GET http://10.171.71.49:8080/api/v1/health` → **HTTP 200** over LAN IPv4.
  - `GET http://localhost:8080/actuator/health` → **HTTP 200** (`UP`).
  - `GET http://localhost:8080/v3/api-docs` → **HTTP 200** (798 bytes).
- Mobile (`mobile/`):
  - `npx tsc --noEmit` → **Exit 0** (strict TypeScript 6.0; deprecated `baseUrl` removed in favor of `"./src/*"`).
  - `npx expo install --check` → **Exit 0** (all SDK 58 dependencies up to date).
  - `npx expo export --platform ios` → **Exit 0** (1494 modules bundled cleanly into Hermes bytecode).
- Note: Interactive Expo Go QR scan on the physical iOS device and Windows Firewall rule (if needed) are ready for the user to run locally.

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
- [ ] **Phase 2:** PostgreSQL & Flyway initial migrations.
- [ ] **Phase 3:** Authentication & user management.
- [ ] **Phase 4:** Transaction & category management.
- [ ] **Phase 5:** Dashboard & budget management.
- [ ] **Phase 6:** Financial analytics.
- [ ] **Phase 7:** Recurring transaction engine.
- [ ] **Phase 8:** Mobile UI refinement & integration.
- [ ] **Phase 9:** Security review & automated testing.
- [ ] **Phase 10:** Cloud deployment & production Android/iOS builds.

## Next Step
- **Phase 2:** Create Flyway migrations (`V1__initial_schema.sql`) for `users`, `refresh_tokens`, `categories`, `transactions`, `budgets`, and `recurring_rules` with all constraints, checks, partial unique indexes, and an automated schema verification test against PostgreSQL.
