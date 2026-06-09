# Northstar — Architecture

## Overview

Northstar is a self-hosted personal budgeting web application built with Next.js, PostgreSQL, and Plaid. It's designed to be deployed on a home server and accessed from multiple devices.

## Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Framework | Next.js 14+ (App Router) | SSR, API routes, server actions in one package |
| Language | TypeScript (strict) | Type safety end-to-end |
| Database | PostgreSQL 16 | Rock-solid relational DB for financial data |
| ORM | Prisma | Type-safe queries, migrations, great DX |
| Auth | NextAuth.js v5 | Credentials provider for self-hosted use |
| Styling | Tailwind CSS 3.4 | Utility-first, no runtime cost |
| Charts | Recharts | Lightweight, React-native, SVG-based |
| Bank Sync | Plaid Node SDK | Industry standard for bank connections |
| Deployment | Docker + docker-compose | Simple self-hosting |

## Architecture Diagram

```
┌─────────────────────────────────────────────┐
│                  Browser / PWA              │
│            (Next.js Frontend)               │
├─────────────────────────────────────────────┤
│           Next.js Server (SSR)              │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐ │
│  │  Server   │  │   API    │  │  Server   │ │
│  │ Components│  │  Routes  │  │  Actions  │ │
│  └──────────┘  └────┬─────┘  └─────┬─────┘ │
│                      │              │        │
│              ┌───────┴──────────────┴──┐     │
│              │     Service Layer       │     │
│              │  (Business Logic)       │     │
│              └───┬──────────┬──────────┘     │
│                  │          │                 │
│          ┌───────┴──┐  ┌───┴────────┐        │
│          │  Prisma   │  │   Plaid    │        │
│          │  Client   │  │   Client   │        │
│          └──────┬───┘  └────────────┘        │
└─────────────────┼───────────────────────────┘
                  │
          ┌───────┴────────┐
          │  PostgreSQL 16  │
          │  (Volumes)      │
          └────────────────┘
```

## Data Model

### Core Entities

- **User** — Single user with email/password auth, timezone, currency preferences
- **Institution** — Bank or financial institution (Plaid or manual)
- **ProviderConnection** — Abstracted connection to a data provider (Plaid Item)
- **Account** — Financial account (checking, savings, credit, investment, loan, cash)
- **Transaction** — Individual transaction with amount, date, category, payee
- **TransactionSplit** — Allows splitting a single transaction across categories
- **Category** — Spending/income category
- **CategoryGroup** — Groups of categories (Essentials, Lifestyle, etc.)
- **BudgetPeriod** — A month/year budget period
- **BudgetLine** — Budget allocation for a category in a period
- **Rule** — Auto-categorization/renaming rule
- **RecurringSeries** — Detected recurring transaction pattern
- **NetWorthSnapshot** — Point-in-time net worth recording
- **Goal** — Savings goal or sinking fund with target and progress
- **AuditLog** — Track key sync and import actions

### Money Handling

All monetary amounts are stored as **integers (cents)** in the database. This avoids floating-point precision issues. The `formatMoney` utility converts cents to display strings.

```
Database:  845000 (cents)
Display:   $8,450.00
```

### Transfer Detection

Transfers between own accounts are detected and flagged with `isTransfer: true`. These are excluded from spending/income calculations to avoid double-counting.

## Service Layer

All business logic lives in `src/lib/services/`. Route handlers and server actions call service functions — never raw Prisma queries from routes.

```
src/lib/services/
├── budget.service.ts      # Budget calculations, rollover
├── transaction.service.ts  # CRUD, search, filter, split
├── account.service.ts      # Account management, balances
├── networth.service.ts     # Snapshots, trends
├── goal.service.ts         # Goals CRUD, progress
├── recurring.service.ts    # Recurring detection
├── rules.service.ts        # Auto-categorization engine
└── sync.service.ts         # Plaid sync orchestration
```

## Plaid Integration

### Provider Abstraction

```
src/lib/plaid/
├── provider.interface.ts   # Abstract provider contract
├── client.ts               # Plaid client configuration
├── sync.ts                 # Transaction sync logic
└── webhooks.ts             # Webhook handlers
```

The `ProviderInterface` defines methods for:
- `createLinkToken()` — Generate Plaid Link token
- `exchangePublicToken()` — Exchange for access token
- `syncTransactions()` — Pull transactions
- `getAccounts()` — Fetch account data
- `getItemStatus()` — Check connection health

### Sync Pipeline

1. User connects bank via Plaid Link
2. `exchangePublicToken` stores encrypted access token
3. Initial backfill: pull 24 months of transactions
4. Incremental sync: pull new/updated transactions via cursor
5. Duplicate detection: match on (accountId, plaidTransactionId) or (amount, date, name)
6. Pending → Posted reconciliation
7. Auto-categorization via rules engine

### Webhook Handling

- `TRANSACTIONS_REMOVED` — Delete flagged transactions
- `DEFAULT_UPDATE` — Trigger incremental sync
- `ITEM_LOGIN_REQUIRED` — Flag for reconnect
- `ERROR` — Log and alert

## Background Jobs

No Redis required. Uses:
- **node-cron** for scheduled tasks (sync every 4 hours, daily snapshots)
- **Worker threads** for heavy processing (initial backfill, bulk categorization)

Jobs:
- Plaid sync (every 4 hours)
- Net worth snapshot (daily at midnight)
- Recurring transaction detection (weekly)
- Stale connection alerts (daily)

## Security

- **Auth**: bcrypt password hashing, JWT sessions via NextAuth
- **Encryption**: AES-256 encryption for Plaid access tokens at rest
- **CSRF**: Built-in Next.js CSRF protection
- **XSS**: React auto-escaping, no dangerouslySetInnerHTML
- **Rate Limiting**: Auth endpoints rate-limited
- **Validation**: Server-side validation for all writes with Zod schemas
- **Audit Log**: Key actions logged (sync events, settings changes)

## Future: Android APK via Capacitor

The frontend is designed to be wrappable with Capacitor:

1. **No browser-only APIs** that break in webview (no window.open, no popups)
2. **Mobile-first responsive** — already works on small screens
3. **PWA manifest** — installable from browser today
4. **Session strategy** — JWT tokens work in webview context
5. **No cross-origin dependencies** — self-contained API

Migration path:
1. `npm install @capacitor/core @capacitor/cli`
2. `npx cap init`
3. `npx cap add android`
4. Point webview to self-hosted URL or bundle static export
5. Build APK with Android Studio

## Route Map

| Path | Page | Auth |
|------|------|------|
| `/login` | Login | No |
| `/register` | Register | No |
| `/onboarding` | Setup wizard | Yes |
| `/` | Dashboard | Yes |
| `/budget` | Monthly budget | Yes |
| `/budget/[month]` | Specific month | Yes |
| `/transactions` | Transaction list | Yes |
| `/accounts` | Accounts | Yes |
| `/net-worth` | Net worth tracker | Yes |
| `/goals` | Goals & sinking funds | Yes |
| `/recurring` | Bills & recurring | Yes |
| `/settings` | Settings | Yes |
| `/api/auth/*` | Auth endpoints | — |
| `/api/plaid/*` | Plaid endpoints | Yes |
| `/api/sync/*` | Sync triggers | Yes |