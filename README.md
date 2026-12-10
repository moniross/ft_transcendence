_This project has been created as part of the 42 curriculum by ariyad, mait-you, mofouzi, muidbell._

# Eventra

## Description

**Eventra** is a containerized web application for discovering, organizing, moderating, and booking tickets for events. Served over HTTPS through an Nginx reverse proxy, it supports three roles (`USER`, `ORGANIZER`, `ADMIN`) and covers the full event lifecycle: creation, admin moderation, advanced search, free reservations, Stripe test-mode checkout, QR check-in, real-time seat inventory and notifications, multi-language support (`en`, `fr`, `ar` with RTL), and Prometheus/Grafana monitoring with automated PostgreSQL backups.

---

## Instructions

### Prerequisites

- **Docker Engine** `24+` & **Docker Compose** `v2.20+`
- **GNU Make** `3.81+` & **OpenSSL** `1.1+` / `3.x`
- **Node.js** `24+` & **npm** _(optional, for local typecheck)_
- **Google Chrome** _(latest stable)_

### Setup & Run

1. **Configure `.env`:**

    ```bash
    cp .env.example .env
    openssl rand -hex 32   # generate ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET, and GRAFANA_SECRET_KEY
    ```

    Fill in all values in `.env` (see [.env.example](.env.example)):
    - **Database:** `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASS`, `POSTGRES_DB`, `POSTGRES_EXPORTER_PASSWORD`, `DATABASE_URL` _(inside Docker Compose, `DATABASE_URL` must use host `postgres:5432`, not `localhost`, e.g. `postgresql://<user>:<pass>@postgres:5432/<db>`)_
    - **Seeded accounts:** `SEED_ADMIN_EMAIL`, `SEED_ORGANIZER_EMAIL`, `SEED_PASSWORD`
    - **Auth & OAuth:** `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CLIENT_REDIRECT_URI=https://localhost:8443/api/auth/google/callback`
    - **Origins:** `VITE_API_URL=https://localhost:8443`, `FRONTEND_URL=https://localhost:8443`
    - **Monitoring & Grafana:** `GRAFANA_ADMIN_USER`, `GRAFANA_ADMIN_PASSWORD`, `GRAFANA_SECRET_KEY`, plus optional overrides with Compose defaults: `PROMETHEUS_URL` (`http://prometheus:9090`), `GF_SERVER_ROOT_URL` (`https://localhost:8443/grafana/`), and `GRAFANA_ALERT_WEBHOOK_URL` (`http://nginx:8085/grafana-alerts`)
    - **Stripe (test mode):** `STRIPE_SECRET_KEY` (must start with `sk_test_`; leave `STRIPE_WEBHOOK_SECRET` empty in Docker — optional overrides: `STRIPE_WEBHOOK_SECRET_FILE`, `CHECKOUT_SWEEP_CUTOFF_MINUTES`, `CHECKOUT_SWEEP_CRON`)

2. **Start the stack (single command):**

    ```bash
    make
    ```

    `make` generates local TLS certificates (`./nginx/ssl/`), creates `./backups`, starts all containers, pushes the Prisma schema, and seeds demo data.

3. **Stripe webhooks (for paid checkout):** nothing to do. The `stripe-cli` container shares its `whsec_...` signing secret with the backend, which reads it when `STRIPE_WEBHOOK_SECRET` is empty. `STRIPE_SECRET_KEY` must be a test key (`sk_test_...`), otherwise paid checkout answers `503 PAYMENTS_NOT_CONFIGURED`. Test card: `4242 4242 4242 4242` (any future expiry and CVC); a declined card is `4000 0000 0000 9995`.

4. **Access & Seeded Accounts** _(password = `SEED_PASSWORD`)_:
    - **App:** `https://localhost:8443` (`http://localhost:8080` redirects to HTTPS)
    - **API:** `https://localhost:8443/api/` (`GET /api/health` is internal-only)
    - **Grafana:** `https://localhost:8443/grafana/` (`GRAFANA_ADMIN_USER` / `GRAFANA_ADMIN_PASSWORD`)
    - **Seeded accounts:** `SEED_ADMIN_EMAIL` (`ADMIN`) and `SEED_ORGANIZER_EMAIL` (`ORGANIZER`) — standard `USER` accounts can be created via Sign Up or Google OAuth.

### Common Commands

