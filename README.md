# 💰 Finance Dashboard Backend

A production-ready backend for a finance dashboard system with user role management, financial record tracking, and comprehensive access control.

## 📋 Project Overview

This backend provides a complete API for managing financial records with role-based access control. Users can create, view, update, and delete financial transactions (income/expense) with automatic aggregation for dashboard summaries.

**Key Capabilities:**
- Multi-tier role-based access (VIEWER, ANALYST, ADMIN)
- Financial record management with full CRUD operations
- Dashboard analytics with real-time summaries
- JWT-based authentication with secure httpOnly cookies
- Comprehensive validation and error handling
- Rate limiting and idempotency support

---

## 🏗️ Architecture & Design

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Express Server                          │
├─────────────────────────────────────────────────────────────┤
│                   Request Flow                              │
│  Request → Middleware Stack → Routes → Controllers →        │
│  Services → Database → Response                             │
├─────────────────────────────────────────────────────────────┤
│              Middleware Layer                               │
│  • CORS & Security (Helmet)                                │
│  • Rate Limiting (100/15min global)                        │
│  • Request Validation (Zod)                                │
│  • JWT Authentication & RBAC                               │
│  • Error Handling                                          │
├─────────────────────────────────────────────────────────────┤
│           Application Layer (Modular)                       │
│  • Auth Module (register, login, token management)         │
│  • Records Module (CRUD operations)                        │
│  • Users Module (profile, admin management)                │
│  • Dashboard Module (analytics & summaries)                │
├─────────────────────────────────────────────────────────────┤
│           Data Layer                                       │
│  • PostgreSQL Database                                    │
│  • Prisma ORM with connection pooling                     │
│  • Soft delete support                                    │
│  • Automatic timestamps (created_at, updated_at)          │
└─────────────────────────────────────────────────────────────┘
```

### Design Patterns Used

1. **MVC Architecture** - Clear separation between controllers, services, and models
2. **Middleware Pattern** - Composable request/response processing
3. **Service Layer** - Business logic abstraction
4. **Error Handling** - Custom AppError class with global error middleware
5. **Dependency Injection** - Services injected via module imports
6. **Validation Layer** - Zod schemas for runtime validation

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Runtime** | Node.js 18+ | JavaScript runtime |
| **Framework** | Express.js | Web server & routing |
| **Database** | PostgreSQL | Relational database |
| **ORM** | Prisma | Type-safe database access |
| **Language** | TypeScript | Type safety & developer experience |
| **Validation** | Zod | Runtime schema validation |
| **Auth** | JWT (jsonwebtoken) | Token-based authentication |
| **Security** | bcryptjs, helmet, cors | Password hashing & security headers |
| **Rate Limiting** | express-rate-limit | Request throttling |
| **Password Hashing** | bcryptjs | Secure password storage |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 12+ ([Download](https://www.postgresql.org/download/))
- **npm** or **yarn** (comes with Node.js)

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd <repo-name>
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/finance_db

# JWT
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=1d
```

4. **Create database and run migrations**
```bash
npx prisma migrate dev --name init
```

5. **Start the development server**
```bash
npm run dev
```

Server runs on `http://localhost:3000`

---

## 🔐 Authentication & Authorization

### JWT Token Flow

```
1. User registers/logs in
   ↓
2. Server validates credentials
   ↓
3. Server creates JWT token (signed with JWT_SECRET)
   ↓
4. Token stored in httpOnly cookie (secure, no JS access)
   ↓
5. Token also returned in response body (backup)
   ↓
6. Client includes token in Authorization header: Bearer <token>
   ↓
7. Server validates token on protected routes
```

### Role-Based Access Control (RBAC)

The system supports three roles with hierarchical permissions:

| Action | VIEWER | ANALYST | ADMIN |
|--------|--------|---------|-------|
| **View own records** | ✅ | ✅ | ✅ |
| **View all records** | ❌ | ✅ | ✅ |
| **Create record** | ❌ | ✅ | ✅ |
| **Update own record** | ❌ | ✅ | ✅ |
| **Update any record** | ❌ | ❌ | ✅ |
| **Delete record** | ❌ | ✅ | ✅ |
| **View dashboard** | ✅ | ✅ | ✅ |
| **View all users** | ❌ | ❌ | ✅ |
| **Manage users** | ❌ | ❌ | ✅ |
| **Change user roles** | ❌ | ❌ | ✅ |

#### Role Descriptions

- **VIEWER**: Read-only access to their own data. Can view personal dashboard.
- **ANALYST**: Can view all financial records and create new ones. Can update records. No user management.
- **ADMIN**: Full system access including user management and record modification.

