# Cloudflare Deployment Guide

This guide walks through deploying **To Be More Like Him** to Cloudflare with D1 and single-admin password authentication.

## Overview

The app deploys as a Cloudflare Worker with static assets (via OpenNext). You need:

- A D1 database for journal entries
- Admin credentials stored as Wrangler secrets
- A custom domain (recommended)

## 1. Install Wrangler and log in

```bash
npm install
npx wrangler login
```

## 2. Create Cloudflare resources

### D1 database

```bash
npx wrangler d1 create tobemorelikehim-db
```

Copy the `database_id` from the output into `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "tobemorelikehim-db"
database_id = "YOUR_DATABASE_ID_HERE"
migrations_dir = "migrations"
```

## 3. Run database migrations

```bash
npm run db:migrate:remote
```

Verify tables exist:

```bash
npx wrangler d1 execute tobemorelikehim-db --remote --command "SELECT name FROM sqlite_master WHERE type='table'"
```

## 4. Configure environment variables

Update `[vars]` in `wrangler.toml`:

```toml
[vars]
SITE_URL = "https://your-domain.com"
SITE_NAME = "To Be More Like Him"
SITE_DESCRIPTION = "A personal journal of faith, reflection, and growth."
ADMIN_PATH = "scriptorium"   # change to a non-obvious slug in production
ENABLE_ANALYTICS = "true"
ADMIN_USERNAME = "your-chosen-username"
```

## 5. Set admin secrets

Never commit passwords or session secrets. Store them with Wrangler:

```bash
# Generate a password hash first:
npm run auth:hash-password -- "your-secure-password"

# Then set secrets (paste the hash when prompted):
npx wrangler secret put ADMIN_PASSWORD_HASH
npx wrangler secret put SESSION_SECRET
```

For `SESSION_SECRET`, use a random 32+ character string:

```bash
# macOS/Linux:
openssl rand -hex 32

# PowerShell:
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

For local development, copy `.dev.vars.example` to `.dev.vars` and fill in the same values.

### How login works

1. Navigate to `https://your-domain.com/{ADMIN_PATH}/login`
2. Enter your username and password
3. The app verifies credentials against `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH`
4. On success, an HttpOnly session cookie is set (12-hour lifetime, signed with `SESSION_SECRET`)
5. Admin pages and API routes verify the session on every request

No third-party login providers are involved. Your identity is not shared with Google, Cloudflare Access, or any external auth service.

## 6. Deploy

```bash
npm run deploy
```

This runs `opennextjs-cloudflare build` then deploys the Worker + assets.

After deploy, Wrangler prints your `*.workers.dev` URL. Test the public site first, then the admin login page.

## 7. Custom domain

1. In the Cloudflare dashboard, open your Worker → **Settings** → **Domains & Routes**
2. Add your custom domain (e.g. `your-domain.com`)
3. Update `SITE_URL` in `wrangler.toml` and redeploy

## 8. Post-deploy checklist

- [ ] Public homepage loads published entries
- [ ] `/feed.xml` and `/sitemap.xml` return valid XML
- [ ] Search returns results for published content
- [ ] Admin login page loads at `/{ADMIN_PATH}/login`
- [ ] Login succeeds with your credentials; dashboard loads
- [ ] Sign out clears the session
- [ ] Creating and deleting entries works after login
- [ ] Service worker registers (check DevTools → Application)
- [ ] Dark mode toggles correctly
- [ ] CSP headers present (check DevTools → Network → Response headers)

## 9. Updating the site

```bash
git pull
npm install
npm run db:migrate:remote   # if new migrations exist
npm run deploy
```

## Troubleshooting

### "Unauthorized" on admin API

- Confirm you are signed in (session cookie present)
- Session expires after 12 hours — sign in again
- Check that `SESSION_SECRET` is set and has not changed since the cookie was issued

### "Invalid credentials" on login

- Verify `ADMIN_USERNAME` matches exactly (case-sensitive)
- Regenerate `ADMIN_PASSWORD_HASH` if you changed the password
- Check rate limiting — wait 15 minutes after 5 failed attempts

### "Admin login is not configured"

- Set `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET` in `.dev.vars` (local) or Wrangler secrets (production)

### D1 errors at runtime

- Run `npm run db:migrate:remote`
- Confirm `database_id` in `wrangler.toml` is correct

### Build failures (Serwist / Turbopack)

The project uses `next build --webpack` because Serwist requires webpack. Do not remove the `--webpack` flag from the build script.

## Optional: CI/CD with GitHub Actions

You can deploy on push using Wrangler in CI:

1. Create an API token with **Workers Scripts: Edit** and **D1: Edit**
2. Add `CLOUDFLARE_API_TOKEN` as a GitHub secret
3. Store `ADMIN_PASSWORD_HASH` and `SESSION_SECRET` as GitHub secrets and inject via Wrangler
4. Run `npm run deploy` in your workflow

See [Cloudflare Workers CI docs](https://developers.cloudflare.com/workers/ci-cd/) for details.
