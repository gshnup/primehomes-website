# System Architecture

## Application Model

Prime Homes is a **static-first Astro 7 application** (`output: "static"`) compiled at build time into flat HTML, CSS, JS, and optimized WebP assets served via Cloudflare Pages. There is no runtime application server, database, or public user-session store.

```mermaid
flowchart TB
  subgraph Build["Build Time (Node.js + Astro 7)"]
    MD["src/content/\nprojects/*.md + about/index.md"] --> Zod["Zod Schemas\nsrc/content.config.ts"]
    Assets["src/assets/\nLocal Photography"] --> Sharp["Astro Image + sharp\nResponsive WebP"]
    Zod --> SSG["Static Page Builder\nsrc/pages/ + src/utils/projects.ts"]
    Sharp --> SSG
    SSG --> Dist["dist/\n21 routes · 286 WebP assets"]
  end

  subgraph Edge["Delivery & Integrations"]
    Dist --> CF["Cloudflare Pages\n+ public/_headers"]
    CF --> User["Visitor Browser"]
    User -->|"POST / fetch"| W3F["Web3Forms (External)"]
  end

  subgraph Editorial["Editorial GitOps Plane"]
    Editor["Client Editor"] --> Admin["/admin\nSveltia CMS 0.271.2"]
    Admin -->|"auth_type: additions"| Worker["Additions Worker\n(External · out-of-repo)"]
    Worker -->|"Commits"| Repo["GitHub Production Repo"]
    Repo -->|"Triggers CI"| GHA["GitHub Actions\nbuild · verify · lhci"]
    Repo -.->|"Git-connected hosting"| CF
  end
```

## Layer Breakdown

| Layer | Location | Responsibility |
| --- | --- | --- |
| Global layout & SEO | `src/layouts/Layout.astro` | Canonical URL, Open Graph/Twitter cards, JSON-LD (`WebSite` + `GeneralContractor`), Google Fonts (`preconnect` + `display=swap`), scroll-reveal `IntersectionObserver` honoring `prefers-reduced-motion`. |
| Design tokens | `src/styles/global.css` | Tailwind CSS v4 `@theme` variables (`Cormorant Garamond`, `Outfit`, brand palette), fluid `clamp()` typography, architectural grid rules, reveal/Ken Burns animations. |
| Global shell | `src/components/global/` | `Header.astro` (scroll-aware light/dark header, accessible mobile dialog with focus trap), `Footer.astro`, `FloatingWhatsApp.astro`. |
| Fallback UI | `src/components/ui/PlaceholderImage.astro` | Fallback visual if a project lacks a `coverImage` (unused in current populated entries). |
| Content layer | `src/content.config.ts`, `src/content/` | `projects` collection (`*.md`) and `about` singleton (`index.md`) validated by Zod and Astro's `image()` helper. |
| Shared project logic | `src/utils/projects.ts` | Snapshot enhancement: deterministic `sortProjects()`, `getNextProject()`, and `selectRelatedProject()` fallback helper used across `/projects`, `/projects/[slug]`, and `/services/design-planning`. |
| Routes | `src/pages/` | Static routes (`/`, `/about`, `/team`, `/anniversary`, `/services`, `/services/design-planning`, `/contact`, `/404`, `/certifications` redirect) + dynamic `/projects/[slug]`. |
| Static public layer | `public/` | `_headers`, `robots.txt`, favicons, `images/prime-homes-logo.svg`, and `/admin/` Sveltia CMS entry & config. |
| Verification & CI | `scripts/`, `.github/workflows/` | `verify-build.mjs`, `node:test` suites, `.lighthouserc.json`, and `ci-quality-gate.yml`. |

## Delivered Production vs. Snapshot Differences

To remain strictly accurate against production baseline `23903e1`:

- **Present in `23903e1`, removed in this snapshot:** Legacy `functions/api/auth.js`, `functions/api/callback.js`, `/api/*` header block, unused `services` collection schema + placeholder file, inactive underscore draft routes (`_careers.astro`, `_team.astro`, `services/_slug.astro`), unfinished legal placeholder pages (`privacy.astro`, `terms.astro`), 4 exact-duplicate root `src/assets/services/*.jpg` files, and 1 unreferenced leadership portrait.
- **Added in this snapshot (not yet deployed):** `src/utils/projects.ts`, `scripts/verify-build.test.mjs`, `scripts/projects.test.mjs`, `.env.example`, SRI attribute in `public/admin/index.html`, escaped rendering in `src/pages/about.astro`, local-only Lighthouse output, and responsive `widths`/`sizes` additions.

## External Boundaries (Not in Repository)

- **Cloudflare Pages dashboard:** Build command, Node version override, HSTS setting, custom domain DNS/TLS, and production `PUBLIC_WEB3FORMS_KEY`.
- **Sveltia CMS Additions Worker:** Source code, `wrangler` config, auth allowlist, GitHub App/token credentials, and rate limits.
- **Web3Forms:** Recipient routing, spam settings, and domain allowlist.
