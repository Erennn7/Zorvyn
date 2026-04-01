# Zorvyn Finance Dashboard API

A clean, well-structured backend system for managing users, financial records, role-based access control, and dashboard analytics.

## Tech Stack

| Technology | Purpose |
|---|---|
| **Node.js + Express.js** | HTTP server and routing (JavaScript only) |
| **PostgreSQL** | Relational database — ACID-compliant, great for financial data |
| **Prisma ORM (v5)** | Type-safe database queries, migrations, and schema management |
| **Zod** | Runtime validation for request bodies and query parameters |
| **JWT (jsonwebtoken)** | Stateless authentication via Bearer tokens |
| **bcryptjs** | Password hashing with salt rounds |
| **express-rate-limit** | API rate limiting (100 req/15 min) |
| **helmet** | Security headers |
| **cors** | Cross-Origin Resource Sharing |

## Project Structure

```
zorvyn/
├── prisma/
│   ├── schema.prisma          # Database schema with enums, models, indexes
│   └── seed.js                # Seeds admin user, categories, sample records
├── src/
│   ├── config.js              # Environment variables and constants
│   ├── controllers/           # Business logic and request handlers
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── record.controller.js
│   │   ├── category.controller.js
│   │   └── dashboard.controller.js
│   ├── routes/                # Express routers with middleware chains
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── record.routes.js
│   │   ├── category.routes.js
│   │   └── dashboard.routes.js
│   ├── middlewares/           # Custom Express middlewares
│   │   ├── auth.middleware.js          # JWT verification + active user check
│   │   ├── role.middleware.js          # Role-based authorization
│   │   ├── validate.middleware.js      # Zod schema validation
│   │   └── errorHandler.middleware.js  # Global error handler
│   ├── validators/            # Zod schemas
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   └── record.validator.js
│   ├── utils/
│   │   ├── prisma.js          # Singleton Prisma client
│   │   └── apiError.js        # Custom error class
│   └── app.js                 # Express app configuration
├── server.js                  # Entry point
├── .env.example               # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL (running locally or remote)

### 1. Clone & Install

```bash
cd zorvyn
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL connection string:

```
DATABASE_URL="postgresql://postgres:password@localhost:5432/zorvyn_finance?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRES_IN="7d"
PORT=3000
```

### 3. Create Database

```bash
createdb zorvyn_finance
```

### 4. Run Migrations

```bash
npx prisma migrate dev --name init
```

### 5. Seed Database

```bash
npm run db:seed
```

This creates:
- An **admin user** (`admin@zorvyn.com` / `admin123`)
- **11 default categories** (Salary, Freelance, Investment, Rent, Utilities, Groceries, Transportation, Entertainment, Healthcare, Education, Other)
- **10 sample financial records**

### 6. Start Server

```bash
npm run dev
```

Server runs at `http://localhost:3000`

---

## Database Schema

### Normalization

The schema follows **Third Normal Form (3NF)**:

- **Users** table stores authentication and role data
- **Categories** table is normalized out of records — prevents duplicate strings, enables category management
- **Records** table references both Users and Categories via foreign keys

### Models

#### User
| Field | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| name | String | |
| email | String | Unique |
| password | String | bcrypt-hashed |
| role | Enum | `viewer`, `analyst`, `admin` |
| status | Enum | `active`, `inactive` |
| createdAt | DateTime | Auto-set |
| updatedAt | DateTime | Auto-updated |

#### Category
| Field | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| name | String | Unique |

#### Record
| Field | Type | Notes |
|---|---|---|
| id | UUID | Primary key |
| amount | Decimal(12,2) | Precise financial values |
| type | Enum | `income`, `expense` |
| date | DateTime | Transaction date |
| notes | String? | Optional |
| isDeleted | Boolean | `false` by default (soft delete) |
| deletedAt | DateTime? | Set on soft delete |
| userId | UUID | FK → User |
| categoryId | UUID | FK → Category |
| createdAt | DateTime | Auto-set |
| updatedAt | DateTime | Auto-updated |

### Soft Delete

