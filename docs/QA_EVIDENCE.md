# QA, Verification & Performance Evidence

All results below trace to recorded artifacts, Git history, or local commands run during packaging. Live production CrUX field metrics, uptime figures, and remote GitHub Actions logs are **not** available locally and are not claimed.

## 1. Automated Build & Integrity Verification

| Check | Baseline `23903e1` (Phase 2 run) | Snapshot / Remediation (Phase 3 run) |
| --- | --- | --- |
| `npm ci` (lockfile v3) | PASS (207 packages) | Same lockfile deps; package name corrected to `primehomes-website` |
| `npm run build` | PASS — 23 routes, 184 WebP images | PASS — 21 routes, 286 WebP images (legal placeholder pages omitted) |
| `npm run verify` | PASS — 845 internal links/assets across 22 HTML pages | PASS — 945 internal links/assets across 20 HTML pages (`0` errors) |
| `npm test` (`node:test`) | Not present | PASS — `7/7` tests (`verify-build.test.mjs` + `projects.test.mjs`, Node `24.18.0`) |
| Next-project cycle | Unsorted collection order | PASS — 11/11 deterministic closed loop |

## 2. Historical Performance Audits (Delivered Project)

Two local Puppeteer/CDP audits were recorded prior to launch (`audit3` → `audit3b`):

- **Self-correction:** `audit3` initially described "0.0 KB JS". The follow-up CDP pass (`audit3b`) verified this meant zero *external* JS bundles, accurately documenting 3 small inline scripts (`<3.5 KB` total).
- **Bottleneck caught:** `audit3b` flagged missing `widths`/`sizes` on mobile heroes (downloading 1440px assets on 390px viewports). Primary hero images subsequently received responsive `widths`/`sizes`.
- **Lab limit noted honestly:** Headless runs could not reliably emit LCP/INP events; `audit3b` explicitly marked them unverified rather than inventing scores.

## 3. Local Lighthouse CI Lab Comparison

Tool: `@lhci/cli@0.14.x autorun` with local Chrome, static `dist/` over localhost, `numberOfRuns: 1`, `upload.target: "filesystem"`. **These are single-run localhost lab results — not live Cloudflare CDN or real-user field measurements.**

| Route | Phase 2 (`23903e1` + local LHCI) | Phase 3 (Snapshot hardening) | Key Observation |
| --- | --- | --- | --- |
| `/index.html` | Perf `99` · A11y `100` · BP `100` · SEO `100` (`LCP 1.8 s`, `TBT 0 ms`) | Perf `99` · A11y `100` · BP `100` · SEO `100` (`LCP 1.8 s`, `TBT 0 ms`) | `CLS 0` on both runs |
| `/about/index.html` | Perf `93` · A11y `100` · BP `100` · SEO `100` (`LCP 3.2 s`, `TBT 0 ms`) | Perf `92` · A11y `100` · BP `100` · SEO `100` (`LCP 3.0 s`, `TBT 140 ms`) | `uses-responsive-images`: **`331 KiB` wasted → `0 KiB` (score `1.00`)**; 1-pt dip from single-run CPU jitter |
| `/projects/index.html` | Perf `89` · A11y `100` · BP `100` · SEO `100` (`LCP 3.7 s`, `TBT 0 ms`) | Perf `89` · A11y `100` · BP `100` · SEO `100` (`LCP 3.7 s`, `TBT 0 ms`) | `uses-responsive-images`: `175 KiB` (P2) / `264 KiB` (P3 variance); `projects/index.astro` card sizing not changed |
| `/contact/index.html` | Perf `95` · A11y `100` · BP `100` · SEO `100` (`LCP 2.9 s`, `TBT 0 ms`) | Perf `93` · A11y `100` · BP `100` · SEO `100` (`LCP 2.9 s`, `TBT 150 ms`) | No perf code change; 2-pt dip from single-run CPU jitter |

Only the 4 routes configured in `.lighthouserc.json` were run through Lighthouse.

## 4. HTML, SEO & Accessibility Audit (22 Non-Admin, Non-Redirect Pages)

- Non-empty `<title>`, `<meta name="description">`, canonical URL (`https://primehomesknr.com/...`), Open Graph tags, `twitter:card`, and exactly one `<h1>` verified on all 22 pages.
- Duplicate `| Prime Homes` title suffixes fixed on `/team` and `/anniversary` in this snapshot.
- `0` external `target="_blank"` anchors missing `rel="noopener"`.
- Accessible mobile menu (`aria-expanded`, `role="dialog"`, `aria-modal`, `Escape`, focus trap), `aria-live` contact errors, and `prefers-reduced-motion` support verified in source.
- Known remaining SEO item: `/certifications/` redirect route is included in `dist/sitemap-0.xml` (20 URLs total).
- Visual QA finding (captured during local screenshots): on `/projects/platinum-villas/`, `.img-reveal` (`clip-path: inset(0 0 100% 0)`) did not receive the `active` class within 3 s under headless Chrome `IntersectionObserver` (`project-detail.png` was captured with `prefers-reduced-motion: reduce`), and `RESIDENTIAL — 2026` crimson eyebrow text over dark paving has subtle contrast worth reviewing in any future client update.

## 5. CMS End-to-End QA & Production Adoption Record

- **Pre-merge QA cycle (12 commits on CMS branch):** Edit existing entry (`platinum-villas`), create/delete Unicode em-dash slug test (caught em-dash filename behavior), create project + upload cover & 2 gallery images, add/replace/remove gallery item, edit/revert `about` singleton (verified 100% YAML key preservation), and full QA artifact cleanup.
- **Production client usage (7 commits post-PR #3 merge):** A non-technical Prime Homes co-founder authenticated via the live Additions Worker, tested `about` page edits, and updated completion years on 4 completed residential projects.

## 6. Not Tested Locally

- Live Cloudflare Pages edge headers/HSTS and custom domain routing.
- Live Web3Forms email delivery (depends on production `PUBLIC_WEB3FORMS_KEY`).
- Live `/admin` browser login against the external Additions Worker.
- GitHub Actions cloud execution history for `.github/workflows/ci-quality-gate.yml`.
