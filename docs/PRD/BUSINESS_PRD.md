# Business PRD — Loan Management System

## Overview

A personal loan management platform where borrowers apply for loans and internal executives process applications through a defined lifecycle. The system has two main areas:

- **Borrower Portal** — registration, profile, salary slip upload, loan application
- **Operations Dashboard** — role-specific work queues for Sales, Sanction, Disbursement, and Collection
- **Admin** — full visibility, borrower lifecycle analytics, staff user management

## Borrower Journey

```
Register/Login → Complete Profile (BRE) → Upload Salary Slip → Apply Loan → Track Status
```

| Step | Description |
|------|-------------|
| 1. Authentication | Self-registration and login; passwords hashed server-side |
| 2. Personal Details | Full name, PAN, DOB, monthly salary, employment mode |
| 3. Salary Slip | PDF/JPG/PNG upload, max 5 MB |
| 4. Loan Application | Amount ₹50K–₹5L, tenure 30–365 days, 12% p.a. simple interest |

Profile completion (`/borrower/profile`) is separate from loan application (`/borrower/apply`).

## Business Rule Engine (BRE)

Server-side eligibility check on profile save. Application blocked if:

| Rule | Condition |
|------|-----------|
| Age | Not between 23 and 50 years |
| Salary | Below ₹25,000/month |
| PAN | Invalid format |
| Employment | `UNEMPLOYED` |

BRE runs on the server only. Failed checks return a clear rejection reason.

## Interest Calculation

Simple interest at 12% p.a.:

```
SI = (P × 12 × T) / (365 × 100)   where T = tenure in days
Total Repayment = P + round(SI, 2)
```

## Loan Lifecycle

```
APPLIED → SANCTIONED → DISBURSED → CLOSED
APPLIED → REJECTED
```

| Status | Meaning | Who triggers |
|--------|---------|--------------|
| APPLIED | Borrower submitted application | Borrower |
| SANCTIONED | Approved by sanction team | Sanction executive |
| REJECTED | Declined with reason | Sanction executive |
| DISBURSED | Funds released | Disbursement executive |
| CLOSED | Fully repaid | System (auto on full payment) |

## Operations Modules

Each executive role sees only their module. Admin sees all.

| Module | Work Queue | Actions |
|--------|------------|---------|
| **Sales** | All registered borrowers (lead registry) | View leads, track who has applied |
| **Sanction** | Loans with status APPLIED | Approve, reject (with reason), view salary slip |
| **Disbursement** | Loans with status SANCTIONED | Mark disbursed |
| **Collection** | Loans with status DISBURSED | Record payments, view payment history |

### Admin Operations vs Admin Borrowers

- **Admin Operations** — current work queues per stage; counts match table rows
- **Admin Borrowers** — lifecycle funnel (Registered → Applied → Sanctioned → Disbursed → Closed); historical view of how many borrowers reached each stage

## Payments

- Each payment requires a unique **UTR number** (duplicate UTR rejected)
- Fields: UTR, amount, payment date
- Payment cannot exceed outstanding balance
- When total paid ≥ total repayment → loan auto-closes to CLOSED

## Roles

| Role | Access |
|------|--------|
| Borrower | Portal only (`/borrower/*`) |
| Sales | Sales dashboard |
| Sanction | Sanction queue |
| Disbursement | Disbursement queue |
| Collection | Collection queue |
| Admin | All operations + admin dashboard, borrowers, users |

RBAC enforced on both frontend (route guards) and backend (API permissions). Unauthorized API calls return HTTP 403.

## Seed Data

One account per role with password `Password@123`. See [E2E Testing Guide](../E2E-TESTING-GUIDE.md) for full test scenarios.