Records are **never physically deleted**. Instead:
- `DELETE /records/:id` sets `isDeleted = true` and `deletedAt = now()`
- All queries filter `isDeleted = false` by default
- Dashboard aggregations exclude deleted records
- `deletedAt` provides an audit trail

### Why Decimal instead of Float?

Financial calculations require exact precision. `Float` (IEEE 754) introduces rounding errors (e.g., `0.1 + 0.2 ≠ 0.3`). `Decimal(12, 2)` stores exact values up to 12 digits with 2 decimal places.

---

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Authentication

#### POST `/api/v1/auth/register`
Register a new user.

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepass123"
  }'
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "status": "active",
    "createdAt": "2026-04-01T00:00:00.000Z"
  }
}
```

#### POST `/api/v1/auth/login`
Login and receive a JWT.

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@zorvyn.com",
    "password": "admin123"
  }'
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGci...",
    "user": {
      "id": "uuid",
      "name": "Admin",
      "email": "admin@zorvyn.com",
      "role": "admin",
      "status": "active"
    }
  }
}
```

---

### Users (Admin Only)

#### GET `/api/v1/users`
List all users with optional filters.

```bash
curl http://localhost:3000/api/v1/users?role=viewer&page=1&limit=10 \
  -H "Authorization: Bearer <admin_token>"
```

#### PATCH `/api/v1/users/:id`
Update a user's name, role, or status.

```bash
curl -X PATCH http://localhost:3000/api/v1/users/<user_id> \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{ "role": "analyst", "status": "inactive" }'
```

---

### Financial Records

#### POST `/api/v1/records` (Admin Only)
Create a financial record.

```bash
curl -X POST http://localhost:3000/api/v1/records \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "type": "income",
    "categoryId": "<category_uuid>",
    "date": "2026-03-15",
    "notes": "March salary"
  }'
```

#### GET `/api/v1/records` (All Roles)
List records with filtering, search, and pagination.

```bash
# Filter by type and date range
curl "http://localhost:3000/api/v1/records?type=expense&startDate=2026-01-01&endDate=2026-03-31&page=1&limit=10" \
  -H "Authorization: Bearer <token>"

# Search in notes and category
curl "http://localhost:3000/api/v1/records?search=salary" \
  -H "Authorization: Bearer <token>"
```

**Query Parameters:**
| Param | Type | Description |
|---|---|---|
| type | `income` \| `expense` | Filter by record type |
| categoryId | UUID | Filter by category |
| startDate | ISO date | Filter records from this date |
| endDate | ISO date | Filter records up to this date |
| search | string | Search in notes and category name |
| page | number | Page number (default: 1) |
| limit | number | Records per page (default: 10, max: 100) |

#### PATCH `/api/v1/records/:id` (Admin Only)
Update a record.

```bash
curl -X PATCH http://localhost:3000/api/v1/records/<record_id> \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{ "amount": 5500, "notes": "Updated salary" }'
```

#### DELETE `/api/v1/records/:id` (Admin Only)
Soft-delete a record.

```bash
curl -X DELETE http://localhost:3000/api/v1/records/<record_id> \
  -H "Authorization: Bearer <admin_token>"
```

---

### Categories

#### GET `/api/v1/categories` (All Roles)
List all categories with record counts.

```bash
curl http://localhost:3000/api/v1/categories \
  -H "Authorization: Bearer <token>"
```

#### POST `/api/v1/categories` (Admin Only)
Create a new category.

```bash
curl -X POST http://localhost:3000/api/v1/categories \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{ "name": "Insurance" }'
```

---

### Dashboard

#### GET `/api/v1/dashboard/summary` (All Roles)
Aggregated financial summary.

```bash
curl "http://localhost:3000/api/v1/dashboard/summary?startDate=2026-01-01&endDate=2026-12-31" \
  -H "Authorization: Bearer <token>"
```

