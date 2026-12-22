# System Architecture

## High-Level Architecture
```text
+-----------------------------------+          HTTPS / REST (/api/v1)          +--------------------------------------+
|     Mobile App (Expo / RN)        | ---------------------------------------> |   Spring Boot Modular Monolith       |
|  TypeScript, Expo Router, Paper   | <--------------------------------------- |   Java LTS, Spring Security, JPA     |
|  TanStack Query, Zustand, Axios   |       JSON DTOs + JWT Bearer Auth        |   Flyway, Scheduler, OpenAPI         |
|  RHF + Zod, Expo SecureStore      |                                          +------------------+-------------------+
+-----------------------------------+                                                             |
                                                                                                  | JDBC (PostgreSQL)
                                                                                                  v
                                                                               +--------------------------------------+
                                                                               |         PostgreSQL Database          |
                                                                               |   UUID PKs, NUMERIC(19,2) amounts    |
                                                                               |   Flyway-managed schema & indexes    |
                                                                               +--------------------------------------+
```

## Backend Architecture (`backend/`)
Modular monolith organized by business domain inside `com.expensetracker`:
- `auth` — register, login, refresh token rotation, logout
- `user` — profile read/update, currency/timezone settings, data export, account deletion
- `category` — default + custom categories, icon/color, archive/soft-delete protection
- `transaction` — CRUD, filtering, pagination, ownership enforcement
- `budget` — monthly overall & category budgets, utilization computation
- `recurring` — recurring rule CRUD, status transitions, idempotent occurrence generation
- `analytics` — authoritative backend aggregations (summary, trends, category breakdowns)
- `scheduler` — scheduled trigger invoking `recurring` engine safely (plus startup catch-up)
- `security` — JWT creation/validation, password encoding, `SecurityFilterChain`, current-user accessor
- `common` — standardized error responses, global exception handler, pagination DTOs, auditing base fields, time/clock configuration

Layering within each module:
`Controller -> Service -> Repository` with `Entity`, `Dto` (Java records), and `Mapper`. No JPA entities leave the service/repository boundary.

## Mobile Architecture (`mobile/`)
Feature-based Expo Router app with strict TypeScript:
```text
mobile/
  app/                        # Expo Router file-based routes
    (auth)/                   # Login, Register
    (tabs)/                   # Home, Transactions, Budgets, Analytics, Profile
    transactions/             # Add/Edit/Detail modals/screens
    categories/               # Manage categories
    recurring/                # Manage recurring rules
    _layout.tsx               # Root providers (Paper, QueryClient, Auth gate, Theme)
  src/
    api/                      # Axios instance, interceptors (401 single-flight refresh), typed clients
    components/               # Reusable UI primitives (AmountText, EmptyState, ConfirmDialog, etc.)
    features/                 # Feature modules (hooks, schemas, types, components)
    store/                    # Zustand stores (auth session state, theme preference)
    theme/                    # Light & dark Material 3 themes (React Native Paper)
    lib/                      # Currency/date formatters (en-LK / Asia/Colombo), SecureStore wrapper
```

## Key Technical Choices & Version Compatibility Matrix
*(Checked against official sources on 2026-12-23; exact resolved patch versions pinned during Phase 1.)*

### Backend
| Component | Target Version | Notes |
|---|---|---|
| Java | JDK 25 LTS (installed locally) | Spring Boot 4.2 supports Java 17–27 (first-class 21 & 25). Consider pinning `<java.version>21</java.version>` or 25 (see ADR-001). |
| Spring Boot | `4.2.x` (latest GA `4.2.1`) | Spring Framework 7 / Jakarta EE 11. |
| Springdoc OpenAPI | `3.2.x` (`springdoc-openapi-starter-webmvc-ui`) | v3.x is required for Spring Boot 4.x. |
| Flyway | Managed by Spring Boot 4.2 + `flyway-database-postgresql` | Separate PostgreSQL driver artifact required. |
| PostgreSQL Driver | Managed by Spring Boot 4.2 | Runtime scope. |
| JWT | `jjwt` `0.12.x` **OR** Spring Security OAuth2 / Nimbus JOSE+JWT | **Risk check in Phase 1:** Spring Boot 4 defaults to Jackson 3; verify `jjwt-jackson` compatibility or prefer Nimbus JOSE+JWT. |
| Testcontainers | Spring Boot-managed (`@ServiceConnection`) | Requires Docker Desktop running. |
| PostgreSQL (Docker) | `postgres:19-alpine` (or `postgres:17-alpine`) | Note: PG 18+ mounts volume at `/var/lib/postgresql`, not `/var/lib/postgresql/data`. |

