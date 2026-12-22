# Prime Homes Website

Commercial website, project portfolio, and Git-backed CMS built for Prime Homes Builders & Developers in Kannur, Kerala.

Live site: [primehomesknr.com](https://primehomesknr.com) (personal contacts, homeowner names, and live CMS authentication settings are sanitized in this public repository; see [NOTICE.md](NOTICE.md)).

![Prime Homes homepage on desktop](docs/screenshots/homepage-desktop.png)

| Mobile (`390x844`) | Projects Portfolio (`/projects`) |
| :---: | :---: |
| <img src="docs/screenshots/homepage-mobile.png" alt="Prime Homes homepage on a mobile viewport" width="220" /> | ![Prime Homes projects portfolio grid](docs/screenshots/projects-grid.png) |

| Project Detail (`/projects/platinum-villas`) | About Page (`/about`) |
| :---: | :---: |
| ![Platinum Villas project detail page](docs/screenshots/project-detail.png) | ![Prime Homes about page](docs/screenshots/about-page.png) |

![Sveltia CMS split-pane editor for Platinum Villas](docs/screenshots/cms-engineering.png)

*Screenshots of the site come from a local static build with placeholder data. The CMS image is cropped from the live Sveltia editor for Platinum Villas; this public repository uses placeholder CMS config and does not connect to the client's backend.*

## Overview

Prime Homes is a residential and commercial builder in Kannur with over a decade of work and 60+ delivered homes. They needed a fast, mobile-first website to showcase completed projects, collect inquiries reliably, and let a non-technical co-founder update projects and company copy without running a database or paying for a SaaS CMS.

I handled the project end to end from September to November 2026: frontend architecture, responsive UI, content modeling, Sveltia CMS integration, Cloudflare Pages hosting, CI checks, security fixes, client onboarding, and post-launch updates.

## Website Features

- **Homepage (`/`):** Hero with project imagery and CTAs, company proof points, four-step build process (`Consult`, `Design`, `Build`, `Deliver`), and featured projects.
- **Projects (`/projects`, `/projects/[slug]`):** Responsive editorial grid of 11 residential and commercial entries, plus individual case-study pages with a Ken Burns hero, metadata rail, stats, Markdown narrative, gallery layout (`WIDE` flag support), and cyclic Next Project navigation.
- **Services (`/services`, `/services/design-planning`):** Overview of four core services and a dedicated Design & Planning page linked to a project entry.
- **About, Team & Anniversary (`/about`, `/team`, `/anniversary`):** CMS-managed company story, leadership profiles, and values, plus a 10-photo team showcase and a 12-photo 10th-anniversary gallery.
- **Contact (`/contact`):** Web3Forms inquiry form with native HTML `POST` fallback, async `fetch` state handling, validation, honeypot (`botcheck`), `aria-live` error feedback, and Google Maps link.
- **Navigation & Utilities:** Scroll-aware light/dark header, focus-trapped mobile dialog (`Escape` support), floating WhatsApp link, branded `404`, and `/certifications` redirect to `/about`.
- **Admin (`/admin`):** Sveltia CMS interface for editing projects and the About page.

## Engineering Contributions

- **Frontend & UI:** Built a static-first Astro and Tailwind CSS site in strict TypeScript using modular layouts, fluid `clamp()` typography (`Cormorant Garamond` and `Outfit`), build-time WebP generation via `sharp`, responsive `srcset` sizing, and `prefers-reduced-motion` support.
- **CMS & Content Modeling:** Moved company copy into Zod-validated Astro Content Collections (`src/content.config.ts`) and wired Sveltia CMS (`@0.271.2`) directly to those Markdown files with editor-friendly labels, filters, upload limits, and slugified filenames.
- **Cloud & DevOps:** Hosted on Cloudflare Pages with Git feature branches and pull requests, edge caching and security headers (`public/_headers`), a GitHub Actions quality gate, a zero-dependency build verifier (`scripts/verify-build.mjs`), built-in Node regression tests, and Lighthouse CI.
- **Security & Performance:** Hardened OAuth popup handling before switching to an external Additions Worker, scoped `COOP: unsafe-none` to `/admin/*`, added SHA-384 Subresource Integrity to the CMS entry bundle, replaced raw `set:html` on plain-text About fields with escaped interpolation, and trimmed oversized mobile image payloads.
- **Delivery & Operations:** Managed launch, custom domain cutover, SEO/mobile fixes, client CMS onboarding, and ongoing content updates.

## CMS Architecture & Client Adoption

Editors manage content at `/admin` through Sveltia CMS, which commits changes back to Git as Markdown and triggers a site rebuild. Two collections are exposed: a multi-entry `projects` folder (`src/content/projects/*.md`) and the `about` singleton (`src/content/about/index.md`).

The main integration snag was media path resolution: Astro's `image()` Zod helper expects paths relative to each Markdown file (`../../assets/...`), while Sveltia uploads relative to the repo root (`/src/assets/...`). Pairing those two settings with `omit_empty_optional_fields: true` fixed thumbnail previews without breaking builds.

After launch, a non-technical co-founder used the live CMS directly to test About page edits and update completion years across four completed projects. See [docs/CMS_GUIDE.md](docs/CMS_GUIDE.md) for schema details and limitations.

## Cloud & DevOps

Hosting runs on Cloudflare Pages, connected to Git for builds and deployments. Pull requests and pushes to `main` trigger [`.github/workflows/ci-quality-gate.yml`](.github/workflows/ci-quality-gate.yml) with `concurrency` cancellation and read-only `contents` permissions:

1. `npm ci` (lockfile install on Node `24.18.0`)
2. `npm test` (Node built-in test runner for verifier and project-ordering helpers)
3. `npm run build` (static Astro compile into `./dist`)
4. `npm run verify` (checks required files, `<title>`, meta descriptions, internal links, and `srcset` targets)
5. `npx @lhci/cli@0.14.x autorun` (SEO `>= 0.9` error; Accessibility and Best Practices `>= 0.9` warn; local filesystem report output)

This repo runs automated quality checks, not a full custom CD pipeline — Cloudflare dashboard configuration (build overrides, DNS/TLS, environment variables, HSTS) and the external CMS Worker live outside this repository. There is no Kubernetes, Terraform, uptime monitoring, or error-tracking SDK.

## Architecture

```mermaid
flowchart LR
  Visitor["Visitor"] --> Edge["Cloudflare Pages\n(Static SSG + _headers)"]
  Visitor -->|"POST / fetch"| W3F["Web3Forms API"]
  Visitor --> External["WhatsApp / Maps / Social"]

  Editor["Client Editor"] --> Admin["/admin\nSveltia CMS"]
  Admin -->|"auth_type: additions"| Worker["CMS Additions Worker\n(External)"]
  Worker -->|"Git commits"| GH["GitHub Repository"]

  Dev["Engineer"] -->|"Branches & PRs"| GH
  GH -->|"push / PR"| CI["GitHub Actions\nci-quality-gate.yml"]
  GH -.->|"Git-connected deploy"| Edge
```

## Tech Stack

| Layer | Tools |
| --- | --- |
| Framework & Build | Astro `7.2.10`, TypeScript (strict), Vite `8.2.2`, esbuild `0.28.2` |
| Styling & Fonts | Tailwind CSS `4.3.3` (`@tailwindcss/vite`), `Cormorant Garamond`, `Outfit` |
| Content & Media | Astro Content Layer (`glob` + Zod), `sharp` `0.35.4` (WebP) |
| CMS & Auth | Sveltia CMS `@0.271.2`, external Cloudflare Worker (`auth_type: additions`) |
| Integrations | Web3Forms, WhatsApp (`wa.me`), Google Maps, `@astrojs/sitemap` `3.7.4` |
| Hosting & CI | Cloudflare Pages, `public/_headers`, GitHub Actions, `node:test`, Lighthouse CI (`@lhci/cli@0.14.x`) |

## Key Engineering Decisions

- **Static-first output:** Shipping pre-rendered HTML and WebP images avoids a database, runtime server maintenance, and most web attack surface; only three small inline UI scripts ship to visitors.
- **External Additions Worker for CMS auth:** Initial self-hosted Pages Functions OAuth hit a `public_repo` scope conflict on the private repository, so auth moved to a dedicated Additions Worker to avoid handing editors broad GitHub repo tokens.
- **Scoped `COOP: unsafe-none`:** Applied only to `/admin/*` in `public/_headers` so CMS popup messaging keeps working without relaxing isolation on public pages.
- **Deterministic project helpers and build verifier:** `src/utils/projects.ts` keeps portfolio ordering stable and prevents deleted CMS slugs from breaking `/services/design-planning`, while `scripts/verify-build.mjs` catches missing pages or broken assets before deploy.

More detail is in [docs/DECISIONS.md](docs/DECISIONS.md).

## Local Setup

Requires Node.js `>=22.12.0` (`npm test` imports a `.ts` helper directly and needs Node `22.18+` or `24+`).

```bash
npm ci
cp .env.example .env   # Optional; add PUBLIC_WEB3FORMS_KEY to test live form submits
npm run dev            # Local dev server
npm test               # Regression tests (verify-build + project helpers)
npm run build          # Static build to ./dist/
npm run verify         # Check artifacts, metadata, internal links, and srcset targets
npm run preview        # Serve ./dist/ locally
```

The placeholders in `public/admin/config.yml` intentionally do not grant access to the live CMS backend.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Application layers, content collections, and external boundaries.
- [docs/CMS_GUIDE.md](docs/CMS_GUIDE.md) — Sveltia CMS configuration, media path setup, editor workflow, and limitations.
- [docs/DEPLOYMENT_AND_OPS.md](docs/DEPLOYMENT_AND_OPS.md) — Hosting, environment variables, CI workflow, rollback, and maintenance.
- [docs/SECURITY.md](docs/SECURITY.md) — Headers, OAuth evolution, SRI caveat, secret handling, and external Worker review items.
- [docs/DECISIONS.md](docs/DECISIONS.md) — Core architectural choices and trade-offs.
- [docs/QA_EVIDENCE.md](docs/QA_EVIDENCE.md) — Build checks, tests, Lighthouse lab methodology, and known gaps.
- [docs/screenshots/README.md](docs/screenshots/README.md) — Screenshot catalogue.

A few cleanup items in this public repo — removing legacy OAuth endpoints, adding SRI on the Sveltia entry script, escaping plain-text CMS fields on `/about`, switching Lighthouse CI to local filesystem output, adding `src/utils/projects.ts`, and adding responsive image sizes on `/about` — are hardening changes not yet deployed to the live site. Unfinished `/privacy` and `/terms` draft pages are also omitted here.

## Ownership

No open-source license is granted for this repository. Code and documentation are authored by Jishnu PP (`gshnup`); Prime Homes branding, copy, and photography belong to Prime Homes Builders & Developers; third-party dependencies keep their respective licenses. See [NOTICE.md](NOTICE.md).
