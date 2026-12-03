# CLAUDE.md — Payment Device Ops Portal

## Project Overview
Internal operations portal for managing IoT payment devices (card readers, kiosks, unattended terminals).  
Built exclusively with Claude Code. The human writes specs, acceptance criteria and reviews every diff.  
Claude Code implements, tests and refactors in small, reviewable steps.

## Tech Stack
- Node.js + TypeScript (strict)
- Express
- Zod for runtime validation
- In-memory store for demo (replace with real DB in production)
- Jest + Supertest for tests
- PDFKit + json2csv for reports

## Core Domain Rules (must never be violated)
1. **No secrets in context** — never log, return or store API keys, card numbers, or cardholder data.
2. **Money is always handled as integer cents** — never floating point.
3. **Idempotency** — every mutation that affects money or device state must accept an `idempotencyKey`.
4. **Retries & duplicates** — treat duplicate requests with the same idempotency key as success (return original result).
5. **Rounding** — all monetary calculations use banker's rounding (round half to even) on cents.
6. **Role-based access** — every route checks the role of the caller (`admin` | `ops` | `viewer`).
7. **Audit trail** — every state-changing action writes an immutable audit log entry.

## Coding Standards
- Prefer pure functions for business logic.
- All public functions have explicit return types.
- Use Zod schemas at every API boundary.
- Prefer small, focused modules over large files.
- No `any`. Use `unknown` + type guards when necessary.
- Error responses must be consistent: `{ error: string, code: string }`.
- Tests must cover: happy path, validation failure, auth failure, duplicate/idempotent request, edge rounding cases.

## Preferred Workflow
1. Human writes a clear spec + acceptance criteria.
2. Claude Code proposes a short plan (files to touch, tests to write).
3. Implement in small commits / PRs.
4. Human performs line-by-line review of every diff.
5. Only merge after tests pass and human approval.

## Key Commands Claude Should Prefer
- `npm run typecheck` before claiming done
- `npm test` after any logic change
- Keep changes small and reviewable

## Out of Scope for Agent
- Never invent real payment credentials or PCI data
- Never weaken auth or role checks
- Never introduce floating-point money math
- Never skip the audit log on state changes

## Project Structure
```
src/
  index.ts              # App entry
  types/                # Shared domain types + Zod schemas
  middleware/           # Auth, error handling, request logging
  routes/               # Express routers
  services/             # Business logic (devices, reconciliation, reports)
  utils/                # Money helpers, idempotency, audit
tests/                  # Jest tests mirroring services
```

## Current Features
- Device status tracking (online/offline/error)
- Role-based access control
- Automated reconciliation reports (CSV + PDF)
- Idempotent mutations
- Full test coverage for money edge cases

When adding a new feature: write the acceptance criteria first, then implement only what is required to satisfy them.