### Token Example

```json
// Decoded JWT payload
{
  "id": "user-uuid-here",
  "role": "ANALYST",
  "iat": 1712282400,
  "exp": 1712368800
}
```

---

## 📡 API Endpoints

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication Endpoints
```
POST   /auth/register          Create new user account
POST   /auth/login             Get JWT token
GET    /auth/me                Get current user (protected)
POST   /auth/logout            Clear JWT session
```

### Financial Records Endpoints
```
POST   /records                Create new record (protected)
GET    /records                List records with pagination (protected)
PATCH  /records/:id            Update record (protected)
DELETE /records/:id            Soft delete record (protected)
```

**Query Parameters for GET /records:**
- `page` - Page number (default: 1)
- `limit` - Records per page (default: 10)
- `search` - Search by category or notes

### Users Endpoints
```
PATCH  /users/update-me        Update own profile (protected)
GET    /users                  List all users (admin only)
PATCH  /users/:id/role-status  Update user role/status (admin only)
```

### Dashboard Endpoints
```
GET    /dashboard              Get summary statistics (protected)
```

---

## 📊 Database Schema

### Users Table

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| email | String | UNIQUE, NOT NULL | User email address |
| password_hash | String | NOT NULL | Bcrypt hashed password |
| first_name | String | NOT NULL | User's first name |
| last_name | String | NOT NULL | User's last name |
| role | ENUM | NOT NULL, DEFAULT 'VIEWER' | VIEWER, ANALYST, or ADMIN |
| status | ENUM | NOT NULL, DEFAULT 'ACTIVE' | ACTIVE or INACTIVE |
| created_at | DateTime | NOT NULL | Account creation timestamp |
| updated_at | DateTime | NOT NULL | Last update timestamp |

**Indexes:**
- `email` (UNIQUE) - Fast email lookups for login

### FinancialRecords Table

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | Unique identifier |
| user_id | UUID | FK → Users, NOT NULL | Record owner |
| amount | Decimal(19,2) | NOT NULL | Transaction amount in cents (stored as BigInt) |
| type | ENUM | NOT NULL | INCOME or EXPENSE |
| category | String | NOT NULL | Category/classification |
| transaction_date | DateTime | NOT NULL | When transaction occurred |
| notes | String | NULLABLE | Optional description |
| created_at | DateTime | NOT NULL | Record creation timestamp |
| updated_at | DateTime | NOT NULL | Last update timestamp |
| deleted_at | DateTime | NULLABLE | Soft delete timestamp |

**Indexes:**
- `(user_id)` - Fast record lookups by user
- `(deleted_at)` - Fast filtering of active records
- `(transaction_date)` - Fast date range queries

**Relationships:**
- `user_id` → `Users(id)` - Many records per user, cascade on delete

---

## 🔍 Key Features

### 1. Input Validation

Uses **Zod** for compile-time and runtime validation:

```typescript
// Example: Creating a financial record
{
  amount: 5000,              // Must be positive number
  type: "INCOME",            // Must be INCOME or EXPENSE
  category: "Salary",        // Min 1 character
  transaction_date: "2024-04-01",  // ISO 8601 or YYYY-MM-DD
  notes: "Monthly salary"    // Optional
}
```

**Validation Errors (400 Bad Request):**
```json
{
  "status": "fail",
  "message": "Validation Error",
  "errors": "amount: Expected a positive number, type: Invalid enum value"
}
```

### 2. Error Handling

Comprehensive error handling with proper HTTP status codes:

| Status | Error Type | Example |
|--------|-----------|---------|
| 400 | Bad Request | Invalid input, validation failure |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Record doesn't exist |
| 409 | Conflict | Duplicate email |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Unexpected error |

**Error Response Format:**
```json
{
  "status": "error",
  "message": "You do not have permission to perform this action"
}
```

### 3. Rate Limiting

Prevents abuse and DDoS attacks:

- **Global Limiter**: 100 requests per 15 minutes per IP
- **Auth Limiter**: 10 auth attempts per hour per IP

Rate limit headers included in all responses:
```
RateLimit-Limit: 100
RateLimit-Remaining: 87
RateLimit-Reset: 1712365200
```

### 4. Idempotency

Ensures repeated requests with the same `Idempotency-Key` header return the same result:

```bash
curl -X POST http://localhost:3000/api/v1/records \
  -H "Idempotency-Key: unique-request-id" \
  -d '{"amount": 1000, ...}'

# Same request repeated returns cached response
```

