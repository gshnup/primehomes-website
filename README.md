# Prime Homes

End-to-end engineering and production delivery of a real commercial website, project portfolio, and Git-backed editorial CMS for **Prime Homes Builders & Developers** (Kannur, Kerala, India).

> **Portfolio Showcase Notice:** This sanitized public showcase documents a completed, live commercial client engagement (`primehomesknr.com`, production baseline `23903e1`) authorized by Prime Homes for portfolio presentation while keeping the original client repository private. Individual homeowner entries, business contact values, and live CMS authentication configs are sanitized. See [Ownership & Attribution](#11-ownership--attribution) and [PUBLICATION_MANIFEST.md](PUBLICATION_MANIFEST.md).

---

## 01. Visual Preview

![Prime Homes Homepage — Desktop](docs/screenshots/homepage-desktop.png)

> *Genuine captures from the sanitized showcase snapshot (`main`) and the client's authenticated Sveltia CMS (`Platinum Villas` editor with browser chrome cropped). Zero homeowner entries, tokens, or live Worker endpoints appear.*

| Mobile (`390x844`) | Portfolio Grid (`/projects`) |
| :---: | :---: |
| <img src="docs/screenshots/homepage-mobile.png" alt="Prime Homes Homepage — Mobile" width="240" /> | ![Prime Homes Portfolio Grid](docs/screenshots/projects-grid.png) |

| Project Case Study (`/projects/platinum-villas`) | About Page (`/about`) |
| :---: | :---: |
| ![Platinum Villas Case Study](docs/screenshots/project-detail.png) | ![Prime Homes About Page](docs/screenshots/about-page.png) |

| Editorial CMS (Authenticated `Platinum Villas` Editor, Browser Chrome Cropped) |
| :---: |
| ![Authenticated Sveltia CMS Editor and Live Preview](docs/screenshots/cms-engineering.png) |
| *Real capture from the client's authenticated Sveltia CMS workspace (`Platinum Villas` only — zero homeowner entries, browser bar/profile cropped; public showcase uses sanitized placeholder config and does not connect to the live CMS).* |

**Core Stack:** Astro `7.2.10` · Tailwind CSS `4.3.3` · TypeScript · Sveltia CMS `@0.271.2` · Cloudflare Pages · GitHub Actions · Lighthouse CI

---

## 02. Project Overview

Prime Homes Builders & Developers is an established residential and commercial construction firm in Kannur with more than a decade of delivery (`60+` homes). The business needed a credible, fast, mobile-first website that:

- Presents completed residential and commercial work with editorial clarity.
- Generates enquiries reliably for local families and NRI clients without heavy client-side frameworks.
- Allows a non-technical co-founder to update project entries, completion years, and company story independently — without a database or recurring CMS SaaS subscription.
- Operates with reproducible builds, automated quality checks, and safe Git-backed content updates.

I owned the project end to end across design implementation, frontend architecture, CMS engineering, cloud hosting setup, automated verification, security hardening, client onboarding, and post-launch delivery (September–November 2026; 49 commits across 3 merged pull requests on the original private production repository).

---

## 03. Product Features

- **Homepage (`/`):** Full-bleed hero with Ken Burns motion, business proof metrics (`60+` homes, `10+` years, `2` managing partners), four-step methodology (`Consult`, `Design`, `Build`, `Deliver`), and featured projects.
- **Dynamic Portfolio (`/projects` & `/projects/[slug]`):** Staggered 12-column editorial grid covering 11 projects; individual case studies with sticky metadata rail (`client`, `location`, `sector`, `year`, `scope`, `relatedService`), stats grid, Markdown narrative, `WIDE` gallery image flag support, and Next Project navigation.
- **Services (`/services` & `/services/design-planning`):** Overview of four capabilities (`Design & Planning`, `Residential Construction`, `Commercial & Multi-Storied`, `End-to-End Delivery`) and a dedicated Design & Planning page linked to a real project.
- **About & Leadership (`/about`):** Content-Layer-driven company story, mission/vision statements, founding partner profiles, core values, and editorial teasers to Team and Anniversary pages.
- **Team Showcase (`/team`):** 10-photo editorial gallery featuring site, engineering, and craftsmanship teams (delivered via PR #2).
- **10th Anniversary (`/anniversary`):** 12-photo milestone essay commemorating 2016–2026, including a cropped detail visual of the commemorative memento (delivered via PR #1 & #2).
- **Contact & Enquiry (`/contact`):** Web3Forms progressive-enhancement form (native HTML `POST` fallback + async `fetch` state handling), client-side validation, honeypot (`botcheck`), `aria-live` announcements, direct phone/email links, and Google Maps link.
- **Global Navigation & Utilities:** Scroll-aware transparent header (light/dark themes), accessible mobile dialog (`aria-modal`, focus trap, `Escape`), floating WhatsApp quick-contact CTA (`wa.me`), `prefers-reduced-motion` reveals, branded `404`, and `/certifications` redirect to `/about`.
- **Editorial Admin (`/admin`):** Sveltia CMS workspace mapped directly to the `projects` collection and `about` singleton.

---

## 04. Engineering Contributions

### Product & Frontend Engineering
Built a static-first Astro 7 + Tailwind CSS v4 + strict TypeScript application with modular layout/shell components, fluid `clamp()` typography (`Cormorant Garamond` + `Outfit`), a custom architectural color system, responsive `srcset` imagery processed at build time via `sharp`, and accessible interaction patterns (dialog focus trapping, reduced-motion handling, single `<h1>` per page).

### CMS & Content Systems
Migrated the About page from hardcoded markup into strict Zod-validated Astro Content Collections (`src/content.config.ts`) and integrated Sveltia CMS (`@0.271.2`) with editor-friendly labels, hints, sorting, filtering, 20 MB upload caps, filename slugification, and optional-field omission. Debugged asset-path resolution between repo-root `media_folder` and file-relative `public_folder` so CMS thumbnails work cleanly with Astro ESM imports. Verified end-to-end CRUD and media operations in a 12-commit QA cycle, followed by **live production adoption** — a non-technical co-founder independently authored 7 commits on production `master` updating completion years on 4 completed projects.

### Cloud & DevOps Engineering
Deployed static builds on **Cloudflare Pages** with Git-based feature branches and pull requests (`#1`, `#2`, `#3`), isolated Git worktree E2E testing, edge caching/security headers (`public/_headers`), and a **GitHub Actions CI quality gate** (`.github/workflows/ci-quality-gate.yml`) pinned to Node `22.12.0` in production (`24.18.0` in this snapshot) with `concurrency` cancellation, least-privilege `permissions: contents: read`, lockfile `npm ci`, deterministic post-build verification (`scripts/verify-build.mjs`), and Lighthouse CI (`.lighthouserc.json`).

### Performance, Quality & Security
Executed two documented local performance audits (self-correcting inline-JS reporting and identifying mobile `srcset` waste), hardened OAuth callback handling against CSRF/origin spoofing/XSS/popup hijacking before migrating to an external Cloudflare Worker, enforced scoped `COOP: unsafe-none` only on `/admin/*`, kept zero committed secrets across all 49 production commits, and completed targeted pre-release hardening in this snapshot (SRI on the CMS entry bundle, escaped CMS rendering, local-only Lighthouse output, hardened verifier + built-in Node regression tests, responsive portrait/gallery sizing).

### Commercial Delivery & Operations
Managed initial production launch, custom domain cutover (`primehomesknr.com`), mobile/SEO hardening fixes, ongoing feature additions (Platinum Villas, 10th Anniversary, Team Showcase), CMS onboarding, and post-launch maintenance planning.

---

## 05. System Architecture

```mermaid
flowchart LR
  Visitor["Site Visitor"] --> Edge["Cloudflare Pages\n(Static SSG + _headers)"]
  Visitor -->|"Native POST / fetch"| W3F["Web3Forms API\n(External)"]
  Visitor -->|"External links"| Social["WhatsApp / Maps / Social\n(External)"]

  Editor["Client Editor Browser"] --> Admin["/admin\nSveltia CMS 0.271.2"]
  Admin -->|"auth_type: additions"| Worker["CMS Additions Worker\n(External · out-of-repo)"]
  Worker -->|"Git commits"| GH["GitHub Repository\n(Private Prod Repo)"]

  Dev["Engineer"] -->|"Branches & PRs"| GH
  GH -->|"push / PR to master"| CI["GitHub Actions\nci-quality-gate.yml\nbuild · verify · lhci"]
  GH -.->|"Git-connected deploy\n(Dashboard external)"| Edge
```

External components (`Cloudflare Pages` dashboard config, `Web3Forms` account settings, and the `Sveltia CMS Additions Worker` source/secrets) are managed outside this repository and are clearly separated in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/SECURITY.md](docs/SECURITY.md).

---

## 06. Technology Stack

| Layer | Technologies |
| --- | --- |
| Application & SSG | Astro `7.2.10`, TypeScript (strict), Vite `8.2.2`, esbuild `0.28.2` |
| Styling & Typography | Tailwind CSS `4.3.3` (`@tailwindcss/vite`), Google Fonts (`Cormorant Garamond`, `Outfit`) |
| Media & Content | Astro Content Layer (`glob` + Zod), `sharp` `0.35.4` (WebP generation) |
| CMS & Auth Boundary | Sveltia CMS `@0.271.2`, external Cloudflare Worker (`auth_type: additions`) |
| Integrations | Web3Forms, WhatsApp (`wa.me`), Google Maps, `@astrojs/sitemap` `3.7.4` |
| Hosting & Edge | Cloudflare Pages, `public/_headers` |
| CI & QA | GitHub Actions (`Node 24.18.0` snapshot / `22.12.0` baseline), `scripts/verify-build.mjs`, `node:test`, Lighthouse CI (`@lhci/cli@0.14.x`) |

---

## 07. Engineering Decisions & Technical Challenges

| Challenge | Decision & Outcome |
| --- | --- |
| **Sveltia thumbnails vs. Astro ESM imports** | Aligned repo-root `media_folder` (`/src/assets/...`) with file-relative `public_folder` (`../../assets/...`) and enabled `omit_empty_optional_fields: true` so thumbnails render in CMS while satisfying Astro `image()` Zod validation. |
| **GitHub OAuth scope mismatch on private repo** | Hardened self-hosted Pages Functions callback handling (CSRF cookie, `TRUSTED_ORIGINS`, `serializeForScript`, strict `postMessage` handshake), then hit a `public_repo` scope mismatch on the private repo. Migrated production auth to a dedicated **Sveltia CMS Additions Worker** (`auth_type: additions`) so clients never receive broad repo-wide OAuth tokens. *(Legacy `functions/api/*` endpoints were removed in this snapshot.)* |
| **Admin popup isolation without weakening public pages** | Scoped `Cross-Origin-Opener-Policy: unsafe-none` strictly to `/admin/*` in `public/_headers`, keeping default isolation across public routes. |
| **CMS deletion breaking static builds** | Added `src/utils/projects.ts` deterministic sorting and null-guarded fallback resolution in `/services/design-planning` and `/projects/[slug]` so renaming or deleting entries in CMS cannot crash production builds *(snapshot hardening; not yet deployed to live `master`)*. |
| **Post-build integrity without heavy tooling** | Built `scripts/verify-build.mjs` (zero dependencies) checking required artifacts, `<title>`, `<meta name="description">`, and all internal links/`srcset` targets; hardened directory resolution and added `node:test` fixtures *(snapshot hardening)*. |
| **Mobile image payload over-fetching** | Follow-up CDP audit caught missing responsive `srcset` sizing; added natural-width-matched `widths`/`sizes` on primary heroes (production) and subsequently on founder portraits, galleries, and service cards (snapshot — eliminating `331 KiB` of responsive-image waste on `/about` in local lab checks). |

Full ADRs live in [docs/DECISIONS.md](docs/DECISIONS.md).

---

## 08. Quality & Performance Evidence

All metrics below specify their exact provenance — no live CrUX, uptime, or business-conversion metrics are fabricated:

- **Production Git-history evidence (`23903e1`):** 49 commits across 3 merged PRs; 12 automated CMS QA commits verifying CRUD/media/cleanup; 7 live client-authored CMS commits across `about` and 4 project entries.
- **Automated CI configuration (`.github/workflows/ci-quality-gate.yml`):** Configured for `push`/`pull_request` to `main` in this snapshot (Node `24.18.0`, `npm ci`, `npm test`, `npm run build`, `npm run verify`, `lhci autorun`; production baseline `23903e1` targeted `master` on Node `22.12.0` without `npm test`). Historical GitHub Actions pass/fail logs from the private repo are not republished here.
- **Local build verification (this snapshot):** `npm run build` compiled **21 static routes** and **286 WebP images**; `npm run verify` checked **945 internal links and assets across 20 HTML pages** (`0` errors).
- **Local regression tests (this snapshot, Node `24.18.0`):** `npm test` — `7/7` passing (`verify-build.mjs` path/directory/traversal/fixture tests + `src/utils/projects.ts` sorting/fallback tests).
- **Local Lighthouse CI lab results** (localhost static `dist/`, `numberOfRuns: 1`, **not live production CDN timings**; full comparison in [docs/QA_EVIDENCE.md](docs/QA_EVIDENCE.md)):

| Route | Baseline `23903e1` (Perf / A11y / BP / SEO) | Snapshot (Perf / A11y / BP / SEO) | Notes |
| --- | --- | --- | --- |
| `/` | `99` / `100` / `100` / `100` | `99` / `100` / `100` / `100` | `LCP 1.8 s`, `CLS 0`, `TBT 0 ms` |
| `/about` | `93` / `100` / `100` / `100` | `92` / `100` / `100` / `100` | `uses-responsive-images`: `331 KiB` → `0 KiB`; `LCP 3.2 s → 3.0 s`; 1-pt dip from single-run `TBT 140 ms` |
| `/projects` | `89` / `100` / `100` / `100` | `89` / `100` / `100` / `100` | `LCP 3.7 s`, `CLS 0`, `TBT 0 ms` (remaining responsive-image tuning documented) |
| `/contact` | `95` / `100` / `100` / `100` | `93` / `100` / `100` / `100` | `LCP 2.9 s`, `CLS 0`; 2-pt dip from single-run `TBT 150 ms` |

---

## 09. Local Development

Requires **Node.js `>=22.12.0`** (note: `npm test` imports a `.ts` helper directly and requires **Node `22.18+` / `24+`** for native type stripping).

```bash
npm ci
cp .env.example .env   # Optional locally; set PUBLIC_WEB3FORMS_KEY for live form POSTs
npm run dev            # Start local Astro dev server
npm run build          # Compile static site into ./dist/
npm run verify         # Verify required artifacts, metadata, and internal links/assets
npm test               # Run Node built-in regression tests (Node 22.18+ / 24+)
npm run preview        # Preview ./dist/ locally
```

The CMS backend configuration in `public/admin/config.yml` uses sanitized placeholders (`repo`, `branch`, `base_url`). **This public showcase snapshot does not connect to or provide access to the client's operational CMS.**

---

## 10. Documentation & Known Limitations

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System layers, content collections, routes, and external boundaries.
- [docs/CMS_GUIDE.md](docs/CMS_GUIDE.md) — Sveltia CMS architecture, schema mapping, editor workflow, and limitations.
- [docs/DEPLOYMENT_AND_OPS.md](docs/DEPLOYMENT_AND_OPS.md) — Hosting, env vars, CI gate, release workflow, and rollback.
- [docs/SECURITY.md](docs/SECURITY.md) — Security headers, OAuth evolution, SRI caveat, and external Worker review checklist.
- [docs/DECISIONS.md](docs/DECISIONS.md) — Key engineering decisions and lessons learned.
- [docs/QA_EVIDENCE.md](docs/QA_EVIDENCE.md) — Verification results, audit evolution, Lighthouse methodology, and CMS QA record.
- [PUBLICATION_MANIFEST.md](PUBLICATION_MANIFEST.md) — Publication eligibility, redactions, and pending approvals.

**Honest Scope & Limitations:**
- Delivered production `master` (`23903e1`) still contains unused legacy `functions/api/*` files, `set:html` on four plain-text `/about` fields, unhashed CDN script loading, and `temporary-public-storage` in `.lighthouserc.json`. Those fixes live in this snapshot and the private remediation branch — they are **not** claimed as deployed.
- This project intentionally does **not** use Kubernetes, Terraform, server databases, synthetic uptime monitoring, or a full Playwright E2E CI suite.
- Unfinished legal placeholder pages (`/privacy`, `/terms`) from the private production repo are omitted from this public snapshot so no incomplete legal drafts are published.
- Internal security configuration of the external CMS Additions Worker, Cloudflare Dashboard HSTS/env settings, and Web3Forms domain allowlist require external verification outside this repo.

---

## 11. Ownership & Attribution

No open-source license has been granted. See [LICENSE.NOTICE.md](LICENSE.NOTICE.md).

- **Engineering & Code Contributions:** Jishnu PP (`gshnup`). Published as an authorized portfolio showcase; no open-source redistribution license is granted.
- **Client Brand, Copy, Photography & Project Data:** Property of Prime Homes Builders & Developers (and respective homeowners/contributors where applicable). Not licensed for reuse without explicit written permission.
- **Third-Party Dependencies:** Governed by their respective open-source licenses (`package-lock.json`).
