# Northstar — Roadmap

## Completed ✅

- [x] Project scaffolding (Next.js 14, TypeScript, Tailwind, Prisma)
- [x] Database schema with all models
- [x] Design system (tokens, components, dark mode)
- [x] App shell layout (sidebar + mobile nav)
- [x] Auth (register, login, sessions)
- [x] All pages (dashboard, budget, transactions, accounts, net worth, goals, recurring, settings)
- [x] Docker setup (Dockerfile + docker-compose)
- [x] Demo seed data
- [x] Architecture docs

## In Progress 🔄

- [ ] Service layer for all business logic
- [ ] Plaid integration (Link, sync, webhooks)
- [ ] Real data fetching (replace demo data with Prisma queries)

## Next Up

### Phase 2 — Core Features
- [ ] Dashboard with live data from database
- [ ] Transaction CRUD (create, update, delete, categorize)
- [ ] Transaction search, filter, sort
- [ ] Bulk edit categories/payees
- [ ] Transaction splitting
- [ ] Budget page with live planned vs actual
- [ ] Month navigation for budget
- [ ] Account balance tracking
- [ ] Net worth calculations from account balances
- [ ] Category management CRUD

### Phase 3 — Advanced Features
- [ ] Plaid Link flow for connecting banks
- [ ] Plaid transaction sync (initial backfill + incremental)
- [ ] Plaid webhook handling
- [ ] Reconnect flow for stale connections
- [ ] Rules engine for auto-categorization
- [ ] Rollover budgeting
- [ ] Recurring transaction detection
- [ ] Goals linked to accounts/categories
- [ ] Onboarding wizard (4-step flow)
- [ ] Manual account management
- [ ] Transfer detection between own accounts

### Phase 4 — Polish & Production
- [ ] Loading states for all pages
- [ ] Empty states for first-time users
- [ ] Error boundaries and error states
- [ ] Sync status indicators
- [ ] Stale connection alerts
- [ ] Background workers (sync, snapshots, recurring detection)
- [ ] Import/export (CSV)
- [ ] Backup/restore
- [ ] 2FA/TOTP support
- [ ] Rate limiting on auth endpoints
- [ ] Audit logging
- [ ] Encryption for provider tokens at rest
- [ ] PWA manifest and service worker
- [ ] Tests for finance logic
- [ ] Tests for Plaid sync logic

## Future — Android APK via Capacitor

The frontend is designed to be wrappable with Capacitor for Android.

### Prerequisites Already Met
- ✅ Mobile-first responsive design
- ✅ No browser-only APIs that break in webview
- ✅ JWT-based auth (works in webview)
- ✅ PWA manifest ready
- ✅ No cross-origin dependencies

### Migration Steps
1. Install Capacitor: `npm install @capacitor/core @capacitor/cli`
2. Initialize: `npx cap init northstar com.northstar.app`
3. Add Android: `npx cap add android`
4. Configure webview to point to self-hosted URL
5. Build APK with Android Studio
6. Add biometric auth plugin for mobile login
7. Add push notification plugin for bill reminders

### Estimated Effort
- Basic Android wrapper: **2-3 days**
- Biometric login: **1 day**
- Push notifications: **1-2 days**
- Play Store preparation: **1 day**

## Future Ideas
- Multi-user support (currently single-user)
- Shared budgets between users
- Investment portfolio tracking
- Bill negotiation reminders
- Tax category tagging
- Year-end summary reports
- Currency conversion for multi-currency accounts
- Receipt photo attachment
- Mobile app (iOS via Capacitor)