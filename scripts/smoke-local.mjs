#!/usr/bin/env node
/**
 * Quick smoke test for local dev. Requires the dev server to be running.
 *
 * Usage:
 *   npm run dev          # in another terminal
 *   npm run smoke:local
 *
 * Optional env:
 *   SMOKE_BASE_URL=http://localhost:3000
 *   SMOKE_ADMIN_USER=admin
 *   SMOKE_ADMIN_PASSWORD=your-password
 */

const baseUrl = (process.env.SMOKE_BASE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);
const adminUser = process.env.SMOKE_ADMIN_USER ?? "admin";
const adminPassword = process.env.SMOKE_ADMIN_PASSWORD ?? "local-dev-password";

const checks = [];

function pass(name, detail = "") {
  checks.push({ name, ok: true, detail });
  console.log(`✓ ${name}${detail ? ` — ${detail}` : ""}`);
}

function fail(name, detail = "") {
  checks.push({ name, ok: false, detail });
  console.error(`✗ ${name}${detail ? ` — ${detail}` : ""}`);
}

async function expectStatus(url, status, init) {
  const response = await fetch(url, init);
  if (response.status !== status) {
    throw new Error(`expected ${status}, got ${response.status}`);
  }
  return response;
}

async function main() {
  console.log(`Smoke testing ${baseUrl}\n`);

  try {
    const home = await fetch(`${baseUrl}/`);
    if (!home.ok) throw new Error(`homepage returned ${home.status}`);
    const homeHtml = await home.text();
    if (!homeHtml.includes("On becoming slower")) {
      throw new Error("homepage missing seeded entry title");
    }
    pass("Public homepage", "seeded entry visible");
  } catch (error) {
    fail("Public homepage", error instanceof Error ? error.message : String(error));
  }

  try {
    const search = await fetch(`${baseUrl}/api/search?q=patience`);
    if (!search.ok) throw new Error(`search returned ${search.status}`);
    const data = await search.json();
    if (!Array.isArray(data.results) || data.results.length === 0) {
      throw new Error("search returned no results");
    }
    pass("Search API", `${data.results.length} result(s)`);
  } catch (error) {
    fail("Search API", error instanceof Error ? error.message : String(error));
  }

  try {
    const feed = await fetch(`${baseUrl}/feed.xml`);
    if (!feed.ok) throw new Error(`feed returned ${feed.status}`);
    const xml = await feed.text();
    if (!xml.includes("<rss")) throw new Error("feed is not RSS XML");
    pass("RSS feed");
  } catch (error) {
    fail("RSS feed", error instanceof Error ? error.message : String(error));
  }

  try {
    const sitemap = await fetch(`${baseUrl}/sitemap.xml`);
    if (!sitemap.ok) throw new Error(`sitemap returned ${sitemap.status}`);
    const xml = await sitemap.text();
    if (!xml.includes("<urlset")) throw new Error("sitemap is not valid XML");
    pass("Sitemap");
  } catch (error) {
    fail("Sitemap", error instanceof Error ? error.message : String(error));
  }

  try {
    await expectStatus(`${baseUrl}/scriptorium/login`, 200);
    pass("Admin login page");
  } catch (error) {
    fail("Admin login page", error instanceof Error ? error.message : String(error));
  }

  try {
    const login = await fetch(`${baseUrl}/api/scriptorium/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: adminUser,
        password: adminPassword,
      }),
      redirect: "manual",
    });

    if (login.status !== 303) {
      throw new Error(`login returned ${login.status}`);
    }

    const cookie = login.headers.get("set-cookie");
    if (!cookie?.includes("tbmlh_session=")) {
      throw new Error("login did not set session cookie");
    }

    const session = cookie.split(";")[0];
    const admin = await fetch(`${baseUrl}/scriptorium/`, {
      headers: { cookie: session },
      redirect: "follow",
    });

    if (!admin.ok) {
      throw new Error(`admin dashboard returned ${admin.status}`);
    }

    pass("Admin login + dashboard");
  } catch (error) {
    fail(
      "Admin login + dashboard",
      error instanceof Error ? error.message : String(error),
    );
  }

  const failed = checks.filter((check) => !check.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);

  if (failed.length > 0) {
    console.error(
      "\nTip: run `npm run dev` and ensure `.dev.vars` exists with admin credentials.",
    );
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