**Use Cases:**
- Network failures and retries
- Client application crashes
- Duplicate form submissions

### 5. Pagination

Efficient data retrieval for large datasets:

```bash
# Get page 2 with 20 records per page
GET /records?page=2&limit=20
```

**Response:**
```json
{
  "records": [...],
  "total": 150,           // Total records
  "page": 2,              // Current page
  "limit": 20,            // Records per page
  "totalPages": 8         // Total pages
}
```

### 6. Soft Deletion

Records are marked as deleted, not physically removed:

```typescript
// When DELETE /records/:id is called:
{
  deleted_at: "2024-04-01T12:30:00Z"  // Timestamp set
}

// GET /records automatically excludes soft-deleted records
```

**Benefits:**
- Data recovery possible
- Audit trail maintained
- Referential integrity preserved

---

## 🛠️ Project Structure

```
src/
├── app.ts                          # Express app configuration
├── server.ts                       # Server entry point
│
├── config/
│   └── index.ts                   # Environment variables & validation
│
├── constants/
│   └── index.ts                   # HTTP status codes, role constants
│
├── middlewares/
│   ├── authMiddleware.ts          # JWT verification & RBAC enforcement
│   ├── errorHandler.ts            # Global error handling
│   ├── rateLimiter.ts             # Request rate limiting
│   ├── idempotency.ts             # Idempotency support
│   └── validate.ts                # Request validation wrapper
│
├── modules/                       # Feature modules (modular organization)
│   ├── auth/
│   │   ├── auth.controller.ts     # Request handlers
│   │   ├── auth.routes.ts         # Route definitions
│   │   └── auth.service.ts        # Business logic
│   │
│   ├── records/
│   │   ├── record.controller.ts   # CRUD handlers
│   │   ├── record.routes.ts       # Record routes
│   │   └── record.service.ts      # Record logic
│   │
│   ├── users/
│   │   ├── user.controller.ts     # User handlers
│   │   ├── user.routes.ts         # User routes
│   │   └── user.service.ts        # User logic
│   │
│   └── dashboard/
│       ├── dashboard.controller.ts # Analytics handlers
│       ├── dashboard.routes.ts     # Dashboard routes
│       └── dashboard.service.ts    # Analytics logic
│
├── utils/
│   ├── AppError.ts                # Custom error class
│   ├── catchAsync.ts              # Async error wrapper
│   ├── jwt.ts                     # JWT signing & verification
│   └── prisma.ts                  # Prisma client setup
│
├── validators/                    # Input validation schemas
│   ├── auth.validator.ts          # Register/login schemas
│   ├── record.validator.ts        # Record CRUD schemas
│   └── user.validator.ts          # User update schemas
│
└── prisma/
    └── schema.prisma              # Database schema definition
```

### Separation of Concerns

- **Controllers**: Handle HTTP requests/responses
- **Services**: Contain business logic & database queries
- **Routes**: Define API endpoints & apply middleware
- **Validators**: Define input validation schemas
- **Middlewares**: Cross-cutting concerns (auth, errors, validation)

---

## 🎯 Design Decisions & Assumptions

### 1. Role Model - Simple 3-Tier System

**Decision:** VIEWER, ANALYST, ADMIN

**Rationale:**
- Covers 90% of use cases
- Simple to understand and implement
- Hierarchical permissions reduce complexity

**Tradeoff:**
- Less flexible than fine-grained permissions
- If needed, could add permission table later

**Alternative Considered:**
- Fine-grained permission system (overkill for current needs)

---

### 2. Data Storage - PostgreSQL + Prisma

**Decision:** PostgreSQL with Prisma ORM

**Rationale:**
- Type-safe database access (full TypeScript support)
- Automatic migrations
- Connection pooling for performance
- ACID compliance for data integrity

**Tradeoff:**
- Requires PostgreSQL setup (more than SQLite)
- More complex than raw SQL

**Alternatives Considered:**
- SQLite: Simpler but not production-ready for concurrent users
- MongoDB: Unstructured data not suitable for financial records

---

### 3. Authentication - JWT with HttpOnly Cookies

**Decision:** JWT tokens in httpOnly cookies + Bearer tokens

**Rationale:**
- **HttpOnly Cookies**: Secure against XSS attacks (browser automatically includes)
- **Bearer Tokens**: Backend flexibility and mobile support
- **Stateless**: No server-side session storage needed
- **Scalable**: Works across distributed servers

**Tradeoff:**
- Token revocation not immediate (can use blacklist if needed)
- CSRF protection required (handled by framework defaults)