**Response (200):**
```json
{
  "success": true,
  "message": "Dashboard summary fetched successfully",
  "data": {
    "totalIncome": 13300,
    "totalExpenses": 2925,
    "netBalance": 10375,
    "categoryBreakdown": [
      { "categoryId": "uuid", "category": "Salary", "type": "income", "total": 10000 },
      { "categoryId": "uuid", "category": "Rent", "type": "expense", "total": 2400 }
    ],
    "recentTransactions": [ /* last 5 non-deleted records */ ],
    "monthlyBreakdown": [
      { "month": "2026-03", "income": 2500, "expense": 1275 },
      { "month": "2026-02", "income": 5800, "expense": 500 },
      { "month": "2026-01", "income": 5000, "expense": 1350 }
    ]
  }
}
```

---

## Role-Based Access Control

| Endpoint | viewer | analyst | admin |
|---|:---:|:---:|:---:|
| POST /auth/register | ✅ | ✅ | ✅ |
| POST /auth/login | ✅ | ✅ | ✅ |
| GET /users | ❌ | ❌ | ✅ |
| PATCH /users/:id | ❌ | ❌ | ✅ |
| GET /records | ✅ | ✅ | ✅ |
| POST /records | ❌ | ❌ | ✅ |
| PATCH /records/:id | ❌ | ❌ | ✅ |
| DELETE /records/:id | ❌ | ❌ | ✅ |
| GET /categories | ✅ | ✅ | ✅ |
| POST /categories | ❌ | ❌ | ✅ |
| GET /dashboard/summary | ✅ | ✅ | ✅ |

**Additional rules:**
- Inactive users receive `403 Forbidden` on all protected routes
- Missing/invalid tokens receive `401 Unauthorized`
- Insufficient role receives `403 Forbidden` with role name in message

---

## Error Response Format

All errors follow a consistent envelope:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email address" },
    { "field": "password", "message": "Password must be at least 6 characters" }
  ]
}
```

| Status Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (inactive user or insufficient role) |
| 404 | Not Found |
| 409 | Conflict (duplicate entry) |
| 429 | Too Many Requests (rate limited) |
| 500 | Internal Server Error |

---

## Design Decisions

### Why PostgreSQL?
Financial data requires ACID compliance, strong consistency, and complex aggregation queries. PostgreSQL provides native enum types, `DECIMAL` for precise money handling, and efficient `GROUP BY` operations used in the dashboard summary.

### Why Prisma ORM?
Prisma provides a type-safe query builder that prevents common SQL mistakes. Its migration system tracks schema changes, and the introspection tools aid development. Prisma v5 is the stable, battle-tested choice for JavaScript projects.

### Why Zod?
Zod provides runtime schema validation with automatic type coercion (e.g., converting query string numbers). It gives structured error messages with field-level details, making validation middleware straightforward.

### Why Soft Delete?
Financial records should never be permanently deleted for audit trail compliance. Soft delete preserves data integrity while hiding deleted records from normal queries. The `deletedAt` timestamp provides traceability.

### Why Normalized Category Table?
Storing category as a plain string on records leads to inconsistencies (typos, case differences). A normalized Category table ensures referential integrity, enables category management, and allows efficient filtering.

### Why Decimal(12, 2)?
IEEE 754 floating-point numbers (JavaScript's `Number`) cannot precisely represent all decimal fractions. PostgreSQL's `DECIMAL(12, 2)` stores exact values, critical for financial calculations where rounding errors are unacceptable.

---

## Assumptions

1. A single admin user is seeded initially. Additional admins can be created by upgrading existing users.
2. All dates are handled in UTC.
3. The API is versioned under `/api/v1` to allow future versioning.
4. Rate limiting is applied globally (100 requests per 15-minute window).
5. Password requirements: minimum 6 characters, maximum 128 characters.
6. Record amounts must be positive (no negative values).
7. JWT tokens expire after 7 days by default (configurable via `JWT_EXPIRES_IN`).

---

## Available Scripts

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `node --watch server.js` | Start with auto-reload |
| `npm start` | `node server.js` | Production start |
| `npm run db:migrate` | `npx prisma migrate dev` | Run migrations |
| `npm run db:generate` | `npx prisma generate` | Regenerate Prisma client |
| `npm run db:seed` | `node prisma/seed.js` | Seed database |
| `npm run db:studio` | `npx prisma studio` | Open Prisma Studio GUI |
