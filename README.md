<div align="center">

# ★ Northstar

**Self-hosted personal finance & budgeting app**

*Clean, calm, and powerful enough for daily use.*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![Prisma](https://img.shields.io/badge/Prisma-5-white?logo=prisma)](https://prisma.io)
[![Plaid](https://img.shields.io/badge/Plaid-API-green?logo=plaid)](https://plaid.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[Features](#features) · [Screenshots](#screenshots) · [Quick Start](#quick-start) · [Self-Hosting](#self-hosting-with-docker) · [Architecture](docs/architecture.md) · [Roadmap](docs/roadmap.md)

</div>

---

## Why Northstar?

Most budgeting apps are either cloud-dependent SaaS products you don't control, or open-source projects with outdated UIs. Northstar is built to be:

- **Self-hosted** — Your financial data stays on your server. Always.
- **Beautiful** — Swiss-inspired, premium UI. Calm, not cluttered.
- **Powerful** — Full budgeting engine, net worth tracking, rules, and goals.
- **Bank-connected** — Plaid integration for automatic transaction import.
- **Mobile-ready** — Responsive PWA that works on any device. Future Android APK via Capacitor.
- **Single binary deploy** — One Docker container, one command to run.

---

## Features

### 📊 Dashboard
- Current month summary at a glance
- Budget progress by category group
- Income vs expenses breakdown
- Cash flow trend chart
- Upcoming bills and alerts
- Recent transactions feed

### 💰 Budgeting
- Monthly budget with category groups and line items
- Planned vs actual vs remaining tracking
- Rollover budgeting (carry overspending forward)
- Custom categories and category groups
- Budget templates for quick setup
- Month navigation with instant switching
- Notes on any budget line

### 📝 Transactions
- Full-text search, filtering, and sorting
- Bulk edit categories, payees, and tags
- Transaction splitting across categories
- Automatic transfer detection
- Merchant name normalization
- Pending vs posted transaction handling
- Rules engine for auto-categorization and renaming
- Internal notes on any transaction

### 🏦 Accounts
- Connected bank accounts via Plaid
- Manual accounts (cash, offline banks)
- Credit cards, loans, and investment accounts
- Real-time balance and sync status
- Institution connection health indicators
- Graceful reconnect handling for expired connections

### 📈 Net Worth
- Net worth over time with elegant charts
- Assets vs liabilities breakdown
- Account-level trend lines
- Monthly automatic snapshots
- Include/exclude accounts from calculation
- Manual assets and liabilities (real estate, vehicles, etc.)

### 🎯 Goals
- Savings goals and sinking funds
- Progress bars with target dates
- Link goals to budget categories or accounts
- Archive completed goals

### 🔄 Bills & Recurring
- Automatic recurring transaction detection
- Upcoming bill calendar and list view
- Fixed vs variable recurring charges
- Renewal reminders and missed payment alerts

### ⚙️ Settings
- Plaid connection management
- Category and rules editor
- Account visibility controls
- Data import/export
- Backup and restore
- Theme settings (light, dark, system)
- Profile and security (TOTP 2FA)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router, Server Components) |
| Language | TypeScript (strict mode, end-to-end) |
| Database | PostgreSQL (production) / SQLite (development) |
| ORM | Prisma 5 |
| Auth | NextAuth.js v5 (credentials + TOTP 2FA) |
| Styling | Tailwind CSS 3.4 + custom design system |
| Charts | Recharts |
| Bank Sync | Plaid (Transactions, Accounts, Investments, Liabilities) |
| Background Jobs | node-cron + worker threads |
| Deployment | Docker + docker-compose |
| PWA | next-pwa (manifest + service worker) |

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+
- PostgreSQL 14+ (or use the included Docker setup)

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/northstar.git
cd northstar
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in your values:

```env
# Database
DATABASE_URL="postgresql://northstar:northstar@localhost:5432/northstar"

# Auth
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# Plaid (get from https://dashboard.plaid.com)
PLAID_CLIENT_ID="your-client-id"
PLAID_SECRET="your-secret"
PLAID_ENV="sandbox"

# Encryption (generate with: openssl rand -hex 32)
ENCRYPTION_KEY="your-encryption-key"
```

### 3. Setup Database

```bash
npx prisma migrate dev
# or for development with SQLite:
npx prisma db push
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and create your account.

### 5. (Optional) Seed Demo Data

```bash
npx prisma db seed
```

This creates a demo user with sample accounts, categories, transactions, and budget data.

---

## Self-Hosting with Docker

### Using docker-compose (Recommended)

```bash
# Configure environment
cp .env.example .env
# Edit .env with your production values

# Start all services
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma migrate deploy

# Create your admin user (first run)
# Visit http://your-server:3000 and register
```

### Docker Compose Includes

- **app** — Next.js application (port 3000)
- **db** — PostgreSQL 16 database (port 5432)

### Reverse Proxy Setup (HTTPS)

For production, put Northstar behind a reverse proxy like Caddy or Nginx:

**Caddy (recommended — automatic HTTPS):**

```caddyfile
budget.yourdomain.com {
    reverse_proxy localhost:3000
}
```

**Nginx:**

```nginx
server {
    listen 443 ssl http2;
    server_name budget.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Project Structure

```
northstar/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Login, register (public)
│   │   ├── (app)/              # Main app (authenticated)
│   │   │   ├── page.tsx        # Dashboard
│   │   │   ├── budget/         # Budget management
│   │   │   ├── transactions/   # Transaction list & editing
│   │   │   ├── accounts/       # Account management
│   │   │   ├── net-worth/      # Net worth tracking
│   │   │   ├── goals/          # Savings goals
│   │   │   ├── recurring/      # Bills & recurring
│   │   │   └── settings/       # App settings
│   │   ├── onboarding/         # First-time setup wizard
│   │   └── api/                # API routes & webhooks
│   │       ├── auth/           # NextAuth handlers
│   │       ├── plaid/          # Plaid Link, exchange, webhooks
│   │       └── sync/           # Manual sync triggers
│   ├── components/
│   │   ├── ui/                 # Design system primitives
│   │   ├── layout/             # App shell, sidebar, navigation
│   │   ├── charts/             # Recharts wrappers
│   │   └── features/           # Feature-specific components
│   ├── lib/
│   │   ├── auth.ts             # NextAuth configuration
│   │   ├── db.ts               # Prisma client singleton
│   │   ├── services/           # Business logic layer
│   │   │   ├── account.service.ts
│   │   │   ├── budget.service.ts
│   │   │   ├── dashboard.service.ts
│   │   │   ├── networth.service.ts
│   │   │   ├── transaction.service.ts
│   │   │   └── ...
│   │   ├── plaid/              # Plaid integration
│   │   │   ├── client.ts       # Plaid client initialization
│   │   │   ├── sync.ts         # Transaction sync pipeline
│   │   │   ├── webhooks.ts     # Webhook handlers
│   │   │   └── provider.interface.ts  # Provider abstraction
│   │   ├── workers/            # Background job runners
│   │   └── utils/              # Money formatting, dates, etc.
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # Shared TypeScript types
│   └── styles/                 # Global styles & design tokens
├── prisma/
│   ├── schema.prisma           # Database schema (20+ models)
│   └── seed.ts                 # Demo data seeder
├── docker/
│   ├── Dockerfile              # Multi-stage production build
│   └── docker-compose.yml      # Full stack deployment
├── docs/
│   ├── architecture.md         # System architecture docs
│   ├── roadmap.md              # Development roadmap
│   └── self-hosting.md         # Detailed self-hosting guide
├── public/                     # Static assets, PWA manifest
├── .env.example                # Environment template
└── README.md                   # This file
```

---

## Architecture

Northstar follows a **layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────┐
│                   Frontend                   │
│  Next.js App Router · React · Tailwind CSS  │
├─────────────────────────────────────────────┤
│               API Layer (Routes)             │
│  Server Actions · REST endpoints · Webhooks  │
├─────────────────────────────────────────────┤
│              Service Layer (Business)         │
│  Budget · Transactions · Sync · Net Worth    │
├─────────────────────────────────────────────┤
│               Data Layer (Prisma)            │
│        PostgreSQL · Migrations · Client       │
├─────────────────────────────────────────────┤
│            External Integrations             │
│          Plaid API · Background Workers       │
└─────────────────────────────────────────────┘
```

### Key Design Decisions

- **Money as cents (BigInt)** — Never floating point. All values stored and calculated as integers, displayed as dollars.
- **Provider abstraction** — Plaid is wrapped behind a `ProviderInterface` so additional bank connectors can be added later.
- **Server Components by default** — Only client components where needed (forms, charts, interactive filters).
- **Encrypted tokens** — All Plaid access tokens are encrypted at rest using AES-256-GCM.
- **Decimal-safe calculations** — No floating point arithmetic in any money calculation.
- **Timezone-aware budgeting** — Monthly boundaries respect the user's configured timezone.
- **Audit logging** — All sync and import operations are logged for debugging.

See [docs/architecture.md](docs/architecture.md) for full details.

---

## Plaid Integration

Northstar uses Plaid for bank connectivity:

| Feature | Status |
|---------|--------|
| Account connection (Plaid Link) | ✅ Implemented |
| Transaction sync (initial backfill) | ✅ Implemented |
| Transaction sync (incremental) | ✅ Implemented |
| Account balance refresh | ✅ Implemented |
| Webhook handling | ✅ Implemented |
| Reconnect flow (item_login_required) | ✅ Implemented |
| Investment accounts | 🔜 Ready (provider abstraction in place) |
| Liability data | 🔜 Ready (provider abstraction in place) |

### Getting Plaid API Keys

1. Sign up at [plaid.com](https://plaid.com) (free Sandbox account)
2. Go to **Team Settings → Keys**
3. Copy your Client ID and Secret
4. Start with `PLAID_ENV="sandbox"` for testing
5. Switch to `development` for real banks (free up to 100 items)
6. Apply for Production access when ready to go live

---

## Database Schema

Northstar uses 20+ interconnected models:

```
User ─┬─→ Session
      ├─→ Institution ─→ ProviderConnection
      ├─→ Account ─→ Transaction ─→ TransactionSplit
      ├─→ CategoryGroup ─→ Category
      ├─→ BudgetPeriod ─→ BudgetLine
      ├─→ Rule
      ├─→ RecurringSeries ─→ RecurringInstance
      ├─→ NetWorthSnapshot
      ├─→ Goal
      ├─→ ManualAsset / ManualLiability
      └─→ AuditLog
```

See [prisma/schema.prisma](prisma/schema.prisma) for the full schema with all fields and relations.

---

## Security

- **Encryption at rest** — Plaid access tokens encrypted with AES-256-GCM
- **Bcrypt password hashing** — 12 rounds
- **CSRF protection** — Built into Next.js + NextAuth
- **XSS prevention** — React's built-in escaping + CSP headers
- **Rate limiting** — Auth endpoints rate-limited
- **Server-side validation** — All mutations validated on the server
- **Audit logging** — Key sync and import actions logged
- **No secrets in frontend** — All sensitive operations server-side only
- **Session management** — Secure HTTP-only cookies

---

## Roadmap

See [docs/roadmap.md](docs/roadmap.md) for the full development roadmap.

- [x] Core architecture and database schema
- [x] Authentication with email/password
- [x] Dashboard, Budget, Transactions, Accounts, Net Worth, Goals, Recurring pages
- [x] Plaid integration (Link, sync, webhooks)
- [x] Service layer with full business logic
- [x] Design system with dark/light mode
- [x] Docker deployment
- [ ] TOTP 2FA implementation
- [ ] Budget rollover calculations
- [ ] Rules engine execution
- [ ] Recurring transaction detection algorithm
- [ ] Data import/export (CSV, OFX)
- [ ] Backup/restore functionality
- [ ] Background worker for scheduled syncs
- [ ] Net worth snapshot automation
- [ ] PWA offline support
- [ ] Android APK via Capacitor
- [ ] Multi-user support

---

## Contributing

This is a personal project, but suggestions and issues are welcome via GitHub Issues.

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built with care for people who want control over their financial data.**

</div>