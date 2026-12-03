# Claude Code Payment Device Ops Portal

> Internal-style operations portal for managing IoT payment devices.  
> **Built entirely with Claude Code** — the human wrote the specs, acceptance criteria and performed line-by-line review of every diff.

**GitHub:** https://github.com/billng7799/ClaudePaymentDeviceOpsPortal

---

## Why this project exists

This repository demonstrates the exact AI-native workflow expected by teams that treat Claude Code as the primary implementation tool:

1. Human turns a messy business need into clear specs + acceptance criteria
2. Claude Code is directed through small, reviewable steps
3. Every AI-generated diff is reviewed line-by-line
4. Tests (including edge cases) must pass before anything is considered done
5. Project instructions live in `CLAUDE.md` so the agent stays consistent

---

## Features

- Device status tracking (online / offline / error / maintenance)
- Role-based access control (`admin` | `ops` | `viewer`)
- Idempotent mutations (duplicate requests return the original result)
- Automated reconciliation reports (JSON, CSV, PDF)
- Money handled strictly as integer cents with banker's rounding
- Immutable audit log for every state change
- Secrets and cardholder data never enter the agent context

---

## Tech Stack

- Node.js + TypeScript (strict)
- Express
- Zod (runtime validation)
- Jest + Supertest
- PDFKit + json2csv

---

## Getting Started

```bash
npm install
npm run dev          # start development server
npm test             # run full test suite
npm run typecheck    # TypeScript check
```

Server runs on `http://localhost:3000`.

### Auth (demo)

Pass a role header on every request:

```
x-role: admin | ops | viewer
```

### Example requests

**Create a device**
```bash
curl -X POST http://localhost:3000/api/devices \
  -H "Content-Type: application/json" \
  -H "x-role: admin" \
  -d '{
    "serialNumber": "SN-1001",
    "location": "Store A - Front",
    "idempotencyKey": "create-001"
  }'
```

**Update device status**
```bash
curl -X PATCH http://localhost:3000/api/devices/<id>/status \
  -H "Content-Type: application/json" \
  -H "x-role: ops" \
  -d '{
    "status": "online",
    "idempotencyKey": "status-001"
  }'
```

**Generate reconciliation report (CSV)**
```bash
curl -X POST http://localhost:3000/api/reports/reconciliation \
  -H "Content-Type: application/json" \
  -H "x-role: ops" \
  -d '{
    "periodStart": "2025-01-01T00:00:00.000Z",
    "periodEnd": "2026-12-31T23:59:59.000Z",
    "format": "csv"
  }'
```

---

## Project Instructions for Claude Code

See [`CLAUDE.md`](./CLAUDE.md) for the full set of rules the agent follows:

- Money is always integer cents
- Banker's rounding on half values
- Idempotency keys required on mutations
- No secrets / card data in context
- Small, reviewable changes
- Tests must cover edge cases (retries, duplicates, rounding)

---

## Test Coverage Focus

The test suite deliberately covers the cases that matter in payment systems:

- Banker's rounding (`.5` → even)
- Idempotent create / update (duplicate keys return original result)
- Audit log written on every state change
- Role checks

```bash
npm test
```

---

## How this was built (Claude Code workflow)

1. Defined domain rules and constraints in `CLAUDE.md`
2. Wrote acceptance criteria for each feature before implementation
3. Directed Claude Code to implement one small vertical slice at a time
4. Reviewed every diff line-by-line
5. Added tests for the risky paths (money, duplicates, auth)
6. Only considered a feature done when tests passed and the review was clean

This is the same process I use on every project that involves Claude Code.
