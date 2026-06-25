# Loan Management System — End-to-End Testing Guide

Manual QA guide for the full loan lifecycle across Borrower, Operations, and Admin roles.

**App URL:** https://loan-management-system-git-main-deepak-yadus-projects.vercel.app/  
**API URL:** https://loan-management-system-7njr.onrender.com

---

## Prerequisites

1. MongoDB running: `docker compose up -d`
2. Backend running: `cd backend && npm run dev`
3. Frontend running: `cd frontend && npm run dev`

### Fresh database (recommended for a clean run)

If you already tested and have leftover loans/users, reset MongoDB before starting:

```bash
docker compose down -v && docker compose up -d
cd backend && npm run seed
```

### Seeding (skip if already done)

Seed is **idempotent** — safe to run multiple times; existing users are skipped.

```bash
cd backend && npm run seed
```

**Default password for all seed users:** `Password@123`

| Email | Role | Notes |
|-------|------|-------|
| admin@lms.com | Admin | Full access |
| sales@lms.com | Sales | Leads dashboard |
| sanction@lms.com | Sanction | Approve / reject |
| disbursement@lms.com | Disbursement | Mark disbursed |
| collection@lms.com | Collection | Record payments |
| borrower@lms.com | Borrower | Pre-seeded borrower (optional baseline) |

For the full flow below, register **two new borrowers** so seed data does not interfere:

| Email | Role |
|-------|------|
| borrower1@lms.com | Borrower (primary — happy path) |
| borrower2@lms.com | Borrower (rejection path) |

---

## Test profile data (BRE must pass)

Use these values when completing borrower profile:

| Field | Value |
|-------|-------|
| Full Name | Any valid name |
| PAN | `ABCDE1234F` |
| DOB | Age between **23–50** (e.g. `1995-06-15`) |
| Monthly Salary | `50000` (min ₹25,000) |
| Employment | `SALARIED` or `SELF_EMPLOYED` (not `UNEMPLOYED`) |
| Salary slip | Any PDF/JPG/PNG under 5 MB |

**Interest formula:** 12% p.a. simple interest  
`totalRepayment = amount + round(amount × 12 × tenureDays / 365 / 100, 2)`

**Example (Scenario 4):** ₹1,00,000 for 180 days → interest ₹5,917.81 → **total repayment ₹1,05,917.81**

---

## Scenario 1 — New borrower registration

| | |
|---|---|
| **Login** | No |
| **User** | borrower1@lms.com (register new) |

**Steps**

1. Open `/register`
2. Register: name, `borrower1@lms.com`, password `Password@123`
3. Auto-login → redirected to `/borrower`

**Expected**

- Borrower Dashboard loads
- Stats: Total Loans = 0
- Info alert: *Complete your profile to apply for a loan*
- No journey tracker on dashboard (journey is per loan on **Loan Details**)

---

## Scenario 2 — Sales lead appears

| | |
|---|---|
| **Login** | sales@lms.com / `Password@123` |

**Steps**

1. Open `/operations`

**Expected**

- Sales Dashboard
- Cards: **Total Leads** includes borrower1 (and seed `borrower@lms.com` if not reset)
- **Applied Leads** = 0 for borrower1
- Table: borrower1 listed, **Applied** = No

---

## Scenario 3 — Borrower completes profile

| | |
|---|---|
| **Login** | borrower1@lms.com |

**Steps**

1. Go to `/borrower/apply`
2. Step 1 — fill profile (valid BRE data above) → Next
3. Step 2 — upload salary slip → Next

**Expected**

- BRE passes; advances to loan config
- Sales dashboard still shows borrower1 with **Applied = No** until loan is submitted

---

## Scenario 4 — Borrower applies for loan

| | |
|---|---|
| **Login** | borrower1@lms.com |

**Steps**

