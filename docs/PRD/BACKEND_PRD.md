# Backend PRD — Loan Management System

## Stack

Node.js, Express, TypeScript, MongoDB (Mongoose), JWT, bcrypt, Zod, Multer

## Architecture

```
Route → Controller → Service → Repository → Model
```

Shared utilities: BRE engine, interest calculator, RBAC permissions, standardized API responses.

## Collections

| Collection | Purpose |
|------------|---------|
| `users` | Auth accounts (staff + borrowers); role, userType, isActive |
| `borrowerprofiles` | Personal details, BRE result, salary slip URL |
| `loans` | Loan applications; amount, tenure, interest, status, timestamps |
| `payments` | Payment records; unique UTR per payment |

## API Response Format

**Success:**
```json
{ "success": true, "message": "...", "data": {} }
```

**Error:**
```json
{ "success": false, "message": "..." }
```

| Code | Usage |
|------|-------|
| 200 | OK |
| 201 | Created |
| 400 | Validation error |
| 401 | Missing/invalid token |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict (e.g. duplicate UTR) |
| 500 | Internal server error |

## Authentication

- JWT bearer token in `Authorization` header
- `authenticate` middleware validates token
- `requirePermission()` middleware enforces RBAC

## REST API

### Auth (public)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Register borrower |
| POST | `/auth/login` | Login (all roles) |

### Borrower (authenticated)

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| POST | `/borrower/profile` | `borrower:profile:write` | Create/update profile + BRE |
| GET | `/borrower/profile` | `borrower:profile:read` | Get profile |
| POST | `/borrower/upload` | `borrower:upload` | Upload salary slip (multipart) |

### Loans

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| POST | `/loans` | `loan:create` | Apply for loan |
| GET | `/loans` | `loan:read` | List loans (role-filtered) |
| GET | `/loans/:id` | `loan:read` | Get loan by ID |
| PATCH | `/loans/:id/approve` | `loan:approve` | Sanction approve |
| PATCH | `/loans/:id/reject` | `loan:reject` | Sanction reject |
| PATCH | `/loans/:id/disburse` | `loan:disburse` | Mark disbursed |

### Payments

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| POST | `/payments` | `payment:create` | Record payment |
| GET | `/payments/:loanId` | `payment:read` | List payments for loan |

### Dashboard

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/dashboard/admin` | `dashboard:admin` | Admin metrics + borrower funnel |
| GET | `/dashboard/operations` | `dashboard:operations` | Role-specific operations data |

### Admin Users

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/admin/users` | `user:read` | List staff users |
| POST | `/admin/users` | `user:create` | Create executive |
| PATCH | `/admin/users/:id` | `user:update` | Update executive |

### System

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Service health check |
| GET | `/api/docs` | Swagger UI |

Interactive API documentation: `https://loan-management-system-7njr.onrender.com/api/docs`

## File Uploads

- **Storage:** Local filesystem at `backend/uploads/`
- **Served at:** `GET /uploads/<filename>` via Express static
- **Multer:** disk storage, unique filename per upload
- **Allowed:** PDF, JPG, PNG — max 5 MB
- **DB stores:** URL path only (`/uploads/salary-slip-<timestamp>.pdf`)

Local storage is used for assignment simplicity. Production deployments would typically use object storage (AWS S3, Cloudinary).

## Seed Script

```bash
cd backend && npm run seed
```

- Idempotent: skips existing users by email
- Passwords bcrypt-hashed
- Creates one account per role (see README demo credentials)

## Environment Variables

| Variable | Description | Production value |
|----------|-------------|------------------|
| `PORT` | Server port (default 5000) | Render assigned port |
| `DATABASE_URL` | MongoDB connection string | MongoDB Atlas connection string |
| `JWT_SECRET` | JWT signing secret | Strong random secret |
| `NODE_ENV` | development / production / test | `production` |
| `CORS_ORIGIN` | Allowed frontend origin | `https://loan-management-system-git-main-deepak-yadus-projects.vercel.app/` |

See `backend/.env.example`.
