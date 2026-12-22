# CMS Engineering & Editor Guide

## Architecture

Prime Homes uses **Sveltia CMS (`@sveltia/cms@0.271.2`)** at `/admin` as a zero-database, Git-backed content manager mapped 1:1 to Astro Content Collections:

- **Entry point:** `public/admin/index.html` (loads pinned ESM bundle with SHA-384 SRI in this snapshot).
- **Schema & config:** `public/admin/config.yml` (sanitized placeholder `repo`, `branch`, and `base_url` in this snapshot — **this public showcase does not connect to or provide access to the client's operational CMS**).
- **Authentication:** `auth_type: additions` delegating login and Git commits to an external Cloudflare Worker.

## Content Models

| Collection / File | Source Path | Media Folder → Public Folder | Key Schema Rules |
| --- | --- | --- | --- |
| `projects` (multi-entry) | `src/content/projects/*.md` | `/src/assets/projects/master` → `../../assets/projects/master` | Create/delete enabled; sorted by `year` desc; filters for `Residential`, `Commercial`, `Featured Only`; grouped by sector; `slugify_filename: true`; `20 MB` max upload. |
| `pages` → `about` (singleton) | `src/content/about/index.md` | `/src/assets/about` → `../../assets/about` (with field-level overrides for `portraits`, `team`, `10th anniversary`) | 8 structured objects: `seo`, `hero`, `statements`, `leadership`, `story`, `values`, `teamTeaser`, `anniversaryFeature`. |

Global output setting `omit_empty_optional_fields: true` prevents blank optional form fields from writing empty strings that fail Zod validation.

## Why Media Paths Are Configured This Way

Astro's `image()` Zod helper resolves relative filesystem paths from each Markdown file (e.g., `../../assets/projects/master/file.jpg`). Early CMS configuration failed thumbnail previews until `media_folder` used the **repo-root path** (`/src/assets/...`) while `public_folder` used the **file-relative path** (`../../assets/...`). This pairing satisfies both Sveltia's asset resolver and Astro's static bundler.

## Editor Workflow (Production Behavior)

1. Navigate to `/admin` and authenticate through the Additions Worker.
2. Select **Projects Portfolio** to create/edit/delete case studies, reorder gallery images, or toggle `Feature on Homepage`, or select **Website Pages → About Page** to edit company copy and photos.
3. Saving commits directly to the configured Git branch (`master` in production), triggering a site rebuild.

## Verified Production Adoption

During a 12-commit QA cycle on the CMS upgrade branch, create, edit, image upload, gallery replace/remove, round-trip YAML preservation, and cleanup were verified end to end. After PR #3 merged, a non-technical co-founder independently authored 7 production commits — testing `about` edits and updating completion years on 4 completed residential projects.

## Known Operational Limitations

- **Unexposed `imageTypes` field:** Project entries retain `imageTypes` metadata (`WIDE`, `REAL_DOCUMENTARY`, `AI_SUPPLEMENTAL`) across CMS saves (verified during QA), but the field is not exposed for UI editing in `config.yml`.
- **Direct-to-`master` commits:** Editorial workflow (draft PR approvals) is not enabled on production `config.yml`; edits publish directly to `master`.
- **Unicode slug edge case:** Live QA showed an em-dash in a project title produced a filename containing a literal `—` (`e8300f4`, deleted in `6363a3c`). Editors should avoid special punctuation in new project titles.
- **Hardcoded reference risk (baseline `23903e1`):** Deleting the hardcoded default project slug referenced in `/services/design-planning` would break that build on `23903e1`. This snapshot guards against that via `selectRelatedProject()`.
- **YAML normalization:** Sveltia strips quotes and reorders keys on save (valid YAML, noisy diffs on first edit).
- **No CMS preview of Astro layout:** Editors see structured form previews rather than the full compiled Astro page.
