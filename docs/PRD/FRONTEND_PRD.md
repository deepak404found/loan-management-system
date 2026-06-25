# Frontend PRD — Loan Management System

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS, Redux Toolkit, RTK Query, React Hook Form, Zod, Recharts

## Architecture

Feature-based structure under `frontend/src/`:

```
app/           # App Router pages and layouts
features/      # Page components by domain (auth, borrower, operations, admin)
components/    # Shared UI (layouts, funnel, stat cards, forms)
services/      # RTK Query API layer
store/         # Redux store + auth slice
shared/rbac/   # Permission config (mirrors backend)
utils/         # Formatting, funnel filters, loan journey
```

## Routes

### Public

| Path | Description |
|------|-------------|
| `/login` | Login all roles |
| `/register` | Borrower registration |

### Borrower (`/borrower/*`)

| Path | Description |
|------|-------------|
| `/borrower` | Dashboard — loan stats (clickable filters), loan table |
| `/borrower/profile` | Personal details + salary slip (steps 1–2) |
| `/borrower/apply` | Loan config + submit (requires complete profile) |
| `/borrower/loans/[id]` | Per-loan journey, details, payment history |

### Operations (`/operations`)

Role-specific single-page dashboard:

- **Sales** — leads table, total/applied counts
- **Sanction** — pending applications, approve/reject, view slip
- **Disbursement** — ready-to-disburse queue
- **Collection** — active loans, add payment, view payments

### Admin (`/admin/*`)

| Path | Description |
|------|-------------|
| `/admin/dashboard` | Metrics, financials, charts, recent activity |
| `/admin/borrowers` | Lifecycle funnel + filterable borrower table |
| `/admin/operations` | Operations funnel (work queues) + stage tables |
| `/admin/users` | Staff CRUD (create, edit, deactivate) |

## Auth & RBAC

- JWT stored in Redux + localStorage (hydrated on load)
- `ProtectedRoute` — redirects unauthenticated users to `/login`
- `PermissionGuard` — blocks unauthorized roles
- Borrower visiting `/operations` or `/admin/*` → redirected to `/borrower`
- API 403 errors surfaced in UI (e.g. payment modal)

Permissions defined in `shared/rbac/` and mirrored from backend.

## Key UI Patterns

### Funnel Stages (chevron tabs)

- **Admin Borrowers** — Registered → Applied → Sanctioned → Disbursed → Closed (lifecycle history)
- **Admin Operations** — Sales → Sanction → Disbursement → Collection (current work queues)
- Sales tab shows subtitle **"All borrowers"** (registry, not pending queue)

### Stat Cards

- **Borrower dashboard** — Total / Active / Closed / Rejected (clickable filters for loan table)
- **Operations** — role-specific summary cards

### Status Badges

Colored badges for loan status across tables:

| Status | Color |
|--------|-------|
| APPLIED | Blue |
| SANCTIONED | Teal |
| DISBURSED | Orange |
| CLOSED | Green |
| REJECTED | Red |

### Per-Loan Journey

Shown on Loan Details page only (not borrower dashboard). Steps: Applied → Sanctioned → Disbursed → Closed.

## Forms & Validation

- React Hook Form + Zod (client-side)
- Server-side Zod validation on API (authoritative)
- Password fields include show/hide toggle
- BRE errors displayed after profile save

## API Integration

RTK Query base API at `NEXT_PUBLIC_API_BASE_URL` (`https://loan-management-system-7njr.onrender.com` in production).

Tag-based cache invalidation: Profile, Loans, Payments, Dashboard, Users.

## Environment Variables

| Variable | Description | Production value |
|----------|-------------|------------------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL | `https://loan-management-system-7njr.onrender.com` |

See `frontend/.env.example`.

## Testing

Manual E2E scenarios: [E2E Testing Guide](../E2E-TESTING-GUIDE.md)
