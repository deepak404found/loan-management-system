# Loan Management System (LMS)

A full-stack personal loan management platform with Borrower, Operations, and Admin areas.

## Tech Stack

**Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, Zod, Multer  
**Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Redux Toolkit, RTK Query, React Hook Form, Zod, Recharts

## Prerequisites

- Node.js 20+
- Docker (for MongoDB)

## Quick Start

### 1. Start MongoDB

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # if .env does not exist
npm install
npm run seed
npm run dev
```

API runs at `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local   # if .env.local does not exist
npm install
npm run dev
```

App runs at `http://localhost:3000`

## Seed Users

| Email | Role | Password |
|-------|------|----------|
| admin@lms.com | ADMIN | Password@123 |
| sales@lms.com | SALES | Password@123 |
| sanction@lms.com | SANCTION | Password@123 |
| disbursement@lms.com | DISBURSEMENT | Password@123 |
| collection@lms.com | COLLECTION | Password@123 |
| borrower@lms.com | BORROWER | Password@123 |

## Loan Lifecycle

```
APPLIED → SANCTIONED → DISBURSED → CLOSED
APPLIED → REJECTED
```

## Project Structure

```
backend/              Express API (Route → Controller → Service → Repository)
frontend/             Next.js App Router (feature-based architecture)
frontend-vite-old/    Legacy React/Vite app (reference during migration)
docker-compose.yml
docs/PRD/             Product requirements
```

## Scripts

| Command | Location | Description |
|---------|----------|-------------|
| `npm run dev` | backend/frontend | Start dev server |
| `npm run build` | backend/frontend | Production build |
| `npm run seed` | backend | Idempotent user seeding |
| `npm run test` | backend | Unit tests (BRE, RBAC, interest) |

## Manual E2E Testing

See [docs/E2E-TESTING-GUIDE.md](docs/E2E-TESTING-GUIDE.md) for full scenario-based QA (registration → collection → admin analytics → RBAC).

## RBAC

Permissions are defined in code (`shared/rbac/`), not in the database. Routes use `requirePermission()` middleware. The frontend mirrors the same config for route guards and conditional UI.

## Admin User Management

Admins can manage operational executives at `/admin/users`:

- List all staff users (Sales, Sanction, Disbursement, Collection, Admin)
- Create new executives with name, email, password, and role
- Edit executive name, role, or active status

**APIs:** `GET /admin/users`, `POST /admin/users`, `PATCH /admin/users/:id` (admin only, permissions: `user:read`, `user:create`, `user:update`)
