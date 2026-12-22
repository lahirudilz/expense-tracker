# Project Overview — Expense Tracker

## Purpose
A production-quality, cloud-backed personal **Expense Tracking** application for **Android and iOS** enabling one user per account to manage personal income, expenses, categories, budgets, recurring transactions, and financial analytics.

## Target Platforms & Environment
- **Target Mobile Platforms:** Android & iOS (Expo managed workflow, EAS cloud builds, Expo development builds)
- **Development Host:** Windows 11, PowerShell 5.1, VS Code / Antigravity IDE, Android Studio (SDK/emulator), Docker Desktop, physical Android/iOS devices

## Scope (v1)
### In Scope
- **Authentication & Profile:** Registration, login, logout, JWT access + rotating refresh tokens, password hashing, SecureStore on mobile, profile editing, currency/timezone preference, account deletion, data export.
- **Transactions:** CRUD for `INCOME` and `EXPENSE` entries (strictly positive amounts), description, category, `LocalDate`, search, category/type/date-range filters, pagination.
- **Categories:** Seeded default income/expense categories + user custom categories with name, icon, and color (preserving historical records on edit/delete).
- **Dashboard:** Current month income, expenses, net cash flow (not a bank balance), recent transactions, budget utilization snapshot, monthly spending summary.
- **Budgets:** Monthly overall and category-specific expense budgets, actual spend, remaining amount, utilization %, approaching-limit and over-budget indicators.
- **Financial Analytics:** Monthly income vs. expenses, expense trends, category distribution, net cash flow/savings, month-over-month comparisons, top spending categories, configurable date ranges.
- **Recurring Transactions:** Daily/weekly/monthly rules for income/expense, start/optional end date, next execution date, pause/resume/cancel, month-end clamping, idempotent catch-up generation surviving restarts.

### Out of Scope (v1)
- Shared wallets, family/team accounts, organization roles
- Bank account integration / open banking sync
- Multi-currency per account or foreign exchange conversion

## Regional & Financial Defaults
| Setting | Default | Configurable? |
|---|---|---|
| Currency | `LKR` (Sri Lankan Rupee) | Yes (one per account) |
| Timezone | `Asia/Colombo` | Yes |
| Locale | `en-LK` | Default baseline |
| Monetary Precision | `BigDecimal` / `NUMERIC(19,2)` | Fixed |
| ID Strategy | `UUID` | Fixed |
