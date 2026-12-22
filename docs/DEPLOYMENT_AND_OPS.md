# Deployment & Operations

## Hosting & Runtime

- **Platform:** Cloudflare Pages serving static files from `./dist`.
- **Node.js:** `>=22.12.0` for Astro builds. `npm test` imports `src/utils/projects.ts` directly and requires Node `22.18+` or `24+` for native type stripping. GitHub Actions pins Node `24.18.0`.
- **Build command:** `npm run build`
- **Environment variable:** `PUBLIC_WEB3FORMS_KEY` is required at build time for live `/contact` submissions (see `.env.example`). It is embedded in compiled HTML by design because Web3Forms receives direct browser form `POST`s.

Cloudflare Pages dashboard settings — build overrides, custom domain DNS/TLS, HSTS toggle, preview branch policy, and environment variables — are managed in the dashboard rather than as infrastructure-as-code in this repository.

## CI vs. Deployment

This project separates automated quality checks from hosting deployment:

- **Continuous Integration (in this repo):** `.github/workflows/ci-quality-gate.yml` runs on pushes and pull requests to `main` with per-ref `concurrency` cancellation and `permissions: contents: read`. It runs `npm ci`, `npm test`, `npm run build`, `npm run verify`, and `npx @lhci/cli@0.14.x autorun` (SEO `>= 0.9` error; Accessibility and Best Practices `>= 0.9` warn).
- **Deployment (external):** Cloudflare Pages builds and deploys from its Git integration. This repository does not define a custom deployment pipeline, Terraform/IaC stack, or automated release promotion.

Feature work followed a pull-request workflow: branch from the default branch, run local build/verify checks, open a PR so CI runs, and merge after review.

## Edge Headers (`public/_headers`)

- **Site-wide:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Static assets (`/_astro/*`):** `Cache-Control: public, max-age=31536000, immutable`.
- **Admin route (`/admin/*`):** `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, no-cache, must-revalidate`, and `Cross-Origin-Opener-Policy: unsafe-none` (needed so the auth popup retains `window.opener` messaging).

## Rollback & Backups

Because both source code and CMS content live in Git, any faulty release or content edit can be reverted with `git revert <commit>` and redeployed, or rolled back directly to a previous deployment in the Cloudflare Pages dashboard.

The external Sveltia CMS Additions Worker source, `wrangler` config, and secrets are separate from this repository and must be backed up and rotated independently.

## Routine Maintenance

- Recompute and update the SHA-384 `integrity` hash in `public/admin/index.html` whenever bumping `@sveltia/cms`.
- Review `package-lock.json` changes intentionally and run `npm test`, `npm run build`, and `npm run verify`.
- Keep the Web3Forms allowed-domain list updated when rotating `PUBLIC_WEB3FORMS_KEY` or changing domains.
- Note that this project has no synthetic uptime monitoring, error-tracking SDK (such as Sentry), or automated Dependabot configuration.