1. `/borrower/apply` — complete profile + slip if not done
2. Set **Amount** = `100000`, **Tenure** = `180` days
3. Review total repayment (~₹1,05,918) → Submit

**Expected**

- Redirect to `/borrower`
- My Loans table: 1 row, status **APPLIED**
- Open **View Details** → Application Journey at **Applied** stage

---

## Scenario 5 — Sales dashboard updates

| | |
|---|---|
| **Login** | sales@lms.com |

**Expected**

- **Applied Leads** incremented by 1
- borrower1 row: **Applied** = Yes
- Borrower remains in table (not removed)

---

## Scenario 6 — Sanction dashboard

| | |
|---|---|
| **Login** | sanction@lms.com |

**Expected**

- Cards: **Pending** = 1, Approved = 0, Rejected = 0
- Table: borrower1 application with amount, salary, **View Slip**, **Approve**, **Reject**

---

## Scenario 7 — Approve loan

| | |
|---|---|
| **Login** | sanction@lms.com |

**Steps**

1. Click **Approve** on borrower1's loan

**Expected**

- Loan status → **SANCTIONED**
- Sanction: Pending ↓, Approved ↑
- borrower1 Loan Details journey → **Sanctioned** step active

---

## Scenario 8 — Second borrower rejected

| | |
|---|---|
| **Users** | borrower2@lms.com + sanction@lms.com |

**Steps**

1. Register `borrower2@lms.com`, complete profile, upload slip, apply for any valid amount/tenure
2. Login as sanction → **Reject** with reason: `Income verification failed`

**Expected**

- Loan status → **REJECTED**
- borrower2 Loan Details shows rejection alert
- Sanction **Rejected** card increments
- borrower2 can register another application only after no active APPLIED loan (rejected does not block new apply)

---

## Scenario 9 — Disbursement dashboard

| | |
|---|---|
| **Login** | disbursement@lms.com |

**Expected**

- **Ready To Disburse** = 1 (borrower1 only)
- borrower2 (rejected) **not** listed

---

## Scenario 10 — Mark loan disbursed

| | |
|---|---|
| **Login** | disbursement@lms.com |

**Steps**

1. Click **Mark Disbursed** on borrower1's loan

**Expected**

- Status → **DISBURSED**
- borrower1 Loan Details journey → **Disbursed** step active

---

## Scenario 11 — Collection dashboard

| | |
|---|---|
| **Login** | collection@lms.com |

**Expected**

- **Active Loans** = 1
- borrower1 listed
- **Outstanding** ≈ **₹1,05,917.81** (total repayment for Scenario 4)

---

## Scenario 12 — Partial payment

| | |
|---|---|
| **Login** | collection@lms.com |

**Steps**

1. **Add Payment** on borrower1's loan:
   - UTR: `ABC123`
   - Amount: `50000`
   - Payment date: today

**Expected**

- Outstanding reduced (~₹55,918 remaining)
- Loan stays **DISBURSED**
- **View Payments** shows one entry

---

## Scenario 13 — Duplicate UTR

| | |
|---|---|
| **Login** | collection@lms.com |

**Steps**

1. Add another payment with UTR `ABC123`

**Expected**

- Error: *UTR number already exists*
- No second payment created

---

## Scenario 14 — Final payment (auto-close)

| | |
|---|---|
| **Login** | collection@lms.com |

**Steps**

1. Add payment UTR `XYZ456` for **remaining outstanding** amount

**Expected**

- Outstanding → **₹0**
- Loan auto-closes → **CLOSED**
- Collection **Active Loans** = 0; borrower1 may appear as completed in admin operations collection view

---

## Scenario 15 — Borrower after closure

| | |
|---|---|
| **Login** | borrower1@lms.com |

**Expected**

- Dashboard: Closed Loans = 1
- Loan Details → journey at **Closed**, status badge **CLOSED**
- Payment history shows all payments

---

## Scenario 16 — Admin dashboard

