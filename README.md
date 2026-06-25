# Loan Management System (LMS)

A full-stack personal loan management platform where borrowers apply for loans and internal executives process applications through a defined lifecycle — from lead registration to loan closure.

## Live Demo

| Service | URL |
|---------|-----|
| Frontend app | https://loan-management-system-pearl.vercel.app/ |
| Backend API | https://loan-management-system-7njr.onrender.com |
| Swagger API docs | https://loan-management-system-7njr.onrender.com/api/docs |
| Health check | https://loan-management-system-7njr.onrender.com/health |
| Demo Video | https://drive.google.com/file/d/1LRKfW66qIbmOFD4OVfMxo0C1WVSMwnaw/view?usp=sharing |

> **Demo notice:** This is a personal sample project with a publicly available live demo. Demo credentials and seed data are intentionally provided so visitors can explore the borrower, operations, and admin flows. Do not upload real personal, financial, PAN, or salary-slip data. This deployment is not intended for real production use.

## Features

- **Borrower portal** — registration, profile + BRE eligibility, salary slip upload, loan application, per-loan journey tracking
- **Operations dashboard** — role-specific work queues for Sales, Sanction, Disbursement, and Collection
- **Admin panel** — analytics, borrower lifecycle funnel, operations overview, staff user management
- **RBAC** — enforced on both frontend route guards and backend API permissions
- **Payments** — unique UTR tracking, partial/full repayment, auto loan closure
- **API documentation** — Swagger UI at `/api/docs`

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS, Redux Toolkit, RTK Query, React Hook Form, Zod, Recharts |
| Backend | Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, bcrypt, Zod, Multer |
| Database | MongoDB |
| Auth | JWT + bcrypt |

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                       │
│  /borrower  /operations  /admin  — RTK Query → REST API     │
└──────────────────────────┬──────────────────────────────────┘
                           │ JWT Bearer
┌──────────────────────────▼──────────────────────────────────┐
│                   Backend (Express API)                          │
│  Route → Controller → Service → Repository → MongoDB          │
│  RBAC middleware · Zod validation · BRE engine                │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│  MongoDB (users, profiles, loans, payments)                    │
│  Local filesystem (backend/uploads/) for salary slips          │
└───────────────────────────────────────────────────────────────┘
```

**Loan lifecycle:** `APPLIED → SANCTIONED → DISBURSED → CLOSED` (or `APPLIED → REJECTED`)

## Folder Structure

```
backend/                 Express API
  src/
    modules/             Feature modules (auth, borrower, loan, payment, dashboard, users)
    shared/              RBAC, BRE, interest calculator, errors, response helpers
    config/              env, database, multer, swagger
    docs/paths/          OpenAPI path definitions
    seed/                Idempotent user seed script
  uploads/               Local salary slip storage (gitignored contents)
frontend/                Next.js App Router
  src/
    app/                 Pages and layouts
    features/            Domain page components
    components/          Shared UI
    services/            RTK Query API layer
    store/               Redux store + auth
docs/
  PRD/                   Product requirements
  E2E-TESTING-GUIDE.md   Manual QA scenarios
docker-compose.yml       MongoDB for local development
```

## Prerequisites

- Node.js 20+
- Docker (for local MongoDB)
- npm or pnpm

## Installation

### 1. Start MongoDB

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Local API: `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Local app: `http://localhost:3000`

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `DATABASE_URL` | MongoDB connection string | `mongodb://localhost:27017/lms` |
| `JWT_SECRET` | JWT signing secret | `your-secret-key` |
| `NODE_ENV` | Environment | `development` |
| `CORS_ORIGIN` | Allowed frontend origin | `https://loan-management-system-pearl.vercel.app/` |

### Frontend (`frontend/.env.local`)

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL | `https://loan-management-system-7njr.onrender.com` |

See `.env.example` files in each package. **Do not commit** `.env` or `.env.local`.

## Seed Script

Creates one demo account per role (idempotent — skips existing users):