### Mobile
| Component | Target Version | Notes |
|---|---|---|
| Expo SDK | `58` (current stable) | Ships with React Native `0.88`, New Architecture default, strict TS. |
| Expo Router | Bundled / `npx expo install` | File-based navigation; native tabs stable. |
| Expo SecureStore | Bundled / `npx expo install` | Encrypted storage for access/refresh tokens. |
| React Native Paper | `5.15.x` (stable; avoid v6 beta) | Material 3 UI + light/dark theming. |
| TanStack Query | `5.x` (`^5.108`) | Server state & caching. |
| Zustand | `5.x` (`^5.1`) | Lightweight client state (auth status, theme). |
| Axios | `1.x` (`^1.22`) | HTTP client with refresh-token interceptor. |
| React Hook Form | `7.x` (`^7.94`) | Avoid v8 beta. |
| Zod | `4.x` (`^4.6`) | Verify `@hookform/resolvers` Zod v4 support in Phase 1; fallback to Zod `3.x` if incompatible. |
| Testing | `jest-expo` + `@testing-library/react-native` | Installed via `npx expo install` for SDK 58 compatibility. |

## Technical Risks & Mitigations
1. **JDK 25 vs. local Expo/Gradle builds:** Local Android builds with Expo SDK 58 / AGP 9.2 require JDK 17.
   - *Mitigation:* Use JDK 25 (or 21) for backend Maven builds; for mobile, use Expo Go / EAS cloud dev builds initially, or install JDK 17 alongside if running local Gradle builds.
2. **Android SDK version mismatch & missing env vars:** Local machine has Android platforms 32–34 only, no AVD, and `ANDROID_HOME` is unset. Expo SDK 58 defaults to `compileSdk 37` / `targetSdk 36`.
   - *Mitigation:* Configure `ANDROID_HOME` and `PATH` in Phase 1; install SDK 36/37 + an AVD in Android Studio when ready for emulator builds, or test on a physical device / EAS cloud build.
3. **Oracle `javapath` hang inside automated terminals:** `C:\Program Files\Common Files\Oracle\Java\javapath\java.exe` hung during inspection while `C:\Program Files\Java\jdk-25\bin\java.exe` returned immediately.
   - *Mitigation:* Set `JAVA_HOME=C:\Program Files\Java\jdk-25` and place `%JAVA_HOME%\bin` ahead of Oracle's `javapath` on `PATH` in Phase 1.
4. **Spring Boot 4.x major-version ecosystem changes:** Spring Boot 4.2 introduces Spring Framework 7, Jackson 3 defaults, and starter modularization.
   - *Mitigation:* Validate dependency resolution, Flyway starter, Swagger UI, and JWT library in Phase 1 with a real `mvn test` + startup check. Fall back to Spring Boot `3.5.x` + Java 21 only if a required library blocks Boot 4.2 (with user approval).
5. **Zod v4 + `@hookform/resolvers` compatibility:** Verify exact resolver version supports Zod v4 before writing forms.
6. **Concurrent 401 refresh-token race on mobile:** Multiple simultaneous API calls expiring at once can invalidate a rotated refresh token.
   - *Mitigation:* Implement a single-flight refresh queue in Axios interceptor so only one `/auth/refresh` request executes at a time.
7. **Recurring transaction duplicates / missed runs:** Server restarts, concurrent scheduler ticks, or month-end dates (Jan 31 -> Feb 28/29).
   - *Mitigation:* Store `last_processed_date` / `next_execution_date`, clamp monthly day via `YearMonth.lengthOfMonth()`, process inside transactions with a DB unique constraint on `(recurring_rule_id, scheduled_date)`, and catch up missed dates iteratively (bounded safety batch).
8. **PostgreSQL 19 container volume layout:** Starting in PG 18, Docker volume mounts at `/var/lib/postgresql` instead of `/var/lib/postgresql/data`.
   - *Mitigation:* Match volume mount path strictly to the chosen pinned image tag.
9. **Local mobile -> backend networking on Windows:** Android emulator reaches host at `10.0.2.2:8080`, while physical phones require the host LAN IP and Windows Firewall allow rule.
   - *Mitigation:* Drive API base URL solely from `EXPO_PUBLIC_API_URL` (`.env` + `.env.example`), never hardcoded.
10. **Free-plan context/cost discipline:** Avoid spawning parallel agents or re-scanning the codebase. Keep changes strictly scoped per phase and rely on `docs/PROJECT_STATUS.md`.
