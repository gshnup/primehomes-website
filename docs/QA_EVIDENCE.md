# QA & Validation

Local checks, automated tests, and Lighthouse CI results for this repository. All Lighthouse numbers below come from single-run localhost lab runs against `./dist/` — they are not live Cloudflare CDN timings or real-user CrUX metrics.

## Build, Verifier & Tests

Commands run in GitHub Actions (`.github/workflows/ci-quality-gate.yml`, Node `24.18.0`):

```bash
npm ci
npm test
npm run build
npm run verify
npx @lhci/cli@0.14.x autorun
```

Latest local validation results:

| Check | Result | Notes |
| --- | --- | --- |
| `npm test` (`node:test`) | `7/7` passing | Covers `verify-build.mjs` (root, files, clean URLs, query/hash, empty dirs, traversal, malformed URIs, fixture runs) and `src/utils/projects.ts` (deterministic sort, cyclic next-project, fallback selection). |
| `npm run build` | PASS | Builds `21` static routes and `286` WebP images into `./dist/`. |
| `npm run verify` | PASS | Checks required build artifacts, `<title>`, meta description, and `945` internal links/`srcset` targets across `20` HTML pages (`0` errors). |

## Local Lighthouse CI Lab Results

Configuration in `.lighthouserc.json`: local Chrome against static `./dist/`, `numberOfRuns: 1`, `upload.target: "filesystem"` (`./.lighthouseci`). Assertions fail on `categories:seo < 0.9` and warn on `accessibility < 0.9` or `best-practices < 0.9`.

| Route | Before responsive sizing (Perf / A11y / BP / SEO) | After hardening (Perf / A11y / BP / SEO) | Observation |
| --- | --- | --- | --- |
| `/` | `99` / `100` / `100` / `100` | `99` / `100` / `100` / `100` | `LCP 1.8 s`, `CLS 0`, `TBT 0 ms`. |
| `/about` | `93` / `100` / `100` / `100` | `92` / `100` / `100` / `100` | `uses-responsive-images` dropped from `331 KiB` wasted to `0 KiB` (score `1.00`) and `LCP` improved `3.2 s → 3.0 s`; 1-pt dip from single-run `TBT 140 ms` CPU jitter. |
| `/projects` | `89` / `100` / `100` / `100` | `89` / `100` / `100` / `100` | `LCP 3.7 s`, `CLS 0`, `TBT 0 ms`; card image sizing still has room for tuning (`~175–264 KiB` flagged across runs). |
| `/contact` | `95` / `100` / `100` / `100` | `93` / `100` / `100` / `100` | `LCP 2.9 s`, `CLS 0`; 2-pt dip from single-run `TBT 150 ms` CPU jitter (no code change on this route). |

Earlier pre-launch browser audits also caught two practical issues: the site ships three tiny inline scripts (not literally zero JS — zero *external* JS bundles), and mobile hero images originally lacked `widths`/`sizes` attributes, which were added before launch.

## SEO, Accessibility & Visual Checks

- All `20` non-admin, non-redirect HTML pages include non-empty `<title>`, `<meta name="description">`, canonical URL, Open Graph/Twitter tags, and a single `<h1>`.
- All external `target="_blank"` anchors include `rel="noopener noreferrer"`.
- Duplicate `| Prime Homes` suffixes were removed from `/team` and `/anniversary` titles.
- Accessible mobile menu (`role="dialog"`, `aria-modal`, `Escape`, focus trap), `aria-live` contact errors, and `prefers-reduced-motion` handling are in place.
- Known remaining items: `/certifications/` redirect appears in `dist/sitemap-0.xml` (`20` URLs total); on `/projects/platinum-villas/`, `.img-reveal` (`clip-path: inset(0 0 100% 0)`) did not trigger within 3 s under headless Chrome `IntersectionObserver` (the screenshot used `prefers-reduced-motion: reduce`), and the crimson eyebrow text sits over dark paving with modest contrast.

## Not Verified Locally

- Live Cloudflare Pages edge headers, HSTS, and DNS/TLS routing.
- End-to-end Web3Forms email delivery (requires the production `PUBLIC_WEB3FORMS_KEY`).
- Live `/admin` login against the external Additions Worker.
- Real-user field metrics (Core Web Vitals / CrUX).
