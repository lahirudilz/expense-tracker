# Architectural Decision Records (DECISIONS.md)

Lightweight log of significant technical decisions. Update whenever a major decision is made or revised.

---

## ADR-001: Modular Monolith Backend on Spring Boot 4.2.x + JDK 25 LTS (Java 21 Bytecode)
- **Date:** 2026-12-23
- **Status:** Accepted (Phase 1)
- **Context:** Personal single-user expense tracker developed by one developer on Windows 11 with JDK `25.0.1 LTS` already installed.
- **Decision:** Build a single modular monolithic Spring Boot `4.2.1` application (Maven, Spring Framework 7, Jakarta EE 11) with package-level domain modules (`auth`, `user`, `transaction`, `category`, `budget`, `recurring`, `analytics`, `common`, `security`, `scheduler`). Build locally on **JDK 25 LTS** with `<java.version>21</java.version>` so output bytecode stays compatible with Java 21 cloud runtimes. Use `springdoc-openapi-starter-webmvc-ui` `3.2.0` and `jjwt` `0.12.6`, and Docker image `postgres:17-alpine`.
- **Consequences:** Low operational complexity, verified Boot 4 starter compatibility (`spring-boot-starter-webmvc`, `spring-boot-starter-flyway`, `spring-boot-starter-webmvc-test`, `spring-boot-starter-security-test`).

## ADR-002: Positive Monetary Amounts + `BigDecimal` / `NUMERIC(19,2)`
- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** Financial apps risk rounding errors with floating-point math and sign-inversion bugs with negative transaction amounts.
- **Decision:** Store all transaction and budget amounts as strictly positive `NUMERIC(19,2)` values (`CHECK (amount > 0)`), manipulate them strictly with `BigDecimal` in Java, and derive direction from `type` (`INCOME` | `EXPENSE`).
- **Consequences:** Zero floating-point drift; clear, unambiguous analytics and budget formulas.

## ADR-003: Per-User Seeded Default Categories + Soft-Archive
- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** Users need default income/expense categories immediately after signup and the ability to customize/remove categories without corrupting historical transactions.
- **Decision:** Copy a starter set of default categories into `categories` scoped to each user's `user_id` upon registration. Deleting a category referenced by historical records sets `is_archived = true` instead of physically deleting it.
- **Consequences:** Simple ownership model (every category has a non-null `user_id`), full customization freedom, intact historical reports.

## ADR-004: Database-Backed Idempotency & `day_of_month` for Recurring Rules
- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** Recurring rules must survive restarts, handle missed executions, avoid duplicates, and clamp month-end dates (e.g., Jan 31 -> Feb 28/29 -> Mar 31).
- **Decision:** Store `day_of_month` (1–31) for `MONTHLY` rules and enforce a partial unique index `UNIQUE (recurring_rule_id, scheduled_date) WHERE recurring_rule_id IS NOT NULL` on `transactions`. Generate occurrences transactionally with a safe catch-up loop on schedule and startup.
- **Consequences:** Safe against duplicate runs, concurrent ticks, and date drift across short months.

## ADR-005: Hashed Refresh Token Rotation with Reuse Detection
- **Date:** 2026-12-23
- **Status:** Accepted (Implemented in Phase 2)
- **Context:** Mobile apps need persistent sessions without storing long-lived bearer secrets in plaintext.
- **Decision:** Issue short-lived JWT access tokens + opaque refresh tokens stored only as SHA-256 hashes in `refresh_tokens` with a `token_family_id`. Rotating revokes the old token; reusing an already-revoked token revokes the entire family inside `@Transactional(noRollbackFor = AppException.class)` so the revocation commits even when throwing `401`. Mobile stores tokens in `expo-secure-store` and coordinates refreshes with a single-flight Axios queue.
- **Consequences:** Strong protection against stolen refresh tokens while keeping mobile UX seamless.

## ADR-006: Expo SDK 58 Managed Workflow (Feature-Based Architecture)
- **Date:** 2026-12-23
- **Status:** Accepted (Phase 1)
- **Context:** Current stable Expo release (Dec 2026) is SDK 58 (React Native `0.88`, React `19.3.0`, TypeScript `6.0.3`). Windows lacks macOS/Xcode for local iOS builds, and primary dev testing uses a physical iOS device.
- **Decision:** Use Expo SDK 58 managed workflow with strict TypeScript (no deprecated `baseUrl`), Expo Router, `react-dom` aligned to `19.3.0`, React Native Paper, TanStack Query, Zustand, Axios, React Hook Form, `@hookform/resolvers`, Zod, and Expo SecureStore. Use Expo Go / dev builds over LAN Wi-Fi during development and EAS cloud builds for production binaries.
- **Consequences:** Cross-platform Android/iOS delivery from Windows verified via Hermes iOS bundle export (`npx expo export --platform ios`).

## ADR-007: Backend-Authoritative Calculations & Net Cash Flow Terminology
- **Date:** 2026-12-23
- **Status:** Accepted
- **Context:** App does not integrate with bank accounts, and client-side math can diverge across screens/timezones.
- **Decision:** Compute all monthly summaries, budget utilization (expenses only), trends, and category distributions on the backend. Never display net cash flow (`income - expenses`) as a bank account balance.
- **Consequences:** Consistent, auditable numbers across dashboard, budgets, and analytics.
