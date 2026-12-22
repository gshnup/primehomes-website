# Security Architecture & Review Boundaries

## Static-First Attack Surface

Public visitors receive static HTML/CSS/JS and optimized WebP imagery from Cloudflare Pages — no database, no server-side session store, and no user-submitted data persisted inside the application.

- **Edge Headers (`public/_headers`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. `COOP: unsafe-none`, `no-store`, and `noindex, nofollow` are scoped strictly to `/admin/*`.
- **External Links:** Verified that all `target="_blank"` anchors include `rel="noopener noreferrer"`.
- **Crawler Directive (`public/robots.txt`):** Includes `Disallow: /admin/` as a crawler hygiene measure (not an access control).
- **CSP & HSTS:** Not declared in `public/_headers`. HSTS may be enabled at the Cloudflare dashboard layer (unverified locally). CSP requires coordinated testing against Google Fonts, Sveltia CMS dynamic imports, and inline Astro scripts before enabling.

## CMS Authentication Evolution

1. **Initial self-hosted OAuth (`a73a4f4`, production history):** Cloudflare Pages Functions (`functions/api/auth.js`, `callback.js`) bridged GitHub OAuth popups.
2. **Callback hardening (`f440d77`):** Added `TRUSTED_ORIGINS` allowlist, `HttpOnly; Secure; SameSite=Lax; Path=/api` CSRF state cookie with cleanup, `escapeHtml()`, `serializeForScript()` (escaping `<`, U+2028, U+2029), `event.source === window.opener`, `event.origin === targetOrigin`, exact handshake matching, and `Cache-Control: no-store`.
3. **Scope mismatch discovery (`1264717`):** Narrowing scope from `repo,user` to `public_repo` conflicted with the private repository.
4. **Additions Worker migration (`0e40500`, active on `23903e1`):** Switched to `auth_type: additions` pointing to an external Cloudflare Worker, avoiding handing clients broad GitHub OAuth `repo` tokens.
5. **Snapshot cleanup:** Obsolete `functions/api/auth.js`, `functions/api/callback.js`, and the unused `/api/*` header block are removed in this snapshot so no orphaned endpoints remain deployable. *(Still present as unused legacy files on baseline `23903e1`.)*

## Snapshot Hardening vs. Production Baseline `23903e1`

| Control | Production Baseline `23903e1` | This Snapshot |
| --- | --- | --- |
| Legacy `functions/api/*` | Present (unused by `config.yml`) | Removed (+ `/api/*` header block removed) |
| Sveltia CMS entry script (`@0.271.2`) | Pinned, no SRI | Pinned with SHA-384 `integrity` + `crossorigin="anonymous"` (cross-checked identically on `unpkg.com` and `cdn.jsdelivr.net`, `2,672,051` bytes) |
| `src/pages/about.astro` 4 plain-text CMS fields | `set:html` | Escaped interpolation `{...}` (only remaining `set:html` in `src/` is static `JSON.stringify(schema)` in `Layout.astro`) |
| Lighthouse CI upload target | `temporary-public-storage` | Local `filesystem` (`./.lighthouseci`, gitignored) |
| `.gitignore` & `.env.example` | Missing `.env.*`, `.dev.vars`, local decks/scratch | Hardened + sanitized `.env.example` |

**Honest SRI Limitation:** Subresource Integrity covers the primary `dist/sveltia-cms.js` entry module. The minified bundle contains 7 runtime dynamic `import()` paths for optional lazy-loaded features (e.g., Shiki themes, Leaflet, HEIC decode), which are *not* covered by the entry script's `integrity` attribute. Full transitive pinning would require self-hosting or strict CSP.

## Secret & Privacy Hygiene

- Full regex scan of the original repository and all 49 production commits found **0** committed private keys, GitHub tokens, AWS keys, API secrets, UUIDs, or `.env` files.
- `PUBLIC_WEB3FORMS_KEY` is intentionally client-exposed in HTML for browser form POSTs; restrict allowed domains inside the Web3Forms dashboard.
- Real `repo` and Worker `base_url` values in `public/admin/config.yml` are replaced with placeholders in this snapshot.

## External Worker Security Boundary (Publication Blocker — Not Verified Locally)

The source code, runtime config, and secrets for the live Sveltia CMS Additions Worker reside outside this repository. Before any public release referencing live CMS infrastructure, complete and record an external review covering:

1. **Authentication allowlist:** Only authorized editors can sign in and commit.
2. **Repository & branch restrictions:** Locked strictly to the intended repository and branch(es).
3. **Least-privilege credentials:** Scoped GitHub App/token permissions (single-repo Contents access, not broad classic `repo`).
4. **Rate limiting & abuse controls:** WAF/Cloudflare rate limiting on auth and commit routes.
5. **Secret storage:** All secrets stored strictly as encrypted Cloudflare Worker secrets and never logged.
6. **Operational backup & recovery:** Worker source, `wrangler` config, rotation procedure, and account recovery ownership documented externally.