```bash
cd backend && npm run seed
```

**Password for all seed users:** `Password@123`

| Email | Role |
|-------|------|
| admin@lms.com | Admin |
| sales@lms.com | Sales |
| sanction@lms.com | Sanction |
| disbursement@lms.com | Disbursement |
| collection@lms.com | Collection |
| borrower@lms.com | Borrower |

## File Uploads

Salary slips are stored **locally** on the backend server:

- **Disk path:** `backend/uploads/`
- **Served at:** `GET /uploads/<filename>` (Express static)
- **Allowed:** PDF, JPG, PNG — max 5 MB
- **Database stores:** URL path only (e.g. `/uploads/salary-slip-123.pdf`)

Local storage is used for assignment simplicity. Production deployments would typically use object storage such as **AWS S3** or **Cloudinary**.

> **Note:** On ephemeral hosts (e.g. Render free tier), uploaded files are lost on redeploy. Acceptable for assignment scope.

## API Documentation

Interactive Swagger UI (all 21 endpoints):

```
https://loan-management-system-7njr.onrender.com/api/docs
```

Health check:

```bash
curl https://loan-management-system-7njr.onrender.com/health
```

```json
{
  "status": "ok",
  "service": "loan-management-system",
  "version": "1.0.0",
  "environment": "development",
  "timestamp": "2026-06-25T12:00:00.000Z"
}
```

Full API reference: [docs/PRD/BACKEND_PRD.md](docs/PRD/BACKEND_PRD.md)

## Deployment

| Component | Platform | Notes |
|-----------|----------|-------|
| Frontend | [Vercel](https://vercel.com) | Set `NEXT_PUBLIC_API_BASE_URL` to backend URL |
| Backend | [Render](https://render.com) | Web service, Node.js |
| Database | [MongoDB Atlas](https://www.mongodb.com/atlas) | Connection string in `DATABASE_URL` |

### Backend (Render)

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Environment variables:**
  - `DATABASE_URL` — MongoDB Atlas connection string
  - `JWT_SECRET` — strong random secret
  - `NODE_ENV=production`
  - `CORS_ORIGIN` — `https://loan-management-system-pearl.vercel.app/`

### Frontend (Vercel)

- **Framework preset:** Next.js
- **Environment variable:**
  - `NEXT_PUBLIC_API_BASE_URL` — `https://loan-management-system-7njr.onrender.com`

### Post-deploy

1. Run seed on production DB (once): `npm run seed`
2. Verify health: `GET https://loan-management-system-7njr.onrender.com/health`
3. Open Swagger: `https://loan-management-system-7njr.onrender.com/api/docs`

## Scripts

| Command | Location | Description |
|---------|----------|-------------|
| `npm run dev` | backend | Start dev server (watch mode) |
| `npm run dev:once` | backend | Start without file watcher |
| `npm run build` | backend/frontend | Production build |
| `npm start` | backend | Run compiled backend |
| `npm run seed` | backend | Seed demo users |
| `npm run test` | backend | Unit tests (BRE, interest, RBAC) |
| `npm run lint` | backend/frontend | ESLint |
| `npm run dev` | frontend | Start Next.js dev server |

## Documentation References

| Document | Description |
|----------|-------------|
| [docs/PRD/BUSINESS_PRD.md](docs/PRD/BUSINESS_PRD.md) | Business rules, loan lifecycle, roles |
| [docs/PRD/BACKEND_PRD.md](docs/PRD/BACKEND_PRD.md) | API design, collections, middleware |
| [docs/PRD/FRONTEND_PRD.md](docs/PRD/FRONTEND_PRD.md) | Routes, UI patterns, RBAC |
| [docs/E2E-TESTING-GUIDE.md](docs/E2E-TESTING-GUIDE.md) | Manual end-to-end test scenarios |

## RBAC

Permissions are defined in code (`shared/rbac/`), not in the database. Backend uses `requirePermission()` middleware; frontend mirrors the same config for route guards and conditional UI.

## License

Private