- `make` / `make up` — generate certs if needed and start all services
- `make down` / `make restart` / `make logs` / `make ps` — manage containers
- `make clean` — remove containers and volumes (`docker compose down -v`)
- `make fclean` — remove containers, volumes, images, and local TLS certs
- `npm --prefix frontend run typecheck` · `npm --prefix backend run typecheck`
- Backup & restore (via `db_maintenance`): `docker compose exec db_maintenance sh /scripts/backup.sh` · `docker compose exec db_maintenance sh /scripts/restore.sh <filename>.dump` ([scripts/backup.sh](scripts/backup.sh), [scripts/restore.sh](scripts/restore.sh))

---

## Team Information

All four team members contributed across the full stack (frontend, backend, and shared tooling) in addition to their assigned project roles:

| Member       | Role                                      | Responsibilities                                                                                                                                         |
| ------------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **mofouzi**  | Project Manager / Scrum Master, Developer | Sprint coordination & PR/audit tracking; full-stack Auth & Google OAuth 2.0, RBAC & Admin moderation, Event CRUD/lifecycle, Prisma ORM, Legal UI         |
| **mait-you** | Technical Lead, Developer                 | Architecture & code quality standards; full-stack User Profile & Organizer Applications, File uploads, Design System, Discover/Organizer UI, i18n/RTL    |
| **ariyad**   | Developer                                 | Full-stack WebSockets (Socket.IO), Notifications, Advanced search, Ticketing, QR check-in, Stripe Checkout, Edit Event UI                                |
| **muidbell** | Product Owner, Developer                  | Product vision, backlog & release validation; full-stack Admin Dashboard & System Status, Health checks, Docker/Nginx HTTPS, Prometheus/Grafana, Backups |

---

## Project Management

- **Organization:** Features were split by vertical ownership and tracked via GitHub Issues (including pre-evaluation audit `#180`).
- **Communication:** Discord for daily syncs and GitHub PR threads for technical reviews.

---

## Technical Stack

- **Frontend:** React 19, TypeScript 6, Vite 8, Tailwind CSS v4, HeroUI v3, React Router v7, TanStack React Query v5, Axios, i18next, Socket.IO Client, Zod v4, `@zxing/browser`, `qrcode.react` — chosen for strict end-to-end typing, fast HMR/production builds, declarative server-state caching, accessible UI primitives, and reliable i18n/QR support.
- **Backend:** Express 5, TypeScript 6 (Node.js 24), Prisma 7 (`@prisma/adapter-pg`), Socket.IO v4, Stripe SDK v23, Zod v4, `bcrypt`, `jsonwebtoken`, `multer`, `sharp`, `pdf-lib`, `node-cron` — chosen for lightweight modular REST/WebSocket handling, type-safe SQL transactions with Prisma, secure auth/media processing, and scheduled maintenance jobs.
- **Database & Infra:** PostgreSQL 16 (chosen for relational integrity, ACID transactions, row/advisory locks for seat booking, and composite/partial unique indexes), Docker Compose (single-command reproducible multi-container deployment), Nginx 1.30 (TLS 1.2/1.3 termination & WebSocket reverse proxy), Prometheus v3.16, Grafana 13.3, `postgres-exporter`, `blackbox-exporter` (open-source metrics collection, dashboards, and alerting), and `stripe-cli` (automatic local webhook forwarding).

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
| `users`                  | `id` (UUID PK), `google_id` (unique), `email` (unique), `hashed_password`, `display_name`, `avatar_path`, `user_lang` (`en`/`ar`/`fr`), `user_theme` (`light`/`dark`/`system`), `user_role` (`USER`/`ORGANIZER`/`ADMIN`), `refresh_token` (unique), `is_active`                                                 | 1:N with `events`, `tickets`, `notifications`, `organizer_applications`. Indexed on `(is_active, created_at, id)` and `(user_role, is_active, created_at)`. |
| `categories`             | `id` (UUID PK), `categorie_name` (unique), `categorie_desc`                                                                                                                                                                                                                                                     | 1:N with `events`.                                                                                                                                          |
| `events`                 | `id` (UUID PK), `title`, `event_desc`, `cover_path`, `start_date`, `end_date`, `event_location`, `event_capacity`, `remaining_tickets`, `price` (Decimal 10,2), `event_status` (`draft`/`pending`/`approved`/`published`/`rejected`/`suspended`/`completed`), `rejection_reason`, `organizer_id`, `category_id` | FK `organizer_id` → `users` (`CASCADE`), `category_id` → `categories`. Composite indexes for search/sort.                                                   |
| `tickets`                | `id` (UUID PK), `user_id`, `event_id`, `first_name`, `last_name`, `email`, `ticket_code` (unique), `stripe_session_id` (unique), `amount_paid`, `currency`, `status` (`active`/`pending`/`used`/`cancelled`), `checked_in_at`, `cancelled_at`                                                                   | FKs → `users` & `events` (`CASCADE`). Indexed on `(created_at)`, `(user_id, status, created_at, id)`, `(event_id, status)`.                                 |
| `notifications`          | `id` (UUID PK), `user_id`, `event_id?`, `type` (`booking`/`reminder`/`announcement`), `payload` (Json), `is_read`, `read_at`                                                                                                                                                                                    | FK `user_id` → `users` (`CASCADE`), `event_id` → `events`. Indexed on `(user_id, created_at, id)`.                                                          |
| `organizer_applications` | `id` (UUID PK), `user_id`, `reason`, `document_path`, `status` (`pending`/`approved`/`rejected`), `submitted_at`                                                                                                                                                                                                | FK `user_id` → `users` (`CASCADE`). Partial unique index on `(user_id) WHERE status <> 'rejected'`.                                                         |