**Alternatives Considered:**
- Session-based: Requires server memory, harder to scale
- OAuth2: Overkill for internal systems

---

### 4. Soft Deletion - Mark Deleted, Don't Remove

**Decision:** `deleted_at` timestamp instead of physical deletion

**Rationale:**
- **Data Recovery**: Accidentally deleted records can be restored
- **Audit Trail**: See when/who deleted records
- **Referential Integrity**: Foreign keys remain valid
- **Analytics**: Historical data preserved

**Tradeoff:**
- Requires filtering `deleted_at IS NULL` in queries
- Database takes more space

**Alternative:**
- Hard delete: Irreversible, can't recover data

---

### 5. Idempotency - In-Memory Cache with 24h Expiry

**Decision:** In-memory cache for idempotent requests

**Rationale:**
- Simple implementation for development
- Prevents duplicate record creation
- Improves user experience during network issues

**Tradeoff:**
- Resets on server restart
- Single-server only (not distributed)

**Production Alternative:**
- Use Redis for distributed caching

---

### 6. Rate Limiting - In-Memory with express-rate-limit

**Decision:** In-memory store for rate limiting

**Rationale:**
- Zero external dependencies
- Simple configuration
- Good for single-server deployments

**Tradeoff:**
- Resets on restart
- Not shared across multiple servers

**Production Alternative:**
- Redis-backed rate limiting for distributed systems

---

### 7. Validation - Zod for Runtime Validation

**Decision:** Zod for schema validation

**Rationale:**
- TypeScript-native (infer types from schemas)
- Excellent error messages
- Composable and reusable schemas
- Great developer experience

**Alternatives Considered:**
- Joi: Good but not TypeScript-first
- Yup: Older, less feature-rich
- class-validator: More verbose

---

### 8. Password Hashing - bcryptjs

**Decision:** bcryptjs with 12 salt rounds

**Rationale:**
- Industry standard for password hashing
- Slow-by-design (prevents brute force)
- 12 rounds ≈ 1s per hash (good security/UX balance)

**Why bcryptjs instead of bcrypt:**
- Pure JavaScript (no native compilation issues)
- Works in all environments

---

## 🔧 Development Commands

```bash
# Install dependencies
npm install

# Start development server (with hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Format code
npm run format

# Run tests (when available)
npm test

# Database operations
npx prisma migrate dev --name <migration-name>  # Create migration
npx prisma studio                                # Open Prisma Studio UI
npx prisma generate                             # Generate Prisma client
```

---

## 📋 Testing the API

### Using Postman Collection

1. Download `postman_collection.json`
2. Open Postman → Import
3. Set environment variable:
   - `base_url` = `http://localhost:3000`
4. Start testing endpoints

**Collection Includes:**
- All endpoints with examples
- Pre-configured auth tokens
- Error test cases
- Pre-request scripts for setup

### Using cURL

