# Security

## Attack Surface

The public website is static HTML, CSS, minimal inline JavaScript, and WebP imagery served from Cloudflare Pages. There is no database, server-side session store, or user data persisted inside the application.

- **Edge headers (`public/_headers`):** Sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()` globally. `noindex, nofollow`, `no-store`, and `Cross-Origin-Opener-Policy: unsafe-none` are scoped strictly to `/admin/*`.
- **External links:** All `target="_blank"` links include `rel="noopener noreferrer"`.
- **Crawler directives (`public/robots.txt`):** Disallows `/admin/` to reduce noise in search indexes. This is not an access control.
- **CSP and HSTS:** Not configured in `public/_headers`. HSTS is managed (if enabled) in the Cloudflare dashboard. Adding a CSP would need testing against Google Fonts, Sveltia CMS dynamic imports, and inline Astro scripts.

## CMS Authentication Evolution

1. **Self-hosted Pages Functions OAuth:** The first CMS setup used `functions/api/auth.js` and `functions/api/callback.js` to bridge GitHub OAuth popups.
2. **Callback hardening:** Added a `TRUSTED_ORIGINS` allowlist, an `HttpOnly; Secure; SameSite=Lax; Path=/api` CSRF state cookie, HTML/script escaping (`<`, `U+2028`, `U+2029`), `event.source === window.opener` and `event.origin` checks, strict handshake matching, and `Cache-Control: no-store`.
3. **Scope conflict on a private repo:** Narrowing the GitHub OAuth scope from `repo,user` to `public_repo` broke writes against the private repository.
4. **Additions Worker migration:** Switched production CMS auth to `auth_type: additions` backed by an external Cloudflare Worker so client editors do not receive broad personal GitHub `repo` tokens.
5. **Cleanup in this repo:** The unused `functions/api/*` files and `/api/*` header block are removed here so orphaned endpoints are not carried forward.

## Hardening in This Repository

- **CMS script integrity:** `public/admin/index.html` pins `@sveltia/cms@0.271.2` with a SHA-384 `integrity` hash and `crossorigin="anonymous"`.
  - *Caveat:* SRI covers the entry script (`dist/sveltia-cms.js`). Inside that bundle are 7 dynamic `import()` paths for optional lazy-loaded features that SRI does not cover; pinning those transitively would require self-hosting or a strict CSP.
- **Escaped CMS text rendering:** Four `set:html` usages on plain-text CMS fields in `src/pages/about.astro` were replaced with normal Astro `{...}` escaping. The only remaining `set:html` in `src/` is static `JSON.stringify(schema)` for JSON-LD in `src/layouts/Layout.astro`.
- **Local Lighthouse output:** `.lighthouserc.json` writes reports to `./.lighthouseci` (`filesystem` target, gitignored) instead of uploading them to `temporary-public-storage`.
- **Environment hygiene:** `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), `.dev.vars`, `.lighthouseci/`, and local working artifacts.

## Secret Handling

- `PUBLIC_WEB3FORMS_KEY` is intentionally embedded in client HTML because Web3Forms handles browser `POST` submissions directly. Allowed domains should be restricted in the Web3Forms dashboard.
- `public/admin/config.yml` replaces the real repository slug and Additions Worker URL with placeholders.
- No private keys, API secrets, or `.env` files are committed to this repository.

## External Worker Boundary

The source code, credentials, and configuration of the live Sveltia CMS Additions Worker are managed outside this repository and were not audited here. Operational review of that service should confirm:

- Only authorized editor accounts can authenticate and commit.
- Write access is restricted to the intended repository and branch.
- Credentials use least-privilege scoping (single-repo Contents access rather than classic `repo` tokens).
- Auth and commit endpoints have Cloudflare/WAF rate limiting.
- All secrets live only in encrypted Worker secrets and are never logged.
- Source, `wrangler` config, and key-rotation procedures are backed up externally.
