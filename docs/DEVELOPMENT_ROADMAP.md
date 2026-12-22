# Development Roadmap & Effort Estimates

Estimates assume focused solo development with AI pair-programming sessions on Windows 11.

| Phase | Scope | Key Deliverables | Rough Effort |
|---|---|---|---|
| **Phase 0** | Workspace inspection & architecture planning | Environment check, risks, versions, ER diagram, API contract, `AGENTS.md`, `docs/*` | ~1 session (Done) |
| **Phase 1** | Dev environment, repo structure & scaffolding | Fix `JAVA_HOME` / `ANDROID_HOME`, init Git, `.gitignore`, `.env.example`, `docker-compose.yml`, Spring Boot skeleton (`mvn test` green), Expo SDK 58 skeleton (`npx tsc --noEmit` green) | 1–2 sessions (~3–5 hrs) |
| **Phase 2** | PostgreSQL config & initial migrations | Running Postgres container, Flyway `V1`–`V2` migrations for all 6 tables + constraints + indexes, `ddl-auto: validate`, integration test verifying schema | 1 session (~2–4 hrs) |
| **Phase 3** | Authentication & user management | Registration + default category seeding, login, BCrypt, JWT + rotating refresh tokens, `/users/me`, Swagger security scheme, mobile auth flow + SecureStore + Axios 401 queue | 2–3 sessions (~6–10 hrs) |
| **Phase 4** | Transaction & category management | Category CRUD/archive, transaction CRUD + filtering + pagination, positive `BigDecimal` validation, mobile Transactions & Categories UI + Add/Edit modal + FAB | 2–3 sessions (~6–10 hrs) |
| **Phase 5** | Dashboard & budget management | Overall + category monthly budgets, utilization/alert computation (expenses only), mobile Home dashboard + Budgets tab | 2 sessions (~5–8 hrs) |
| **Phase 6** | Financial analytics | Backend summary, trends, category distribution, MoM comparisons, mobile Analytics tab with charts & date-range picker | 2 sessions (~5–8 hrs) |
| **Phase 7** | Recurring transaction engine | Rule CRUD, pause/resume/cancel, month-end clamping (`day_of_month`), idempotent scheduler + startup catch-up, mobile recurring management screens | 2–3 sessions (~6–10 hrs) |
| **Phase 8** | Mobile UI refinement & integration | Light/dark theme polish, accessibility labels, empty/error/loading states, confirmation dialogs, responsive Android/iOS tuning | 1–2 sessions (~4–6 hrs) |
| **Phase 9** | Security review & automated testing | Account deletion & data export, OWASP/authz audit, cross-user data isolation tests, Testcontainers suite, RNTL + Jest tests, Postman collection | 2 sessions (~5–8 hrs) |
| **Phase 10** | Cloud deployment & production builds | Managed Postgres + container backend deploy (HTTPS, env secrets), EAS production Android/iOS builds, smoke tests, release docs | 2 sessions (~5–8 hrs) |

**Total Estimated Effort:** ~18–25 focused sessions (~47–77 hours) to a production-quality v1.
