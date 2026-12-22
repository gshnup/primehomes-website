# System Architecture

Prime Homes is a static-first Astro 7 site (`output: "static"`) compiled into HTML, CSS, minimal inline JavaScript, and WebP images served by Cloudflare Pages. There is no runtime application server, database, or visitor session store.

```mermaid
flowchart TB
  subgraph Build["Build Time (Node.js + Astro 7)"]
    MD["src/content/\nprojects/*.md + about/index.md"] --> Zod["Zod Schemas\nsrc/content.config.ts"]
    Assets["src/assets/\nLocal Photography"] --> Sharp["Astro Image + sharp\nResponsive WebP"]
    Zod --> SSG["Static Pages\nsrc/pages/ + src/utils/projects.ts"]
    Sharp --> SSG
    SSG --> Dist["dist/\n21 routes · 286 WebP assets"]
  end

  subgraph Edge["Delivery & Integrations"]
    Dist --> CF["Cloudflare Pages\n+ public/_headers"]
    CF --> User["Visitor Browser"]
    User -->|"POST / fetch"| W3F["Web3Forms API"]
  end

  subgraph Editorial["Content Workflow"]
    Editor["Client Editor"] --> Admin["/admin\nSveltia CMS 0.271.2"]
    Admin -->|"auth_type: additions"| Worker["Additions Worker\n(External)"]
    Worker -->|"Commits"| Repo["GitHub Repository"]
    Repo -->|"push / PR"| GHA["GitHub Actions\nbuild · test · verify · lhci"]
    Repo -.->|"Git-connected deploy"| CF
  end
```

## Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Layout & SEO | `src/layouts/Layout.astro` | Canonical URL, Open Graph/Twitter metadata, JSON-LD (`WebSite` and `GeneralContractor`), Google Fonts (`preconnect` + `display=swap`), and `IntersectionObserver` scroll reveals honoring `prefers-reduced-motion`. |
| Styling & Tokens | `src/styles/global.css` | Tailwind CSS v4 `@theme` tokens (`Cormorant Garamond`, `Outfit`, brand palette), fluid `clamp()` typography, architectural grid lines, reveal and Ken Burns utilities. |
| Global Shell | `src/components/global/` | `Header.astro` (scroll-aware light/dark header and focus-trapped mobile dialog), `Footer.astro`, and `FloatingWhatsApp.astro`. |
| Fallback UI | `src/components/ui/PlaceholderImage.astro` | Fallback visual shown if a project entry has no `coverImage`. |
| Content Layer | `src/content.config.ts`, `src/content/` | `projects` Markdown collection and `about` singleton validated with Zod and Astro's `image()` helper. |
| Project Helpers | `src/utils/projects.ts` | Deterministic `sortProjects()`, cyclic `getNextProject()`, and `selectRelatedProject()` fallback used on `/projects`, `/projects/[slug]`, and `/services/design-planning`. |
| Routes | `src/pages/` | Static routes (`/`, `/about`, `/team`, `/anniversary`, `/services`, `/services/design-planning`, `/contact`, `/404`, `/certifications` redirect) plus dynamic `/projects/[slug]`. |
| Static Public Assets | `public/` | `_headers`, `robots.txt`, favicon, logo SVG, and `/admin/` Sveltia CMS entry and config. |
| Verification & CI | `scripts/`, `.github/workflows/` | `verify-build.mjs`, `node:test` suites, `.lighthouserc.json`, and `ci-quality-gate.yml`. |

## External Boundaries

The following components live outside this repository:

- **Cloudflare Pages dashboard:** Build command override, Node version pin, custom domain DNS/TLS, HSTS toggle, and `PUBLIC_WEB3FORMS_KEY`.
- **Sveltia CMS Additions Worker:** Source code, `wrangler` configuration, editor allowlist, GitHub credentials, and rate limits.
- **Web3Forms:** Recipient routing, spam protection settings, and allowed domain list.

## Notes on This Public Repository

Compared with the live client deployment, this repository removes unused legacy `functions/api/*` OAuth handlers, unused draft files, and unfinished `/privacy` and `/terms` placeholders, and includes post-launch hardening (`src/utils/projects.ts`, `node:test` suites, `.env.example`, SRI on the CMS entry script, escaped `/about` rendering, local-only Lighthouse output, and responsive portrait/gallery sizing).
