_This project has been created as part of the 42 curriculum by ariyad, mait-you, mofouzi, muidbell._

# Eventra

## Description

**Eventra** is a containerized web application for discovering, organizing, moderating, and booking tickets for events. Served over HTTPS through an Nginx reverse proxy, it supports three roles (`USER`, `ORGANIZER`, `ADMIN`) and covers the full event lifecycle: creation, admin moderation, advanced search, free reservations, Stripe test-mode checkout, QR check-in, real-time seat inventory and notifications, multi-language support (`en`, `fr`, `ar` with RTL), and Prometheus/Grafana monitoring with automated PostgreSQL backups.

---

## Instructions

### Prerequisites

- **Docker Engine** `24+` & **Docker Compose** `v2.20+`
- **GNU Make** `3.81+` & **OpenSSL** `1.1+` / `3.x`
- **Node.js** `24+` & **npm** _(optional, for local lint/typecheck/tests)_
- **Google Chrome** _(latest stable)_

### Setup & Run

1. **Configure `.env`:**

    ```bash
    cp .env.example .env
    openssl rand -hex 32   # generate ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET
    ```

    Fill in all values in `.env`: PostgreSQL credentials + `DATABASE_URL`, `SEED_PASSWORD`, JWT secrets, Google OAuth credentials (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CLIENT_REDIRECT_URI=https://localhost:8443/api/auth/google/callback`), `VITE_API_URL=https://localhost:8443`, `FRONTEND_URL=https://localhost:8443`, Grafana admin credentials, and Stripe test keys.

2. **Start the stack (single command):**

    ```bash
    make
    ```

    `make` generates local TLS certificates (`./nginx/ssl/`), creates `./backups`, starts all containers, pushes the Prisma schema, and seeds demo data.

3. **Stripe webhooks (for paid checkout):** nothing to do. The `stripe-cli` container shares its `whsec_...` signing secret with the backend, which reads it when `STRIPE_WEBHOOK_SECRET` is empty. `STRIPE_SECRET_KEY` must be a test key (`sk_test_...`), otherwise paid checkout answers `503 PAYMENTS_NOT_CONFIGURED`. Test card: `4242 4242 4242 4242` (any future expiry and CVC); a declined card is `4000 0000 0000 9995`.

4. **Access & Demo Accounts** _(password = `SEED_PASSWORD`)_:
    - **App:** `https://localhost:8443` (`http://localhost:8080` redirects to HTTPS)
    - **API:** `https://localhost:8443/api/` (`GET /api/health` is internal-only)
    - **Grafana:** `https://localhost:8443/grafana/` (`GRAFANA_ADMIN_USER` / `GRAFANA_ADMIN_PASSWORD`)
    - **Demo accounts:** `admin@email.com`, `organizer@email.com`, `user@email.com`

### Common Commands

- `make` / `make up` — generate certs if needed and start all services
- `make down` / `make restart` / `make logs` / `make ps` — manage containers
- `make clean` — remove containers and volumes (`docker compose down -v`)
- `make fclean` — remove containers, volumes, images, and local TLS certs
- `npm run lint` · `npm run format:check` · `npm --prefix backend test` · `npm --prefix frontend test`
- Backup & restore docs: [scripts/BACKUP.md](scripts/BACKUP.md), [scripts/RESTORE.md](scripts/RESTORE.md), [monitoring/README.md](monitoring/README.md)

---

## Team Information

| Member       | Role                           | Responsibilities                                                                        |
| ------------ | ------------------------------ | --------------------------------------------------------------------------------------- |
| **mofouzi**  | Project Manager / Scrum Master | Auth & JWT, Google OAuth 2.0, RBAC & Admin moderation, Event CRUD/lifecycle, Prisma ORM |
| **mait-you** | Technical Lead (Frontend/UI)   | Custom Design System, File uploads & management, i18n (`en`/`fr`/`ar`), Arabic RTL      |
| **ariyad**   | Full-Stack & Realtime Lead     | WebSockets (Socket.IO), Notifications, Advanced search, Ticketing, QR check-in, Stripe  |
| **muidbell** | Product Owner / DevOps Lead    | Docker Compose, Nginx HTTPS proxy, Prometheus & Grafana, Health/status page, Backups    |

---

## Project Management

- **Organization:** Features were split by vertical ownership and tracked via GitHub Issues (including pre-evaluation audit `#180`).
- **Workflow:** Feature/fix branches merge into `dev` via peer-reviewed Pull Requests (`main` holds release snapshots). Pre-commit hooks (`husky`, `lint-staged`, `secretlint`) and GitHub Actions enforce ESLint, Prettier, TypeScript checks, and Vitest.
- **Communication:** Discord for daily syncs and GitHub PR threads for technical reviews.

---

## Technical Stack

- **Frontend:** React 19, TypeScript 6, Vite 8, Tailwind CSS v4, HeroUI v3, React Router v7, TanStack React Query v5, Axios, i18next, Socket.IO Client, Zod v4, `@zxing/browser`, `qrcode.react` — chosen for strict typing, fast builds, declarative caching, and accessible UI primitives.
- **Backend:** Express 5, TypeScript 6 (Node.js 24), Prisma 7 (`@prisma/adapter-pg`), Socket.IO v4, Stripe SDK v23, Zod v4, `bcrypt`, `jsonwebtoken`, `multer`, `sharp`, `pdf-lib`, `node-cron` — chosen for modular REST/WebSocket handling, type-safe SQL transactions, and strict input/media validation.
- **Database & Infra:** PostgreSQL 16 (ACID transactions, row/advisory locks, composite & partial unique indexes), Docker Compose, Nginx 1.30 (TLS 1.2/1.3 & WS proxy), Prometheus v3.16, Grafana 13.3, `postgres-exporter`, `blackbox-exporter`, `stripe-cli`, Vitest.

---

## Database Schema

Defined in [backend/prisma/schema.prisma](backend/prisma/schema.prisma):

```mermaid
erDiagram
    users ||--o{ events : "organizes"
    categories ||--o{ events : "categorizes"
    users ||--o{ tickets : "books"
    events ||--o{ tickets : "issues"
    users ||--o{ notifications : "receives"
    events ||--o{ notifications : "references"
    users ||--o{ organizer_applications : "submits"
```

| Table                    | Key Fields & Types                                                                                                                                                                                                                                                                                              | Relations & Indexes                                                                                                                                         |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                  | `id` (UUID PK), `google_id` (unique), `email` (unique), `hashed_password`, `display_name`, `avatar_path`, `banner_path`, `user_lang` (`en`/`ar`/`fr`), `user_theme` (`light`/`dark`/`system`), `user_role` (`USER`/`ORGANIZER`/`ADMIN`), `refresh_token` (unique), `is_active`                                  | 1:N with `events`, `tickets`, `notifications`, `organizer_applications`. Indexed on `(is_active, created_at, id)` and `(user_role, is_active, created_at)`. |
| `categories`             | `id` (UUID PK), `categorie_name` (unique), `categorie_desc`                                                                                                                                                                                                                                                     | 1:N with `events`.                                                                                                                                          |
| `events`                 | `id` (UUID PK), `title`, `event_desc`, `cover_path`, `start_date`, `end_date`, `event_location`, `event_capacity`, `remaining_tickets`, `price` (Decimal 10,2), `event_status` (`draft`/`pending`/`approved`/`published`/`rejected`/`suspended`/`completed`), `rejection_reason`, `organizer_id`, `category_id` | FK `organizer_id` → `users` (`CASCADE`), `category_id` → `categories`. Composite indexes for search/sort.                                                   |
| `tickets`                | `id` (UUID PK), `user_id`, `event_id`, `first_name`, `last_name`, `email`, `ticket_code` (unique), `stripe_session_id` (unique), `amount_paid`, `currency`, `status` (`active`/`pending`/`used`/`cancelled`), `checked_in_at`, `cancelled_at`                                                                   | FKs → `users` & `events` (`CASCADE`). Indexed on `(created_at)`, `(user_id, status, created_at, id)`, `(event_id, status)`.                                 |
| `notifications`          | `id` (UUID PK), `user_id`, `event_id?`, `type` (`booking`/`reminder`/`announcement`), `payload` (Json), `is_read`, `read_at`                                                                                                                                                                                    | FK `user_id` → `users` (`CASCADE`), `event_id` → `events`. Indexed on `(user_id, created_at, id)`.                                                          |
| `organizer_applications` | `id` (UUID PK), `user_id`, `reason`, `document_path`, `status` (`pending`/`approved`/`rejected`), `submitted_at`                                                                                                                                                                                                | FK `user_id` → `users` (`CASCADE`). Partial unique index on `(user_id) WHERE status <> 'rejected'`.                                                         |

---

## Features List

- **Auth & RBAC:** Email/password auth (`bcrypt`), 15m JWT + rotating `httpOnly` refresh cookies, `is_active` checks, Google OAuth 2.0 (`oauth_state` CSRF cookie), and `USER`/`ORGANIZER`/`ADMIN` route & ownership guards.
- **Events & Moderation:** Organizer CRUD + lifecycle (`draft` → `pending` → `approved` → `published` → `completed`, plus `rejected`/`suspended`/`unpublish`); admin approval, rejection with reason, suspension, restoration, and deletion restricted to non-live `draft`, `rejected`, `suspended`, and `completed` events (live events must be suspended/unpublished first; `pending` submissions must be rejected first).
- **Ticketing, Stripe & QR Check-In:** Free bookings, Stripe test-mode Checkout with webhook fulfilment and expired-checkout sweep, concurrency-safe seat reservations, QR tickets, cancellation, and organizer camera/manual check-in.
- **Realtime, Notifications & Search:** Socket.IO live notifications (create/update/delete), live `event:inventory` seat counts, `admin:refresh` updates, multi-filter/sort/paginated search with strict `400 VALIDATION_ERROR` validation and URL sync.
- **UI, Uploads, i18n/RTL & Ops:** Custom design system (10+ components, light/dark themes), validated image/PDF uploads with preview, progress, access control & deletion, `en`/`fr`/`ar` + Arabic RTL, Privacy/Terms pages, Prometheus/Grafana monitoring, admin status page, and automated backups/restore.

---

## Modules

**Point calculation:** `4 Major (8 pts) + 10 Minor (10 pts) = 18 points` _(14 required + 4 bonus, cap 5 bonus)_.

| Module                                        | Type  | Pts | Owner(s)              | Implementation Summary                                                                                           |
| --------------------------------------------- | ----- | --- | --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Framework for frontend and backend            | Major | 2   | Shared                | React 19 + Vite 8 frontend and Express 5 + TypeScript backend.                                                   |
| Real-time features (WebSockets)               | Major | 2   | `ariyad`              | Socket.IO rooms (`user:{id}`, `role:admin`, `event:{id}`), live inventory & notifications, reconnect handling.   |
| Advanced permissions system                   | Major | 2   | `mofouzi`             | RBAC middleware, ownership guards, user CRUD, role/status management, admin-protection guards, `ProtectedRoute`. |
| Monitoring with Prometheus and Grafana        | Major | 2   | `muidbell`            | Express, PostgreSQL & Blackbox exporters, custom Grafana dashboards, alert rules, secured Grafana login.         |
| ORM for the database                          | Minor | 1   | `mofouzi` / Shared    | Prisma 7 ORM with typed relations, transactions, composite/partial indexes, and idempotent seeding.              |
| Complete notification system                  | Minor | 1   | `ariyad`              | Persistent + real-time notifications for create, update, and delete actions with read/mark-all-read state.       |
| Custom design system                          | Minor | 1   | `mait-you`            | Tokens, typography, icons, themes, and 10+ reusable UI components (`Alert`, `Button`, `Pagination`, etc.).       |
| Advanced search functionality                 | Minor | 1   | `ariyad`              | Keyword search, category/date/price/location filters, sorting, deterministic pagination, URL sync.               |
| File upload and management                    | Minor | 1   | `mait-you`            | Image & PDF uploads with client/server validation, `sharp`/`pdf-lib`, access control, preview, progress, delete. |
| Multiple languages (`en`, `fr`, `ar`)         | Minor | 1   | `mait-you`, `mofouzi` | Complete 3-language `i18next` catalogs, language switcher, and localized API error codes.                        |
| Right-to-left (RTL) support                   | Minor | 1   | `mait-you`            | Full Arabic RTL layout mirroring and seamless LTR/RTL switching.                                                 |
| Remote authentication with OAuth 2.0          | Minor | 1   | `mofouzi`             | Google OAuth 2.0 with `oauth_state` CSRF cookie, verified-email check, and account linking/creation.             |
| Health check, status page, backups & recovery | Minor | 1   | `muidbell`            | Docker health checks, Admin System Status page, daily cron `pg_dump` backups, verified `scripts/restore.sh`.     |
| **Module of choice:** Stripe Payments         | Minor | 1   | `ariyad`              | Test-mode Stripe Checkout, webhook-confirmed fulfilment, seat reservation, cancel & expiry release.              |

### Justification for Module of Choice: Stripe Payments (Minor)

Paid ticketing is core to an event platform. Integrating Stripe Checkout in test mode addresses real concurrency and consistency challenges—per-user advisory locks, atomic seat decrements, raw-body webhook signature verification, idempotent fulfilment, amount and currency checks with refund alerts for unfulfillable payments, and automated seat release on cancelled, abandoned or expired checkouts—while staying scoped to a single provider and one-time ticket purchases (1-point Minor).

---

## Individual Contributions

- **`mofouzi`:** Built JWT auth/sessions, Google OAuth 2.0, RBAC middleware, event CRUD & moderation lifecycle, admin user/event/application APIs & pages, Prisma migration/seeding, legal pages, and localized API errors. _Key challenges:_ preventing admin self-lockout/privilege escalation (`ADMIN_PROTECTED` / self-action guards), enforcing strict event state transitions & non-live deletion across routes, and mapping backend error codes cleanly across `en`/`fr`/`ar`.
- **`mait-you`:** Built the frontend architecture, custom design system (10+ components & theme tokens), image/PDF upload & management flows (validation, `sharp`/`pdf-lib`, preview, progress, deletion), `en`/`fr`/`ar` i18n setup, and full Arabic RTL mirroring. _Key challenges:_ aligning design tokens with HeroUI primitives across light/dark/RTL modes and securing private organizer PDFs separately from public media.
- **`ariyad`:** Built Socket.IO real-time rooms/inventory/notifications, complete notification persistence & UI, advanced search/filtering/URL-synced pagination, ticketing & QR check-in, and Stripe Checkout/webhooks/cancel endpoint/sweep job. _Key challenges:_ preventing ticket overselling and deadlocks with PostgreSQL advisory/row locks and keeping Socket.IO rooms + React Query caches consistent across reconnects and token refreshes.
- **`muidbell`:** Built Docker Compose orchestration, `Makefile`, Nginx HTTPS/WS reverse proxy, Prometheus & Grafana monitoring/dashboards/alerts, health checks, Admin System Status page, and automated backup/restore scripts. _Key challenges:_ preventing Nginx startup crashes with dynamic Docker DNS resolution, avoiding false `0%` error rates when services are down, and validating backups via an isolated restore script (`scripts/restore.sh`).

---

## Resources

- **Docs:** [React](https://react.dev/), [Express 5](https://expressjs.com/), [Prisma](https://www.prisma.io/docs), [PostgreSQL 16](https://www.postgresql.org/docs/16/), [Socket.IO](https://socket.io/docs/v4/), [Stripe Checkout](https://docs.stripe.com/payments/checkout), [Tailwind CSS](https://tailwindcss.com/docs), [HeroUI](https://heroui.com/docs), [i18next](https://react.i18next.com/), [Prometheus](https://prometheus.io/docs/), [Grafana](https://grafana.com/docs/), [Nginx](https://nginx.org/en/docs/).
- **AI Usage:** AI assistants were used to learn new concepts, clarify technical topics, and support PR reviews by identifying potential bugs and edge cases. All code and documentation were reviewed, tested, and verified by the team.
