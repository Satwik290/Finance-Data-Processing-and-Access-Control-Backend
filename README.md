# Finance Data Processing and Access Control Backend

## Overview

This application serves as the REST API backend for the Finance Dashboard. It is built using Node.js, Express, and TypeScript, backed by PostgreSQL and Prisma ORM.

### Key Capabilities:
- Robust JWT-based authentication combined with secure HttpOnly cookies.
- Role-Based Access Control (RBAC) ensuring precise permissions around `User`, `Admin`, and `Analyst` profiles.
- Soft-deletion strategies for financial records.
- Comprehensive request validation through Zod.
- Idempotency guarantees for sensitive mutations (POST/PUT).
- Strict, configurable rate-limiting rules.

## Architecture & Design Decisions

### Feature-Based Modules
We designed the architecture to use Feature-Based Modules instead of traditional Layer-Based routing. The `src/modules` directory binds controllers, services, and routes tightly for each feature domain (`auth`, `users`, `records`, `dashboard`). This increases maintainability as the project scales.

### Authentication Strategy
JWTs are provisioned securely via `HttpOnly` cookies. However, as an immediate design tradeoff against pure headless frontends that might fail cross-origin cookie deliveries, the `protect` middleware is configured to fallback to standard `Authorization: Bearer <token>` headers if needed.

### Idempotency
An in-memory cache intercepts outgoing responses for POST/PUT requests using an `idempotency-key` header to ensure repeat requests inside a 24-hour window yield identical responses without repeating business logic or database writes. In a production scenario, this acts as an interface ready for Redis implementation.

### Validation & Error Handling
All API inputs are strongly typed and validated through `zod`. `express` handles asynchronous errors efficiently via the robust `catchAsync` abstraction and intercepts Zod validation errors immediately in a custom error middleware.

## Execution / Setup

1. **Prerequisites**
   - Node.js (v18+)
   - PostgreSQL

2. **Environment**
   Create a `.env` file at the root:
   ```env
   PORT=3000
   DATABASE_URL="postgresql://user:password@localhost:5432/finance_db?schema=public"
   JWT_SECRET="super-secret-key-12345"
   JWT_EXPIRES_IN="7d"
   NODE_ENV="development"
   ```

3. **Install & Run**
   ```bash
   npm install
   npx prisma db push
   npx prisma generate
   npm run dev
   ```