---

## Features List

| Feature                                          | Owner(s)                        | Description                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authentication & Sessions**                    | `mofouzi`                       | Full-stack email/password auth (`bcrypt`), 15m JWT + DB-backed `httpOnly` refresh cookies, Axios refresh interceptors, live `is_active` & role checks, Login/Register UI, and Google OAuth 2.0 (`oauth_state` CSRF cookie, verified-email check, account linking).                                                   |
| **User Profile & Organizer Applications**        | `mait-you`                      | Full-stack profile & preferences management (language/theme), avatar uploads, and organizer application submission/review with validated private PDF verification documents.                                                                                                                                         |
| **RBAC & Admin Moderation**                      | `mofouzi`, `muidbell`           | `USER` / `ORGANIZER` / `ADMIN` route & ownership guards, user CRUD & role/status management (`ADMIN_PROTECTED` & self-action guards), event moderation (`mofouzi`), and full-stack Admin Dashboard overview & stats (`muidbell`).                                                                                    |
| **Event Management, Discovery & Lifecycle**      | `mofouzi`, `mait-you`, `ariyad` | Event CRUD, lifecycle (`draft` → `pending` → `approved` → `published` → `completed`, plus `rejected`/`suspended`/unpublish) & Create/My Events UI (`mofouzi`), Discover/Event Details & Organizer Dashboard (`mait-you`), and Edit Event UI (`ariyad`).                                                              |
| **Ticketing, Stripe & QR Check-In**              | `ariyad`                        | Full-stack free bookings, Stripe test-mode Checkout (cancel/resume, automatic webhook secret sharing, fulfilment verification with refund alerts, and cancelled/expired-checkout seat release sweep), concurrency-safe seat reservations, My Tickets & QR codes, cancellation, and organizer camera/manual check-in. |
| **Real-Time Updates & Notifications**            | `ariyad`                        | Full-stack Socket.IO rooms (`user:{id}`, `role:admin`, `event:{id}`), persistent & live notifications for create/update/delete actions (read / mark-all-read), live `event:inventory` seat counts, and `admin:refresh` updates.                                                                                      |
| **Advanced Search & Filtering**                  | `ariyad`                        | Full-stack multi-filter search (keyword, category, date, price, location), sorting, deterministic pagination, strict `400 VALIDATION_ERROR` validation, and URL query synchronization.                                                                                                                               |
| **Custom Design System & Themes**                | `mait-you`                      | Custom semantic design tokens, typography, icons, 10+ reusable UI components, and light/dark/system themes across the frontend.                                                                                                                                                                                      |
| **File Uploads & Media Management**              | `mait-you`                      | Full-stack client/server-validated image (`sharp`) and PDF (`pdf-lib`) uploads with preview, progress indicators, deletion, and access-controlled private organizer PDFs and event covers.                                                                                                                           |
| **Multi-Language (`en`/`fr`/`ar`) & Arabic RTL** | `mait-you`, `mofouzi`           | Complete 3-language `i18next` catalogs, language switcher, full Arabic RTL layout mirroring (`mait-you`), and localized backend API error codes & category translations (`mofouzi`).                                                                                                                                 |
| **Privacy Policy & Terms of Service**            | `mofouzi`                       | Footer-accessible, project-specific Privacy Policy and Terms of Service pages.                                                                                                                                                                                                                                       |
| **Monitoring, System Status & Backups**          | `muidbell`                      | Docker Compose HTTPS/WS stack, Prometheus/Grafana dashboards & alerting, Docker & API health checks, full-stack Admin System Status page, and daily `pg_dump` backups with verified restore script.                                                                                                                  |

