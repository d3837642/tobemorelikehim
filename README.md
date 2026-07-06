# To Be More Like Him

A privacy-focused personal journal PWA built with Next.js, deployed on Cloudflare. The public site is a read-only, one-entry-at-a-time reading feed; a single administrator writes plain-text entries through a hidden admin area with username/password login — no third-party identity providers.

## Features

| Area | Capabilities |
|------|-------------|
| **Public site** | Read published entries in a focused, full-screen scrolling feed; full-text search; RSS feed; sitemap; dark mode |
| **PWA** | Installable app, service worker, offline caching for pages |
| **Admin (`/scriptorium` by default)** | Create, publish, and delete plain-text entries |
| **Security** | CSP + secure headers, input validation, rate limiting, minimal data retention |
| **Analytics** | Optional aggregate page-view counts only — no cookies, no third-party trackers, no visitor IDs |

There are **no** public accounts, comments, likes, reactions, or user profiles. Entries are plain text (no markdown formatting), and once created they can be deleted but not edited.

## Tech stack

- **Framework:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4
- **Deployment:** Cloudflare Workers/Pages via [`@opennextjs/cloudflare`](https://opennext.js.org/cloudflare)
- **Database:** Cloudflare D1 (SQLite) with FTS5 full-text search
- **Auth:** Single-admin username/password with bcrypt + signed session cookie (no OAuth, no Cloudflare Access)
- **PWA:** Serwist service worker
- **Fonts:** Self-hosted via `@fontsource` (Inter + Literata) — no third-party CDNs

## Project structure

```
src/
├── app/                    # Routes (App Router)
│   ├── page.tsx            # Public reading feed
│   ├── search/             # Full-text search UI
│   ├── scriptorium/        # Admin UI (internal path; see ADMIN_PATH)
│   ├── api/                # Route handlers (search, login/logout, analytics)
│   ├── feed.xml/           # RSS feed
│   └── sitemap.xml/        # Sitemap
├── components/             # Reusable UI (journal, admin, layout, PWA)
├── lib/
│   ├── admin/              # Server actions (create / delete entries)
│   ├── auth/               # Password verification + session cookies
│   ├── db/                 # D1 repository layer
│   ├── feeds/              # RSS + sitemap builders
│   └── validation/         # Zod schemas
├── middleware.ts           # Security headers + admin path rewrites
└── sw.ts                   # Service worker (Serwist)
migrations/                 # D1 SQL migrations
public/                     # Static assets, manifest, icons
wrangler.toml               # Cloudflare bindings
```

## Local development

You can run and test the full app on your machine **without a Cloudflare account** and **without deploying anything**. Local dev uses Wrangler’s embedded D1 database (stored under `.wrangler/` on your disk). Cloudflare setup is only needed when you are ready to go live — see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

### Prerequisites

- Node.js 20+
- npm

No Cloudflare account, domain, or API keys are required for local development.

### Setup

```bash
git clone https://github.com/d3837642/tobemorelikehim.git
cd tobemorelikehim
npm install
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` with your own values. **Never commit `.dev.vars`** — it is git-ignored. Generate your own admin password hash and session secret:

```bash
npm run auth:hash-password -- "your-secure-password"   # -> ADMIN_PASSWORD_HASH
openssl rand -hex 32                                    # -> SESSION_SECRET
```

### Database (local D1)

```bash
npm run db:migrate:local
```

### Seed sample content (optional)

```bash
npm run db:seed:local
```

This inserts one published journal entry so the public feed, search, and RSS are not empty on first run.

### Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Admin area:** Visit `http://localhost:3000/{ADMIN_PATH}/login` and sign in with the credentials you set in `.dev.vars`.

### Test on your phone (same Wi-Fi)

`localhost` only works on the computer running the dev server. On a phone, use your computer’s LAN IP instead.

```bash
npm run dev:mobile
```

This prints URLs like `http://192.168.1.42:3000` — open that on your phone (same Wi-Fi network). The project allows common private LAN ranges in dev so CSS/JS load correctly from a phone.

If your network uses an unusual subnet, allow your computer’s IP when starting dev:

```bash
DEV_ALLOWED_ORIGINS=192.168.50.123 npm run dev:mobile
```

Then restart the dev server. You may also need to allow port 3000 through your computer’s firewall.

### Quick local smoke test

With the dev server running:

```bash
npm run smoke:local
```

Set `SMOKE_ADMIN_USER` and `SMOKE_ADMIN_PASSWORD` if your `.dev.vars` credentials differ from the defaults used by the script (`admin` / `local-dev-password`).

### Preview with Cloudflare bindings (optional)

When you are ready to test the production Worker build locally (still no deploy):

```bash
npm run preview
```

This builds the app and runs it via Wrangler (default: [http://localhost:8788](http://localhost:8788)). A Cloudflare account is **not** required for this either — Wrangler uses local bindings. You only need to log in to Cloudflare (`npx wrangler login`) when you create remote D1 resources or deploy.

## Configuration

Environment variables are set in `.dev.vars` (local) and `wrangler.toml` `[vars]` / Wrangler secrets (production):

| Variable | Description |
|----------|-------------|
| `SITE_URL` | Canonical site URL (e.g. `https://example.com`) |
| `SITE_NAME` | Site title |
| `SITE_DESCRIPTION` | Tagline / meta description |
| `ADMIN_PATH` | Public URL segment for admin (choose a non-obvious slug) |
| `ENABLE_ANALYTICS` | `true` / `false` — aggregate page views only |
| `ADMIN_USERNAME` | Single administrator username (secret) |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the admin password (secret — never store plaintext) |
| `SESSION_SECRET` | Random string for signing session cookies (secret — 32+ chars) |

Keep `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET` out of source control. Locally they live in `.dev.vars`; in production use Wrangler secrets.

### Custom admin path

Set `ADMIN_PATH` to any URL-safe slug (e.g. `atrium`, `desk-7x2k`). Middleware rewrites `/{ADMIN_PATH}/*` to the internal routes and returns 404 if someone tries the internal path directly.

## Cloudflare deployment (when you are ready to go live)

Skip this section until local testing is done. You do not need Cloudflare configured to develop locally.

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the full step-by-step guide.

Quick deploy (after configuring `wrangler.toml` and setting secrets):

```bash
npm run db:migrate:remote
npm run deploy
```

## Admin authentication

The admin area uses a **single username and password** — no Google, no email OTP, no Cloudflare Access, no third-party identity providers.

1. Visit `https://yoursite.com/{ADMIN_PATH}/login`
2. Enter your username and password
3. On success, the app sets an HttpOnly session cookie (12-hour lifetime)
4. All admin pages and actions verify that cookie on every request

Passwords are stored as **bcrypt hashes** in environment secrets, never in D1 or source code. Login attempts are rate-limited.

## Security model

- **CSP** restricts scripts, styles, fonts, and connections to `'self'` only
- **Rate limiting** on login, search, analytics, and admin mutations (hashed IP buckets)
- **Input validation** via Zod on all inputs
- **Plain-text entries** — content is rendered as text, never interpreted as HTML/markdown
- **No third-party analytics** — optional first-party counters store `(path, date, count)` only

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Next.js dev server with webpack + local bindings |
| `npm run build` | Production build |
| `npm run preview` | Build + run on Wrangler locally |
| `npm run deploy` | Build + deploy to Cloudflare |
| `npm run db:migrate:local` | Apply D1 migrations locally |
| `npm run db:migrate:remote` | Apply D1 migrations to production |
| `npm run db:seed:local` | Insert a sample published entry into local D1 |
| `npm run dev:setup` | Install deps, migrate local D1, and seed sample content |
| `npm run smoke:local` | Smoke-test key routes against a running dev server |
| `npm run auth:hash-password` | Generate bcrypt hash for `ADMIN_PASSWORD_HASH` |

## License

Private project — all rights reserved unless otherwise noted.
