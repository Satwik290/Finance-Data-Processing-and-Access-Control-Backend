# 📡 API Documentation

**Version:** 1.0.0  
**Base URL:** `http://localhost:3000/api/v1`  
**Content-Type:** `application/json`  
**Authentication:** JWT Bearer Token

---

## Table of Contents

1. [Authentication](#authentication)
2. [Authorization](#authorization)
3. [API Endpoints](#api-endpoints)
4. [Error Handling](#error-handling)
5. [Response Format](#response-format)
6. [Rate Limiting](#rate-limiting)
7. [Idempotency](#idempotency)
8. [Examples](#examples)

---

## Authentication

### Overview

This API uses JWT (JSON Web Tokens) for authentication. Tokens are generated upon user registration or login and must be included in request headers.

### Token Management

**Token Lifespan:** 24 hours (configurable via `JWT_EXPIRES_IN`)

**Token Storage:**
- Stored in httpOnly cookie (secure, XSS-protected)
- Also returned in response body (for mobile/API clients)

**Token Format:**
```
Header: Authorization: Bearer <token>
Cookie: jwt=<token>
```

### Token Payload

```json
{
  "id": "user-uuid",
  "role": "ANALYST",
  "iat": 1712282400,
  "exp": 1712368800
}
```

---

## Authorization

### Role-Based Access Control (RBAC)

Three roles with hierarchical permissions:

#### VIEWER
- Read-only access to own data
- Can view personal dashboard
- Cannot create/modify/delete records
- Cannot manage users

#### ANALYST
- Can view all financial records
- Can create new records
- Can update own records
- Can delete records
- Can view dashboard
- Cannot manage users

#### ADMIN
- Full system access
- Can view/create/update/delete all records
- Can list all users
- Can update user roles and status
- Can deactivate users

### Permission Matrix

| Endpoint | VIEWER | ANALYST | ADMIN |
|----------|--------|---------|-------|
| `POST /auth/register` | ✅ | ✅ | ✅ |
| `POST /auth/login` | ✅ | ✅ | ✅ |
| `GET /auth/me` | ✅ | ✅ | ✅ |
| `POST /auth/logout` | ✅ | ✅ | ✅ |
| `GET /records` | ✅ Own | ✅ All | ✅ All |
| `POST /records` | ❌ | ✅ | ✅ |
| `PATCH /records/:id` | ❌ | ✅ | ✅ |
| `DELETE /records/:id` | ❌ | ✅ | ✅ |
| `GET /dashboard` | ✅ | ✅ | ✅ |
| `PATCH /users/update-me` | ✅ | ✅ | ✅ |
| `GET /users` | ❌ | ❌ | ✅ |
| `PATCH /users/:id/role-status` | ❌ | ❌ | ✅ |

---

## API Endpoints

### 🔐 Authentication Endpoints

#### Register User

Create a new user account. New users are assigned the **VIEWER** role by default.

```
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "password": "SecurePassword123!"
}
```

**Validation Rules:**
- `email`: Valid email format, unique in database
- `first_name`: Minimum 2 characters
- `last_name`: Minimum 2 characters
- `password`: Minimum 8 characters

**Success Response:** `201 Created`
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "VIEWER",
      "status": "ACTIVE"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid email format, password too short, etc.
- `409 Conflict` - Email already registered

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "password": "SecurePass123!"
  }'
```

---

#### Login User

Authenticate with email and password to receive a JWT token.

```
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "ANALYST"
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid email or password
- `403 Forbidden` - Account is inactive

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

---

#### Get Current User

Retrieve authenticated user's profile information.

```
GET /auth/me
Authorization: Bearer <token>
```

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "ANALYST",
      "status": "ACTIVE"
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `401 Unauthorized` - User account deleted
- `401 Unauthorized` - User account deactivated

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer <token>"
```

---

#### Logout

Clear JWT session and invalidate token.

```
POST /auth/logout
Authorization: Bearer <token>
```

**Success Response:** `200 OK`
```json
{
  "status": "success"
}
```

**Notes:**
- Clears httpOnly cookie
- Token remains valid until expiration (immediate revocation not supported)
- Consider token blacklist in production

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/v1/auth/logout \
  -H "Authorization: Bearer <token>"
```

---

### 📊 Financial Records Endpoints

#### Create Record

Create a new financial transaction record.

```
POST /records
Authorization: Bearer <token>
Idempotency-Key: <optional-unique-key>
```

**Request Body:**
```json
{
  "amount": 5000,
  "type": "INCOME",
  "category": "Salary",
  "transaction_date": "2024-04-01",
  "notes": "Monthly salary payment"
}
```

**Field Descriptions:**
- `amount` (number, required): Transaction amount. Must be positive.
- `type` (enum, required): `INCOME` or `EXPENSE`
- `category` (string, required): Classification. Minimum 1 character.
- `transaction_date` (string, required): ISO 8601 or YYYY-MM-DD format
- `notes` (string, optional): Additional description

**Success Response:** `201 Created`
```json
{
  "status": "success",
  "data": {
    "record": {
      "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "amount": 5000,
      "type": "INCOME",
      "category": "Salary",
      "transaction_date": "2024-04-01T00:00:00Z",
      "notes": "Monthly salary payment",
      "created_at": "2024-04-01T12:30:00Z",
      "updated_at": "2024-04-01T12:30:00Z",
      "deleted_at": null
    }
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid data format or validation failure
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions

**Idempotency:**
- Include `Idempotency-Key` header for safe retries
- Same key returns cached response (same status and body)
- Key should be unique per request

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/v1/records \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: req_1712282400_abc123def456" \
  -d '{
    "amount": 5000,
    "type": "INCOME",
    "category": "Salary",
    "transaction_date": "2024-04-01",
    "notes": "Monthly salary"
  }'
```

---

#### Get Records

Retrieve paginated list of financial records.

```
GET /records?page=1&limit=10&search=<optional-search>
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number, default: 1): Page number for pagination
- `limit` (number, default: 10): Records per page (max: 100)
- `search` (string, optional): Search in category or notes

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "records": [
      {
        "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
        "user_id": "550e8400-e29b-41d4-a716-446655440000",
        "amount": 5000,
        "type": "INCOME",
        "category": "Salary",
        "transaction_date": "2024-04-01T00:00:00Z",
        "notes": "Monthly salary",
        "created_at": "2024-04-01T12:30:00Z",
        "updated_at": "2024-04-01T12:30:00Z",
        "deleted_at": null,
        "user": {
          "id": "550e8400-e29b-41d4-a716-446655440000",
          "first_name": "John",
          "last_name": "Doe",
          "email": "john@example.com"
        }
      }
    ],
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

**Filtering Rules:**
- **VIEWER role**: Only sees own records
- **ANALYST role**: Sees all records
- **ADMIN role**: Sees all records
- Soft-deleted records (deleted_at ≠ null) are excluded

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token

**cURL Example:**
```bash
# Get page 1 with 10 records
curl -X GET "http://localhost:3000/api/v1/records?page=1&limit=10" \
  -H "Authorization: Bearer <token>"

# Search for salary records
curl -X GET "http://localhost:3000/api/v1/records?search=Salary" \
  -H "Authorization: Bearer <token>"
```

---

#### Update Record

Update an existing financial record.

```
PATCH /records/:id
Authorization: Bearer <token>
Idempotency-Key: <optional-unique-key>
```

**Path Parameters:**
- `id` (UUID): Record identifier

**Request Body (Partial Update):**
```json
{
  "amount": 5500,
  "notes": "Updated salary"
}
```

**Allowed Fields:**
- `amount` (number): Must be positive
- `type` (enum): INCOME or EXPENSE
- `category` (string): Minimum 1 character
- `transaction_date` (string): ISO 8601 or YYYY-MM-DD
- `notes` (string): Optional

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "record": {
      "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "amount": 5500,
      "type": "INCOME",
      "category": "Salary",
      "transaction_date": "2024-04-01T00:00:00Z",
      "notes": "Updated salary",
      "created_at": "2024-04-01T12:30:00Z",
      "updated_at": "2024-04-01T13:45:00Z",
      "deleted_at": null
    }
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid data
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Record doesn't exist or already deleted

**Access Rules:**
- **VIEWER**: Cannot update records
- **ANALYST**: Can update own records
- **ADMIN**: Can update any record

**cURL Example:**
```bash
curl -X PATCH http://localhost:3000/api/v1/records/f47ac10b-58cc-4372-a567-0e02b2c3d479 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5500,
    "notes": "Updated salary"
  }'
```

---

#### Delete Record

Soft-delete a financial record (not physically removed).

```
DELETE /records/:id
Authorization: Bearer <token>
```

**Path Parameters:**
- `id` (UUID): Record identifier

**Success Response:** `204 No Content`

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Record doesn't exist or already deleted

**Soft Delete Details:**
- Sets `deleted_at` timestamp
- Record still exists in database
- Excluded from GET requests
- Can be restored by clearing `deleted_at` (not via API)

**cURL Example:**
```bash
curl -X DELETE http://localhost:3000/api/v1/records/f47ac10b-58cc-4372-a567-0e02b2c3d479 \
  -H "Authorization: Bearer <token>"
```

---

### 👤 Users Endpoints

#### Update Own Profile

Update current user's profile information.

```
PATCH /users/update-me
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "first_name": "Jane",
  "last_name": "Smith"
}
```

**Allowed Fields:**
- `first_name` (string, optional): Minimum 2 characters
- `last_name` (string, optional): Minimum 2 characters

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "jane@example.com",
      "first_name": "Jane",
      "last_name": "Smith",
      "role": "ANALYST",
      "status": "ACTIVE"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid data
- `401 Unauthorized` - Missing or invalid token

**cURL Example:**
```bash
curl -X PATCH http://localhost:3000/api/v1/users/update-me \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Jane",
    "last_name": "Smith"
  }'
```

---

#### Get All Users

Retrieve list of all users (admin only).

```
GET /users
Authorization: Bearer <token>
```

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "results": 5,
  "data": {
    "users": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "role": "ANALYST",
        "status": "ACTIVE",
        "created_at": "2024-04-01T10:00:00Z"
      },
      {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "email": "admin@example.com",
        "first_name": "Admin",
        "last_name": "User",
        "role": "ADMIN",
        "status": "ACTIVE",
        "created_at": "2024-04-01T09:00:00Z"
      }
    ]
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Non-admin user cannot access

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer <admin-token>"
```

---

#### Update User Role/Status

Update user's role and/or status (admin only).

```
PATCH /users/:id/role-status
Authorization: Bearer <token>
```

**Path Parameters:**
- `id` (UUID): User identifier

**Request Body:**
```json
{
  "role": "ADMIN",
  "status": "INACTIVE"
}
```

**Allowed Values:**
- `role`: `VIEWER`, `ANALYST`, `ADMIN`
- `status`: `ACTIVE`, `INACTIVE`

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "role": "ADMIN",
      "status": "INACTIVE"
    }
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid role or status value
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Non-admin user
- `404 Not Found` - User doesn't exist

**Notes:**
- Inactive users cannot login
- Changing role takes effect on next login
- Admin can manage any user including themselves

**cURL Example:**
```bash
curl -X PATCH http://localhost:3000/api/v1/users/550e8400-e29b-41d4-a716-446655440000/role-status \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "ANALYST",
    "status": "ACTIVE"
  }'
```

---

### 📈 Dashboard Endpoints

#### Get Dashboard Stats

Retrieve dashboard summary statistics.

```
GET /dashboard
Authorization: Bearer <token>
```

**Success Response:** `200 OK`
```json
{
  "status": "success",
  "data": {
    "stats": {
      "totalIncome": 15500,
      "totalExpense": 2350,
      "netBalance": 13150
    }
  }
}
```

**Calculations:**
- `totalIncome`: Sum of all INCOME records
- `totalExpense`: Sum of all EXPENSE records
- `netBalance`: totalIncome - totalExpense

**Data Filtering:**
- **VIEWER**: Sees own data only
- **ANALYST**: Sees all records aggregated
- **ADMIN**: Sees all records aggregated

**Error Responses:**
- `401 Unauthorized` - Missing or invalid token

**cURL Example:**
```bash
curl -X GET http://localhost:3000/api/v1/dashboard \
  -H "Authorization: Bearer <token>"
```

---

## Error Handling

### HTTP Status Codes

| Code | Name | Description |
|------|------|-------------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 204 | No Content | Successful deletion (no response body) |
| 400 | Bad Request | Invalid request data or validation error |
| 401 | Unauthorized | Missing/invalid authentication token |
| 403 | Forbidden | Authenticated but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource conflict (e.g., duplicate email) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Error Response Format

**Standard Error Response:**
```json
{
  "status": "error",
  "message": "You do not have permission to perform this action"
}
```

**Validation Error Response:**
```json
{
  "status": "fail",
  "message": "Validation Error",
  "errors": "amount: Expected a positive number, category: String must contain at least 1 character(s)"
}
```

### Common Error Scenarios

#### 401 - Missing Token
```json
{
  "status": "error",
  "message": "You are not logged in! Please log in to get access."
}
```

#### 401 - Invalid Token
```json
{
  "status": "fail",
  "message": "Invalid token. Please log in again!"
}
```

#### 401 - Expired Token
```json
{
  "status": "fail",
  "message": "Your token has expired! Please log in again."
}
```

#### 403 - Insufficient Permissions
```json
{
  "status": "error",
  "message": "You do not have permission to perform this action"
}
```

#### 404 - Not Found
```json
{
  "status": "fail",
  "message": "Record not found"
}
```

#### 409 - Duplicate Email
```json
{
  "status": "fail",
  "message": "Duplicate field value entered"
}
```

#### 429 - Rate Limited
```json
{
  "status": "fail",
  "message": "Too many requests from this IP, please try again in 15 minutes."
}
```

---

## Response Format

### Success Response Structure
```json
{
  "status": "success",
  "data": {
    "user": { /* resource data */ }
  }
}
```

### Paginated Response Structure
```json
{
  "status": "success",
  "data": {
    "records": [ /* array of resources */ ],
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

### Empty Response (204)
No body returned.

---

## Rate Limiting

### Global Rate Limit

- **Limit**: 100 requests per 15 minutes per IP
- **Header**: `RateLimit-*` headers included in all responses

### Auth Rate Limit

- **Limit**: 10 authentication attempts per hour per IP
- **Applies to**: `/auth/register`, `/auth/login`

### Rate Limit Headers

```
RateLimit-Limit: 100
RateLimit-Remaining: 87
RateLimit-Reset: 1712365200
```

### Rate Limit Response (429)
```json
{
  "status": "fail",
  "message": "Too many requests from this IP, please try again in 15 minutes."
}
```

---

## Idempotency

### Purpose

Ensures that the same request can be safely retried without creating duplicate resources.

### Implementation

Include `Idempotency-Key` header in POST/PATCH requests:

```
POST /records
Idempotency-Key: req_1712282400_abc123def456
```

### Behavior

- **First Request**: Creates resource, caches response
- **Subsequent Requests** (same key): Returns cached response
- **Cache Duration**: 24 hours
- **Cache Scope**: Per IP address

### Use Cases

1. Network failures and retries
2. Client application crashes
3. Duplicate form submissions
4. Mobile app connectivity issues

### Implementation Example

```bash
# First request
curl -X POST http://localhost:3000/api/v1/records \
  -H "Authorization: Bearer <token>" \
  -H "Idempotency-Key: unique-key-123" \
  -d '{"amount": 1000, ...}'
# Returns: 201 Created

# Retry with same key
curl -X POST http://localhost:3000/api/v1/records \
  -H "Authorization: Bearer <token>" \
  -H "Idempotency-Key: unique-key-123" \
  -d '{"amount": 1000, ...}'
# Returns: 201 Created (cached response)
```

---

## Examples

### Complete Authentication Flow

**1. Register**
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "password": "SecurePass123!"
  }'
```

Response:
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "role": "VIEWER"
    }
  }
}
```

**2. Save Token**
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**3. Use Token in Requests**
```bash
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

