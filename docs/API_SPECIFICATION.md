# API Specification — v1 (Initial Contract)

- **Base URL:** `/api/v1`
- **Format:** `application/json` (UTF-8)
- **Authentication:** `Authorization: Bearer <accessToken>` on all endpoints except `/auth/register`, `/auth/login`, `/auth/refresh`.
- **Money representation:** Decimal strings or exact JSON numbers scaled to 2 decimal places (recommended: serialized from `BigDecimal` consistently, e.g., `"12500.50"` or exact decimal — finalized in Phase 3/4 DTO conventions).
- **Dates:** ISO-8601 `YYYY-MM-DD` for `LocalDate`; ISO-8601 UTC `YYYY-MM-DDTHH:mm:ssZ` for timestamps.
- **Interactive Docs:** Swagger UI at `/swagger-ui/index.html` (OpenAPI JSON at `/v3/api-docs`).

## Standard Error Response Format
```json
{
  "timestamp": "2026-12-23T06:00:00Z",
  "status": 400,
  "error": "VALIDATION_ERROR",
  "message": "Request validation failed",
  "path": "/api/v1/transactions",
  "fieldErrors": [
    { "field": "amount", "message": "must be greater than 0" }
  ]
}
```
Common HTTP statuses: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`.

## Standard Pagination Envelope
```json
{
  "content": [],
  "page": 0,
  "size": 20,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true
}
```

## Endpoints

### 1. Authentication (`/auth`)
| Method | Path | Auth | Description | Status |
|---|---|---|---|---|
| `POST` | `/auth/register` | Public | Register user, seed default categories, return tokens + user | `201` / `409` |
| `POST` | `/auth/login` | Public | Authenticate email/password, return access + refresh tokens | `200` / `401` |
| `POST` | `/auth/refresh` | Public (refresh token body) | Rotate refresh token & issue new token pair; revoke family on reuse | `200` / `401` |
| `POST` | `/auth/logout` | Bearer / refresh token body | Revoke current refresh token | `204` |

### 2. User Profile & Data (`/users`)
| Method | Path | Description | Status |
|---|---|---|---|
| `GET` | `/users/me` | Get authenticated user profile (currency, timezone, locale) | `200` |
| `PUT` | `/users/me` | Update full name, currency code, timezone | `200` |
| `GET` | `/users/me/export` | Export personal data (JSON/CSV) — Phase 9 | `200` |
| `DELETE` | `/users/me` | Delete account and cascade user data (re-auth/confirmation) — Phase 9 | `204` |

### 3. Categories (`/categories`)
| Method | Path | Query / Body | Description | Status |
|---|---|---|---|---|
| `GET` | `/categories` | `type?`, `includeArchived?` | List user's categories | `200` |
| `POST` | `/categories` | `{ name, type, icon, color }` | Create custom category | `201` / `409` |
| `PUT` | `/categories/{id}` | `{ name, icon, color }` | Update category metadata (preserves historical txns) | `200` / `404` |
| `DELETE` | `/categories/{id}` | — | Archive if referenced by txns/budgets/rules, else delete | `204` / `404` |

### 4. Transactions (`/transactions`)
| Method | Path | Query / Body | Description | Status |
|---|---|---|---|---|
| `GET` | `/transactions` | `type?`, `categoryId?`, `from?`, `to?`, `q?`, `page?`, `size?`, `sort?` | Paginated, filtered history | `200` |
| `POST` | `/transactions` | `{ type, categoryId, amount, description, notes?, transactionDate }` | Add transaction (`amount > 0`) | `201` |
| `GET` | `/transactions/{id}` | — | Get single owned transaction | `200` / `404` |
| `PUT` | `/transactions/{id}` | Same as POST | Edit transaction | `200` / `404` |
| `DELETE` | `/transactions/{id}` | — | Delete transaction | `204` / `404` |

### 5. Budgets (`/budgets`)
| Method | Path | Query / Body | Description | Status |
|---|---|---|---|---|
| `GET` | `/budgets` | `month=YYYY-MM` (defaults to current month in user TZ) | List overall + category budgets with computed `spent`, `remaining`, `utilizationPercent`, `status` (`OK` \| `APPROACHING` \| `OVER`) | `200` |
| `POST` | `/budgets` | `{ categoryId?, month, amount, alertThresholdPercent? }` | Create monthly budget (`categoryId=null` for overall) | `201` / `409` |
| `PUT` | `/budgets/{id}` | `{ amount, alertThresholdPercent? }` | Update budget limit/threshold | `200` / `404` |
| `DELETE` | `/budgets/{id}` | — | Delete budget | `204` / `404` |

*(Only `EXPENSE` transactions count toward `spent` and `utilizationPercent`.)*

### 6. Recurring Rules (`/recurring`)
| Method | Path | Query / Body | Description | Status |
|---|---|---|---|---|
| `GET` | `/recurring` | `status?`, `type?` | List recurring rules | `200` |
| `POST` | `/recurring` | `{ type, categoryId, amount, description, frequency, startDate, endDate? }` | Create rule & compute initial `nextExecutionDate` | `201` |
| `PUT` | `/recurring/{id}` | `{ categoryId, amount, description, frequency, endDate? }` | Update future schedule (keeps past txns intact) | `200` / `404` |
| `PATCH` | `/recurring/{id}/status` | `{ status: ACTIVE \| PAUSED \| CANCELLED }` | Pause, resume, or cancel rule | `200` / `409` |
| `DELETE` | `/recurring/{id}` | — | Delete rule (existing transactions kept via `SET NULL`) | `204` / `404` |

### 7. Analytics (`/analytics`)
| Method | Path | Query Params | Description | Status |
|---|---|---|---|---|
| `GET` | `/analytics/summary` | `from?`, `to?` or `month?` | Total income, total expenses, net cash flow (not bank balance), savings rate, budget overview, MoM comparison | `200` |
| `GET` | `/analytics/trends` | `from`, `to`, `granularity=MONTHLY` | Monthly income vs. expenses, expense trend, net cash flow series | `200` |
| `GET` | `/analytics/categories` | `from`, `to`, `type=EXPENSE` | Category-wise totals, share %, ranked most expensive categories | `200` |

## Dashboard Composition
The Home dashboard consumes `GET /analytics/summary` (current month), `GET /budgets?month=YYYY-MM`, and `GET /transactions?size=5&sort=transactionDate,desc` — avoiding duplicate business logic or a redundant endpoint until profiling shows a need.