---

## Modules

**Point calculation:** `4 Major (4 × 2 = 8 pts) + 10 Minor (10 × 1 = 10 pts) = 18 points` _(14 mandatory points + 4 bonus points, within the 5-point bonus cap)_.

| Module                                        | Type  | Pts | Owner(s)              | Justification                                                                                                          | Implementation Summary                                                                                           |
| --------------------------------------------- | ----- | --- | --------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Framework for frontend and backend            | Major | 2   | Shared                | Provides maintainable structure, type-safe APIs, and modular UI architecture for a multi-role app.                     | React 19 + Vite 8 frontend and Express 5 + TypeScript backend.                                                   |
| Real-time features (WebSockets)               | Major | 2   | `ariyad`              | Prevents stale seat availability during concurrent bookings and delivers instant moderation/booking feedback.          | Socket.IO rooms (`user:{id}`, `role:admin`, `event:{id}`), live inventory & notifications, reconnect handling.   |
| Advanced permissions system                   | Major | 2   | `mofouzi`             | Enforces clear separation between attendees (`USER`), event creators (`ORGANIZER`), and platform moderators (`ADMIN`). | RBAC middleware, ownership guards, user CRUD, role/status management, admin-protection guards, `ProtectedRoute`. |
| Monitoring with Prometheus and Grafana        | Major | 2   | `muidbell`            | Gives real-time visibility into API errors, latency, database health, and uptime across containerized services.        | Express, PostgreSQL & Blackbox exporters, custom Grafana dashboards, alert rules, secured Grafana login.         |
| ORM for the database                          | Minor | 1   | `mofouzi` / Shared    | Guarantees schema-to-code type safety, clean migrations, and safe transactional queries on PostgreSQL.                 | Prisma 7 ORM with typed relations, transactions, composite/partial indexes, and idempotent seeding.              |
| Complete notification system                  | Minor | 1   | `ariyad`              | Keeps users, organizers, and admins informed of bookings, event updates, moderation decisions, and deletions.          | Persistent + real-time notifications for create, update, and delete actions with read/mark-all-read state.       |
| Custom design system                          | Minor | 1   | `mait-you`            | Ensures visual consistency, reusable UI primitives, and clean light/dark/RTL theming across all pages.                 | Tokens, typography, icons, themes, and 10+ reusable UI components (`Alert`, `Button`, `Pagination`, etc.).       |
| Advanced search functionality                 | Minor | 1   | `ariyad`              | Essential for discovering events by keyword, category, date, price, and location with shareable URLs.                  | Keyword search, category/date/price/location filters, sorting, deterministic pagination, URL sync.               |
| File upload and management                    | Minor | 1   | `mait-you`            | Supports profile avatars, event covers, and confidential organizer verification PDFs safely.                           | Image & PDF uploads with client/server validation, `sharp`/`pdf-lib`, access control, preview, progress, delete. |
| Multiple languages (`en`, `fr`, `ar`)         | Minor | 1   | `mait-you`, `mofouzi` | Makes Eventra accessible to multilingual audiences across English, French, and Arabic speakers.                        | Complete 3-language `i18next` catalogs, language switcher, and localized API error codes.                        |
| Right-to-left (RTL) support                   | Minor | 1   | `mait-you`            | Delivers a native reading and navigation experience for Arabic users rather than plain text direction flips.           | Full Arabic RTL layout mirroring and seamless LTR/RTL switching.                                                 |
| Remote authentication with OAuth 2.0          | Minor | 1   | `mofouzi`             | Reduces onboarding friction with secure one-click Google sign-in alongside email/password accounts.                    | Google OAuth 2.0 with `oauth_state` CSRF cookie, verified-email check, and account linking/creation.             |
| Health check, status page, backups & recovery | Minor | 1   | `muidbell`            | Protects ticketing/event data against failures and exposes operational health to administrators.                       | Docker health checks, Admin System Status page, daily cron `pg_dump` backups, verified `scripts/restore.sh`.     |
| **Module of choice:** Stripe Payments         | Minor | 1   | `ariyad`              | Enables end-to-end paid event ticketing with verified payment webhooks and safe inventory locks.                       | Test-mode Stripe Checkout, webhook-confirmed fulfilment, seat reservation & expiry release sweep job.            |

