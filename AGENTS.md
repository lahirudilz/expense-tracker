# AGENTS.md — Persistent Project Rules & Coding Standards

> Read this file before starting any implementation task. Keep changes focused and token-efficient. Refer to `docs/PROJECT_STATUS.md` and `docs/DECISIONS.md` before asking repeated discovery questions.

## 1. Project Identity & Scope
- **Project:** Expense Tracker (personal, single-user-per-account mobile finance app)
- **Platforms:** Android & iOS (developed on Windows 11, PowerShell 5.1)
- **Out of Scope (v1):** Shared wallets, family/team accounts, org roles, bank account sync, FX/currency conversion, multi-currency per account.
- **Regional Defaults:** Currency `LKR`, Timezone `Asia/Colombo`, Locale `en-LK` (user may change their account's single default currency).

## 2. Mandatory Technology Stack
Do **not** replace any technology below without explaining why and obtaining explicit user agreement:
- **Mobile (`mobile/`):** React Native, Expo managed workflow (SDK 58 / RN 0.88), TypeScript (strict), Expo Router, React Native Paper, TanStack Query, Zustand, Axios, React Hook Form, Zod, Expo SecureStore, Jest / jest-expo + React Native Testing Library.
- **Backend (`backend/`):** Java 25 LTS (installed locally; see ADR-001) with Spring Boot 4.2.x (current stable GA), Maven, Spring Web, Spring Security, Spring Data JPA, Jakarta Bean Validation, JWT (with refresh token rotation), Springdoc OpenAPI / Swagger v3.x, Flyway.
- **Database (`infrastructure/`, `docker-compose.yml`):** PostgreSQL 19 (or pinned LTS/stable image verified in Phase 1), `NUMERIC(19,2)` for money, `UUID` primary keys.
- **Testing:** JUnit 5, Mockito, Spring Boot Test, Testcontainers (where practical), Postman, RNTL, Jest / jest-expo.

## 3. Repository Layout
```text
expense-tracker/
  mobile/           # Expo React Native TypeScript app (feature-based src/)
  backend/          # Spring Boot modular monolith (com.expensetracker.*)
  infrastructure/   # Local scripts, DB init / deployment configs
  docs/             # Living project documentation & ADRs
  docker-compose.yml
  README.md
  AGENTS.md
```

## 4. Non-Negotiable Financial & Data Rules
1. **Money precision:** Always use `BigDecimal` (Java) and `NUMERIC(19,2)` (PostgreSQL). Never use `float` or `double` for authoritative financial calculations.
2. **Positive amounts:** Store all transaction `amount` values strictly `> 0`. Use `type` (`INCOME` | `EXPENSE`) to determine cash-flow sign.
3. **Wording:** Never label net cash flow (`income - expense`) as a "bank balance" or "account balance".
4. **Budgets:** Only `EXPENSE` transactions contribute to expense budget utilization.
5. **Dates:** Use `LocalDate` for transaction dates, budget months (first day of month), and recurring schedule dates. Use `Instant` (UTC) for audit timestamps (`created_at`, `updated_at`, etc.). Render dates in the user's configured timezone.
6. **Backend authority:** All financial aggregations, budget utilization, and analytics calculations happen authoritatively on the backend.
7. **Recurring idempotency:** Monthly schedules on days 29–31 clamp to the last calendar day of shorter months. Occurrence generation must be database-backed and idempotent (unique constraint on `(recurring_rule_id, scheduled_date)`). Handle missed runs and restarts safely.

## 5. Security & Multi-Tenant Isolation Rules
1. **Never trust client `user_id`:** Always derive the authenticated user from Spring Security's security context.
2. **Ownership checks:** Every query, update, and delete on user-owned resources must scope by `authenticatedUserId`.
3. **Passwords & tokens:** Hash passwords with BCrypt (or Argon2). Store only cryptographic hashes (SHA-256) of refresh tokens in PostgreSQL. Rotate refresh tokens on use and detect/revoke reuse.
4. **No secrets in code:** Never commit credentials, JWT signing keys, or `.env` files. Provide `.env.example` templates.
5. **DTO boundary:** Never expose JPA entities directly in REST responses or accept them directly in requests.
6. **Private endpoints:** Protect every `/api/v1/**` route except `/auth/register`, `/auth/login`, `/auth/refresh`, `/actuator/health`, and Swagger docs in non-prod profiles.
7. **Account deletion & export:** Support full user data export and account deletion (cascading/cleaning personal records).

## 6. Architecture & Coding Standards
- **Backend modular monolith packages:** `auth`, `user`, `transaction`, `category`, `budget`, `recurring`, `analytics`, `common`, `security`, `scheduler`.
- Keep clean separation: Controller -> Service -> Repository, with DTOs, Mappers, Entities, Config, Security.
- **REST base path:** `/api/v1`. Consistent error response format (`ProblemDetail` or standardized `ApiError` JSON).
- **Schema changes:** Flyway migrations only (`V{n}__{description}.sql`). Never rely on Hibernate `ddl-auto=update`. Use `validate`.
- **Mobile organization:** Feature-based folders (`src/features/{auth,dashboard,transactions,categories,budgets,analytics,recurring,profile}`) plus `src/api`, `src/components`, `src/theme`, `src/store`, `src/lib`.
- **UI/UX:** Light & dark themes, accessible labels/touch targets, loading/empty/error states, confirmation dialogs for destructive actions. Bottom tabs: Home, Transactions, Budgets, Analytics, Profile + floating Add Transaction button.
- **No unnecessary abstractions:** Prefer straightforward, readable code suited to a maintainable personal application. Avoid duplicating business logic.

## 7. Incremental Collaboration Workflow
1. Work **one phase and one major feature at a time**. Never jump ahead or skip phases.
2. Inspect existing files before editing; never overwrite blindly.
3. Explain major technical decisions and commands before asking the user to run them.
4. Use **PowerShell 5.1-compatible** commands (no `&&`, `||`, or bash-only flags).
5. Run relevant tests, builds, and lint checks after every implementation; fix errors rather than suppressing them.
6. Never claim something works unless verified.
7. At the end of each phase, update `docs/PROJECT_STATUS.md` (and `docs/DECISIONS.md` if any ADR changed).
8. Keep agent execution focused and economical (avoid unnecessary parallel agents or repeated full-repo scans).