### Financial Record Workflow

**1. Create Record**
```bash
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
```

Response:
```json
{
  "status": "success",
  "data": {
    "record": {
      "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "amount": 5000,
      "type": "INCOME",
      ...
    }
  }
}
```

**2. List Records**
```bash
curl -X GET "http://localhost:3000/api/v1/records?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

**3. Search Records**
```bash
curl -X GET "http://localhost:3000/api/v1/records?search=Salary" \
  -H "Authorization: Bearer $TOKEN"
```

**4. Update Record**
```bash
RECORD_ID="f47ac10b-58cc-4372-a567-0e02b2c3d479"

curl -X PATCH http://localhost:3000/api/v1/records/$RECORD_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 5500,
    "notes": "Updated salary"
  }'
```

**5. Delete Record**
```bash
curl -X DELETE http://localhost:3000/api/v1/records/$RECORD_ID \
  -H "Authorization: Bearer $TOKEN"
```

---

### Dashboard & Aggregation

```bash
# Get summary stats
curl -X GET http://localhost:3000/api/v1/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "status": "success",
  "data": {
    "stats": {
      "totalIncome": 15500,
      "totalExpense": 2350,
      "netBalance": 13150
    }
  }
}
```

---

### Admin User Management

**Get All Users**
```bash
curl -X GET http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Update User Role**
```bash
USER_ID="550e8400-e29b-41d4-a716-446655440000"

curl -X PATCH http://localhost:3000/api/v1/users/$USER_ID/role-status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "ANALYST",
    "status": "ACTIVE"
  }'
```