```bash
# 1. Register user
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@test.com",
    "first_name":"John",
    "last_name":"Doe",
    "password":"SecurePass123!"
  }'

# 2. Login and save token
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@test.com","password":"SecurePass123!"}' \
  | jq -r '.token')

# 3. Create financial record
curl -X POST http://localhost:3000/api/v1/records \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5000,
    "type": "INCOME",
    "category": "Salary",
    "transaction_date": "2024-04-01",
    "notes": "Monthly salary"
  }'

# 4. Get all records
curl -X GET "http://localhost:3000/api/v1/records?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"

# 5. Get dashboard stats
curl -X GET http://localhost:3000/api/v1/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

### Expected Test Flow

1. ✅ Register → Get VIEWER role
2. ✅ Login → Get JWT token
3. ✅ Create record → Returns 201 with record ID
4. ✅ Get records → Returns paginated list
5. ✅ Search records → Filters by category
6. ✅ Update record → Returns updated data
7. ✅ Get dashboard → Returns income/expense summary
8. ✅ Delete record → Returns 204 No Content

---

## 🚨 Troubleshooting

### Connection Issues

| Issue | Solution |
|-------|----------|
| `Error: connect ECONNREFUSED` | PostgreSQL not running. Start it: `brew services start postgresql` |
| `P1000: Authentication failed` | Check DATABASE_URL and PostgreSQL credentials |
| `EADDRINUSE: address already in use :::3000` | Port 3000 in use. Change PORT in .env or kill process: `lsof -i :3000` |

### Database Issues

| Issue | Solution |
|-------|----------|
| `PrismaClientInitializationError` | Run `npx prisma migrate dev` to sync schema |
| `Column not found` | Missing database migration. Run `npx prisma migrate dev` |
| `Foreign key constraint failed` | Trying to reference non-existent user ID |

### Authentication Issues

| Issue | Solution |
|-------|----------|
| `401 Unauthorized` | Token missing/expired. Re-login to get new token |
| `403 Forbidden` | User role lacks permission. Check user role and endpoint requirements |
| `Invalid token` | Token malformed or signed with different secret |

### Rate Limiting

| Issue | Solution |
|-------|----------|
| `429 Too Many Requests` | Wait 15 minutes or restart server (clears cache) |

---

## 📈 Performance Considerations

### Database Indexes

Indexes created on:
- `users.email` - Fast user lookups
- `financial_records.user_id` - Fast record filtering
- `financial_records.deleted_at` - Fast active record filtering
- `financial_records.transaction_date` - Fast date range queries

### Query Optimization

- Pagination prevents loading entire dataset
- Select specific fields instead of `SELECT *`
- Soft delete filters applied at query level
- Connection pooling reduces overhead

### Caching Strategy

- Idempotency cache: 24-hour TTL
- No HTTP caching headers (data frequently changes)
- Production: Consider Redis for session/rate limit storage

---

## 🔒 Security Best Practices Implemented

1. **Password Security**
   - Bcrypt hashing with 12 salt rounds
   - No plaintext passwords in logs

2. **Authentication**
   - JWT tokens with expiration
   - HttpOnly cookies prevent XSS
   - Token validation on every protected route

3. **Authorization**
   - RBAC enforced at middleware level
   - Service-level checks for record ownership
   - User status validation

4. **Data Protection**
   - SQL injection prevented (Prisma parameterized queries)
   - Input validation with Zod
   - Rate limiting prevents brute force

5. **API Security**
   - CORS configured
   - Helmet headers for security
   - Error messages don't leak sensitive info

6. **Environment**
   - Secrets in .env (not in code)
   - Different tokens for different envs

---

## 📈 Future Enhancements

### Short Term (1-2 weeks)
- [ ] Dashboard analytics endpoints (category breakdown, trends)
- [ ] Integration tests with Supertest
- [ ] OpenAPI/Swagger documentation
- [ ] Request/response logging

### Medium Term (1-2 months)
- [ ] Bulk operations (import CSV)
- [ ] Advanced filtering (date ranges, amount ranges)
- [ ] Export functionality (CSV, PDF)
- [ ] Email notifications
- [ ] Two-factor authentication

### Long Term (3+ months)
- [ ] Mobile app support
- [ ] Multi-currency support
- [ ] Budget forecasting
- [ ] AI-powered categorization
- [ ] Third-party integrations (bank feeds)
- [ ] Audit logging system

---

## 📝 Requirements Fulfillment Summary

### Core Requirements ✅

| # | Requirement | Status | Details |
|---|-------------|--------|---------|
| 1 | User & Role Management | ✅ | CRUD + 3 roles + status enforcement |
| 2 | Financial Records CRUD | ✅ | Full CRUD + pagination + search |
| 3 | Dashboard APIs | ✅ | Summary statistics endpoint |
| 4 | Access Control | ✅ | RBAC at middleware + service level |
| 5 | Validation & Errors | ✅ | Zod + custom errors + proper codes |
| 6 | Data Persistence | ✅ | PostgreSQL + Prisma + soft delete |

### Optional Features ✅

| Feature | Status | Notes |
|---------|--------|-------|
| JWT Authentication | ✅ | HttpOnly cookies + bearer tokens |
| Pagination | ✅ | page/limit query parameters |
| Search Support | ✅ | Category & notes search |
| Soft Deletion | ✅ | Logical deletion with timestamps |
| Rate Limiting | ✅ | Global + auth-specific limits |
| Idempotency | ✅ | POST/PATCH request idempotency |
| Error Handling | ✅ | Comprehensive error middleware |
| API Documentation | ✅ | Postman collection provided |

---

## 📞 Support & Questions

For issues or questions:

1. **Check logs** - Review console output for error messages
2. **Check environment** - Ensure .env file is configured correctly
3. **Verify database** - Use `psql` to check PostgreSQL connection
4. **Review code** - Check relevant service files for business logic

---

## 📄 License

This project is provided as-is for educational and evaluation purposes.

---

## 👤 Author

Backend developer internship submission - April 2026

---

**Last Updated:** April 4, 2026  
**Status:** Production-ready architecture with comprehensive documentation