### Justification for Module of Choice: Stripe Payments (Minor)

Paid ticketing is core to an event platform. Integrating Stripe Checkout in test mode addresses real concurrency and consistency challenges—per-user advisory locks, atomic seat decrements, raw-body webhook signature verification, idempotent fulfilment, amount and currency checks with refund alerts for unfulfillable payments, and automated seat release on cancelled, abandoned or expired checkouts—while staying scoped to a single provider and one-time ticket purchases (1-point Minor).

---

## Individual Contributions

- **`mofouzi`:** Initialized the Express/PostgreSQL backend, led backend TypeScript & Prisma 7 migration/seeding, and built full-stack JWT auth/sessions (including Login/Register UI & Axios interceptors), Google OAuth 2.0, RBAC middleware, event CRUD & moderation lifecycle (Create/My Events & Admin Users/Events UIs), Dashboard layout, Privacy Policy & Terms of Service pages, validation alignment, and localized API error/category translations. _Key challenges & solutions:_ prevented admin self-lockout and privilege escalation via `ADMIN_PROTECTED` and self-action guards; standardized backend error codes so the frontend maps them cleanly across `en`/`fr`/`ar`.
- **`mait-you`:** Set up the React/Vite/TypeScript frontend architecture & API client foundation, built the custom design system (10+ components & theme tokens), `en`/`fr`/`ar` i18n setup, full Arabic RTL mirroring, Discover/Event Details & Organizer Dashboard pages, and full-stack User Profile/preferences APIs, Organizer Applications, and image/PDF upload & management flows (validation, `sharp`/`pdf-lib`, preview, progress, deletion). _Key challenges & solutions:_ resolved design-token conflicts with HeroUI primitives across light/dark/RTL modes by mapping custom `--ds-*` tokens to HeroUI CSS variables (`heroui.css`) and logical layout rules; secured private organizer PDFs and unpublished event covers separately from public media using Express auth/ownership middleware (`authorizeApplicationPdf`, `authorizeEventCover`).
- **`ariyad`:** Built full-stack ticketing & QR check-in (database schema/transactions, atomic bookings, `remaining_tickets`, My Tickets & scanner UI), Stripe Checkout/webhooks/sweep job, Socket.IO real-time rooms/inventory/notifications (backend engine & frontend client), advanced search/filtering/URL-synced pagination, and the Organizer Edit Event page. _Key challenges & solutions:_ prevented ticket overselling and deadlocks under concurrent bookings using PostgreSQL advisory and row-level locks; kept Socket.IO rooms and React Query caches consistent across reconnects and role/token refreshes by renewing tokens before refetching the user and dispatching targeted query invalidations per notification action.
- **`muidbell`:** Built Docker Compose orchestration, `Makefile`, Nginx HTTPS/WS reverse proxy, Prometheus & Grafana monitoring/dashboards/alerts (including 30-day uptime & secured access), application/Docker health checks, full-stack Admin Dashboard overview & Admin System Status (statistics/health APIs and UI pages), and automated PostgreSQL backup/restore scripts. _Key challenges & solutions:_ eliminated Nginx startup crashes on service restarts via dynamic Docker DNS resolution; avoided false `0%` error rates when targets are down by guarding the Grafana dashboard 5xx error-rate panel with `up == 1` while Prometheus/Grafana alerts handle target downtime and no-data (`noDataState: Alerting`); and verified disaster recovery end-to-end with an isolated restore script (`scripts/restore.sh`).

---

## Resources

- **Docs:** [React](https://react.dev/), [Express 5](https://expressjs.com/), [Prisma](https://www.prisma.io/docs), [PostgreSQL 16](https://www.postgresql.org/docs/16/), [Socket.IO](https://socket.io/docs/v4/), [Stripe Checkout](https://docs.stripe.com/payments/checkout), [Tailwind CSS](https://tailwindcss.com/docs), [HeroUI](https://heroui.com/docs), [i18next](https://react.i18next.com/), [Prometheus](https://prometheus.io/docs/), [Grafana](https://grafana.com/docs/), [Nginx](https://nginx.org/en/docs/).
- **AI Usage:** AI assistants were used to learn new concepts, clarify technical topics, and review Pull Requests for potential bugs and edge cases. All code was tested and verified by the team.