---

## API Best Practices

### Request Headers
```
Authorization: Bearer <token>
Content-Type: application/json
Idempotency-Key: <unique-key> (optional but recommended)
```

### Response Handling
Always check `status` field:
- `"success"` - Request successful
- `"fail"` - User error (validation, not found, etc.)
- `"error"` - Server error or permission error

### Pagination
- Always use pagination for list endpoints
- Default limit is 10 records
- Maximum limit is 100 records

### Error Handling
1. Check HTTP status code
2. Parse error response
3. Display `message` to user
4. Log full response for debugging

### Token Management
- Store token securely (httpOnly cookie preferred)
- Include in all protected requests
- Refresh token before expiration
- Clear token on logout

---

## API Versioning

Current API version: **v1**

URL structure: `/api/v1/<resource>`

Future versions may be available at `/api/v2/`, etc.

---

## Support & Troubleshooting

### Common Issues

**401 Unauthorized**
- Verify token is included in Authorization header
- Check token hasn't expired (24 hour TTL)
- Re-login to get fresh token

**403 Forbidden**
- Verify user role has permission for action
- Check RBAC matrix above
- Contact admin if access needed

**400 Bad Request**
- Check request body matches schema
- Verify field types and formats
- Review error message for specific issues

**404 Not Found**
- Verify resource ID is correct
- Check resource hasn't been deleted
- Confirm user has permission to view

**429 Too Many Requests**
- Wait 15 minutes for rate limit to reset
- Implement exponential backoff in client
- Use idempotency for safe retries

---

**Last Updated:** April 4, 2026  
**Status:** Complete and Production-Ready
