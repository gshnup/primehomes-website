# Publication & Sanitization Record

Prepared under **Option B**: the original private production repository (`gshnup/primehomes`) remains private and untouched; this separate public repository (`gshnup/primehomes-website`) contains a fresh, sanitized portfolio snapshot authorized by Prime Homes Builders & Developers.

## Sanitization Applied

- **Original `.git` history excluded** — fresh `main` branch with zero personal commit emails, client CMS account handles, `cms-qa-*` disposable binaries, or historical Worker URLs.
- **`public/admin/config.yml`** — `repo`, `branch`, and `base_url` replaced with safe placeholders; example hints scrubbed of real client/locality names. This public repo cannot authenticate into or modify the client's live CMS.
- **10 homeowner projects anonymized** — slugs (`commercial-complex-01`, `residence-01`..`residence-09`), titles, asset filenames (also fixing the `wner-` typo), `client` frontmatter, and page/script references updated to neutral placeholders while keeping valid Zod schemas and routes.
- **Business contacts & tracking stripped** — email, phone numbers, WhatsApp number, street address, Google Maps query, and Instagram QR query parameters replaced with neutral placeholders (`contact@example.com`, `+91 00000 00001`/`00002`, `wa.me/910000000000`, `Office Address Placeholder`).
- **Unfinished legal placeholder pages omitted** — `privacy.astro` and `terms.astro` removed from the public snapshot (footer links updated cleanly); preserved in the private production repository.
- **Unreferenced & duplicate assets omitted** — 1 unreferenced leadership portrait and 4 exact SHA-256 duplicate files in `src/assets/services/*.jpg` omitted from this snapshot only.
- **Dead drafts & legacy auth removed** — `functions/api/auth.js`, `functions/api/callback.js`, `/api/*` header block, `_careers.astro`, `_team.astro`, `services/_slug.astro`, orphaned `src/content/services/design-planning.md`, and stale internal workbench docs excluded.
- **6 genuine screenshots included** — 5 local `dist/` captures + cropped authenticated Sveltia CMS `Platinum Villas` editor (`cms-engineering.png`). Zero homeowner entries, URL bars, profile avatars, or tokens visible.
- **Zero secrets or local clutter** — `.env`, `.dev.vars`, `scratch/`, `test-fixtures/`, `*.pdf`, `*.pptx`, and redesign artifacts excluded.

## Publication Classification Summary

| Item | Status in Public Showcase |
| --- | --- |
| Application source code, CI workflow, build verifier, tests, docs | **Cleared & included** (portfolio showcase; no permissive open-source license) |
| Prime Homes brand name, logo, approved project & studio visuals, 6 screenshots | **Cleared & included** (authorized by Prime Homes; third-party reuse prohibited) |
| Homeowner names & neighborhood details | **Anonymized** (`0` hits) |
| Business email, phone numbers, street address, tracking params | **Sanitized to placeholders** (`0` real hits) |
| Legal placeholder pages (`/privacy`, `/terms`) | **Omitted** from public snapshot |
| External CMS Additions Worker (source, tokens, allowlist, live hostname) | **Kept private** (`0` live URL hits; external security review remains separate from this showcase) |
| Original `.git` history, `.env`, `.dev.vars`, client decks, QA fixtures | **Kept private** (excluded) |

## Repository Metadata

- **Name:** `primehomes-website` (`main`)
- **Description:** `End-to-end commercial website engineering featuring Astro, a Git-backed CMS, Cloudflare Pages, automated quality gates and production operations.`
- **Topics:** `astro`, `tailwindcss`, `typescript`, `sveltia-cms`, `cloudflare-pages`, `github-actions`, `devops`, `web-development`
