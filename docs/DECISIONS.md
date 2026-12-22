# Engineering Decisions

Five choices that shaped how Prime Homes is built, edited, and operated.

## 1. Static-first delivery with Astro and Tailwind

**Problem:** A local builder website needs to load fast on mobile connections, stay easy to maintain on a small budget, and avoid unnecessary operational overhead.

**Approach:** Build with Astro 7 (`output: "static"`), Tailwind CSS v4, and `sharp` WebP generation, hosted on Cloudflare Pages. Only three small inline scripts run on the client (scroll reveals, header/mobile menu, and contact form submission).

**Why:** Removing a runtime server and database lowers cost, eliminates most web attack surface, and keeps page loads lightweight while giving full control over layout and typography (`Cormorant Garamond` and `Outfit`).

## 2. Sveltia CMS paired with Astro Content Collections

**Problem:** A non-technical co-founder needed to add projects, reorder photos, and update company copy without editing code or paying for a SaaS CMS.

**Approach:** Validate `projects` and `about` Markdown files with Zod schemas (`src/content.config.ts`) and mount Sveltia CMS at `/admin`. Set `media_folder` to the repo-root path (`/src/assets/...`) and `public_folder` to the file-relative path (`../../assets/...`), with `omit_empty_optional_fields: true`.

**Why:** Keeping content in Git versions every edit alongside code and fails the build if required fields break. Aligning repo-root uploads with file-relative links was necessary so Sveltia thumbnail previews and Astro ESM `image()` imports both resolve cleanly.

## 3. External Additions Worker instead of self-hosted OAuth

**Problem:** Initial self-hosted Cloudflare Pages Functions OAuth bridged GitHub popups, and callback hardening worked well, but narrowing scope to `public_repo` failed against the private repository. Giving a client a classic `repo` token grants far more access than editing a website requires.

**Approach:** Move CMS login to Sveltia CMS Additions (`auth_type: additions`) backed by an external Cloudflare Worker, and drop the unused `functions/api/*` endpoints from this repository.

**Why:** Scopes editor authentication separately from personal GitHub accounts and avoids maintaining custom OAuth callback code inside the site repository.

## 4. Scoped `COOP: unsafe-none` for `/admin/*`

**Problem:** Strict cross-origin opener isolation breaks popup-based `window.opener` messaging used during CMS sign-in.

**Approach:** Keep default headers site-wide in `public/_headers` and apply `Cross-Origin-Opener-Policy: unsafe-none` only under `/admin/*` (alongside `noindex, nofollow` and `no-store`).

**Why:** Fixes CMS authentication without weakening isolation on the public site.

## 5. Zero-dependency build verifier and deterministic project helpers

**Problem:** Broken internal links, missing SEO tags, or a client deleting a hardcoded project slug in the CMS could quietly break production builds.

**Approach:** Pair a custom Node script (`scripts/verify-build.mjs`) and `node:test` suites with GitHub Actions and Lighthouse CI. Add `src/utils/projects.ts` for consistent sorting, cyclic Next Project links, and fallback selection on `/services/design-planning`.

**Why:** Catches real regressions before deploy with zero extra runtime dependencies or heavy browser-test infrastructure.