| | |
|---|---|
| **Login** | admin@lms.com |

**Expected (after full flow, fresh 2-borrower run)**

| Metric | Value |
|--------|-------|
| Total Borrowers | 2 (+ seed borrower if DB not reset) |
| Total Loans | 2 |
| Applied | 0 |
| Sanctioned | 0 |
| Disbursed | 0 |
| Closed | 1 |
| Rejected | 1 |

Financial cards and charts reflect disbursed/collected amounts.

---

## Scenario 17 — Admin borrowers page

| | |
|---|---|
| **Login** | admin@lms.com → `/admin/borrowers` |

**Expected**

- **Chevron funnel** (purple → blue → teal → orange → green) with counts, e.g.:
  - Registered: 2
  - Applied: 2
  - Sanctioned: 1
  - Disbursed: 1
  - Closed: 1
- Click each stage → table filters accordingly
- borrower1 → **CLOSED**; borrower2 → **REJECTED** (visible under Applied filter)

---

## Scenario 18 — Admin operations

| | |
|---|---|
| **Login** | admin@lms.com → `/admin/operations` |

**Expected (after all processing)**

- Funnel pipeline counts show loans that **reached** each stage (not only current queue)
- Work queues may be empty:
  - Sanction pending = 0
  - Disbursement ready = 0
  - Collection active = 0
- Collection tab can still list **CLOSED** loans as completed history

---

## Scenario 19 — Admin user management

| | |
|---|---|
| **Login** | admin@lms.com → `/admin/users` |

**Steps**

1. **Add Executive** — new sales user with valid email/password
2. **Edit** an executive — change name or deactivate
3. Login as deactivated user → login blocked

**Expected**

- Staff list updates
- Deactivated user cannot login

---

## Scenario 20 — RBAC (frontend)

Frontend **redirects** unauthorized roles to their home page (not a 403 page). API calls return 403.

| Role | Action | Expected |
|------|--------|----------|
| Borrower | Visit `/operations` | Redirect to `/borrower` |
| Borrower | Visit `/admin/dashboard` | Redirect to `/borrower` |
| Sales | Sanction page — no Approve button | Actions hidden |
| Sales | API approve loan | 403 |
| Sanction | Collection — no Add Payment | Actions hidden |
| Collection | Disburse — no Mark Disbursed | Actions hidden |
| Admin | `/admin/*`, `/operations`, `/borrower` | Allowed |

---

## Scenario 21 — Validation edge cases

| Case | Steps | Expected |
|------|-------|----------|
| BRE fail | Salary `20000` or `UNEMPLOYED` | Profile save shows ineligibility reason |
| Invalid PAN | `INVALID1` | Validation error |
| Second active apply | Apply again while one **APPLIED** loan exists | Error: *An applied loan already exists* |
| Payment > outstanding | Overpay on disbursed loan | Validation error |
| Payment on non-disbursed | — | Error: payments only for disbursed loans |
| Login wrong password | — | Login failed message |
| Password visibility | Any password field | Eye icon toggles show/hide |

---

## Scenario 22 — Complete system checklist

Verify all of the following without manual DB edits:

- [ ] Registration & login (all roles)
- [ ] BRE validation & salary slip upload
- [ ] Loan application & interest calculation
- [ ] Sales leads tracking
- [ ] Sanction approve / reject
- [ ] Disbursement
- [ ] Partial & full payment collection
- [ ] Auto loan closure on full repayment
- [ ] Duplicate UTR prevention
- [ ] Per-loan journey on Loan Details
- [ ] Admin analytics, borrower funnel, operations funnel
- [ ] Admin staff user CRUD
- [ ] RBAC route guards & API permissions

**Pass criteria:** All scenarios complete successfully on a fresh seeded database.

---

## Automated tests (backend unit)

```bash
cd backend && npm run test
```

Covers BRE engine, interest calculator, and RBAC helpers — not full E2E UI flows.
