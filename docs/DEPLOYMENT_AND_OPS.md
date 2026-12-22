# Deployment & Production Operations

## Hosting & Runtime

- **Platform:** Cloudflare Pages (static asset hosting from `./dist`).
- **Build runtime:** Node.js `>=22.12.0` (`npm test` requires `22.18+` / `24+` for native `.ts` imports; this snapshot's CI workflow pins `24.18.0`, matching the validated local runtime, while historical baseline `23903e1` pinned `22.12.0`).
- **Build command:** `npm run build` → outputs static site to `./dist`.
- **Key environment variable:** `PUBLIC_WEB3FORMS_KEY` (required at build time for live `/contact` submissions; see `.env.example`). It is embedded in compiled HTML by design because Web3Forms accepts direct browser form `POST`s.

*External config note:* Exact Cloudflare Pages dashboard settings (build command override, Node version pin, custom domain DNS/TLS, HSTS toggle, preview branch policy) are managed in the Cloudflare dashboard and are not exported as IaC in this repository.

## Release & Branching Workflow

Production changes on the private repository followed a pull-request workflow:

1. Create a feature branch from `master` (e.g., `feature/primehomes-anniversary`, `feature/primehomes-team-update`, `feat/cms-admin-upgrade`).
2. Run local validation (`npm run build`, `npm run verify`, and isolated worktree testing when touching CMS config).
3. Open a pull request into `master` — triggering `.github/workflows/ci-quality-gate.yml`:
   - `concurrency` cancellation per branch/ref.
   - Least-privilege `permissions: contents: read`.
   - `npm ci` (lockfile v3 reproducibility).
   - `npm run build`.
   - `npm run verify` (required artifacts, metadata, internal links/`srcset`).
   - `npx @lhci/cli@0.14.x autorun` (SEO `>=0.9` error; Accessibility and Best Practices `>=0.9` warn).
4. Merge PR into `master` (PR #1, PR #2, PR #3 verified in production history).

**Snapshot note:** In this snapshot repository, `.github/workflows/ci-quality-gate.yml` triggers on `main` (instead of production `master`), pins Node `24.18.0`, runs `npm test` alongside `npm run build` and `npm run verify`, and `.lighthouserc.json` uses `upload.target: "filesystem"` (`./.lighthouseci`) so CI reports are not uploaded to public third-party storage.

## Edge Headers (`public/_headers`)

- Global security headers (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`).
- Long-lived immutable caching on content-hashed `/_astro/*` bundles (`max-age=31536000, immutable`).
- Admin route scoping (`/admin/*`): `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store, no-cache, must-revalidate`, and `Cross-Origin-Opener-Policy: unsafe-none` (required for authentication popup `window.opener` messaging).

## Rollback & Recovery

- **Content or code rollback:** Because both application code and CMS content live in Git, any bad edit or release can be reverted via `git revert <commit>` and redeployed through Cloudflare Pages (or promoted via the Cloudflare Pages deployment rollback UI).
- **Backup posture:** Full source/content history resides in the private GitHub repository. External Additions Worker source code, `wrangler` configuration, secrets, and recovery contacts must be backed up separately outside this repo.

## Maintenance Considerations

- Pin and re-verify the SHA-384 integrity hash whenever upgrading `@sveltia/cms` in `public/admin/index.html`.
- Review `package-lock.json` updates deliberately and test `npm run build && npm run verify`.
- Confirm `PUBLIC_WEB3FORMS_KEY` presence and domain restriction in Web3Forms when rotating keys or changing domains.
- Note: no synthetic uptime monitoring, error-tracking SDK (e.g., Sentry), or automated Dependabot config is installed.
