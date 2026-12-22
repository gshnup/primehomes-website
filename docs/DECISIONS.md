# Engineering Decisions & Lessons Learned

Curated Architectural Decision Records (ADRs) reflecting actual implemented choices and real trade-offs.

## ADR 1 — Static-First Site Generation (Astro 7)
**Decision:** Deliver the marketing site and portfolio as pre-rendered static HTML using Astro 7 (`output: "static"`) with Tailwind CSS v4.  
**Rationale:** Eliminates database latency, server maintenance, and most web attack surface while delivering fast loads on mobile networks. No client-side JS framework runtime is shipped (only three small inline scripts for reveals, header/mobile menu, and contact form handling).

## ADR 2 — Actual Typography & Editorial System
**Decision:** Use **Cormorant Garamond** (display serif) paired with **Outfit** (UI/body sans) and a restrained warm-neutral palette (`#1C1B19`, `#6B655C`, `#8A1538`, `#FAF8F5`, `#1E1D1B`, `#DDD8CF`).  
**Rationale:** Provides strong architectural editorial hierarchy with `display=swap` and `preconnect`. *(Corrects earlier draft documentation that listed Playfair Display + Inter.)*

## ADR 3 — Astro Content Layer + Zod Schemas
**Decision:** Model `projects` and the `about` page as local Markdown/YAML collections validated at build time via `astro:content` and Zod (`src/content.config.ts`).  
**Rationale:** Version-controls content alongside code, enforces structural integrity during builds, and prevents malformed CMS edits from silently breaking page templates.

## ADR 4 — Sveltia CMS with File-Relative Media Alignment
**Decision:** Mount Sveltia CMS (`@0.271.2`) at `/admin`, mapping repo-root `media_folder` (`/src/assets/...`) to file-relative `public_folder` (`../../assets/...`) with `omit_empty_optional_fields: true`.  
**Rationale:** Delivers a non-technical client editor interface with zero database or SaaS cost while ensuring both CMS thumbnail previews and Astro ESM `image()` imports resolve cleanly.

## ADR 5 — Migrating from Pages Functions OAuth to Additions Worker
**Decision:** Supersede initial self-hosted Cloudflare Pages Functions OAuth endpoints (`functions/api/*`) with Sveltia CMS Additions (`auth_type: additions` Cloudflare Worker).  
**Rationale:** Hardening the callback endpoint (`f440d77`) worked well, but narrowing scope to `public_repo` failed on a private repository. Moving to the Additions Worker provided scoped editor accounts and clean Git attribution without issuing clients broad GitHub `repo` OAuth permissions. Legacy `functions/api/*` endpoints are removed in this snapshot.

## ADR 6 — Scoped `COOP: unsafe-none` Header
**Decision:** Apply strict default security headers site-wide in `public/_headers` while scoping `Cross-Origin-Opener-Policy: unsafe-none` solely to `/admin/*`.  
**Rationale:** Prevents browsers from severing the `window.opener` link needed by CMS popup authentication without weakening cross-origin isolation on public pages.

## ADR 7 — Zero-Dependency Post-Build Verifier + CI Gate
**Decision:** Pair a custom Node.js verifier (`scripts/verify-build.mjs`, `npm run verify`) with GitHub Actions (`ci-quality-gate.yml`) and Lighthouse CI (`.lighthouserc.json`).  
**Rationale:** Catches missing artifacts, empty SEO metadata, and broken internal links/`srcset` assets automatically before release without introducing heavy test frameworks. In this snapshot, `verify-build.mjs` was hardened to reject empty directories and traversal paths, with built-in `node:test` coverage, and Lighthouse upload switched from public temporary storage to local `filesystem` output.

## ADR 8 — Honest Separation of Delivered vs. Post-Delivery Remediation
**Decision:** Keep the live client repository (`gshnup/primehomes`) private and publish from a sanitized snapshot that clearly distinguishes baseline `23903e1` facts from subsequent pre-release hardening (SRI, escaped CMS text, deterministic project fallback helpers, responsive image tweaks, dead draft cleanup).  
**Rationale:** Preserves technical credibility and avoids misrepresenting unpublished changes or client-private operational details as deployed production behavior.
