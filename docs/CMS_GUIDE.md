# CMS Guide

Prime Homes uses Sveltia CMS (`@sveltia/cms@0.271.2`) at `/admin` as a Git-backed content manager mapped directly to Astro Content Collections.

- **Entry point:** `public/admin/index.html` (loads the pinned ESM bundle with SHA-384 Subresource Integrity).
- **Config:** `public/admin/config.yml` (uses placeholder `repo`, `branch`, and `base_url` values in this public repository, so it does not connect to the client's live backend).
- **Auth:** `auth_type: additions`, delegating sign-in and Git commits to an external Cloudflare Worker.

## Why Sveltia CMS

The business needed a simple way for a non-technical co-founder to update completed projects and company copy without operating a database or paying for a hosted headless CMS. Sveltia CMS runs as a single static admin route, stores everything as Markdown and images in Git, and works directly with Astro's build-time Zod schemas.

## Content Collections

| Collection / File | Content Path | Media Path (`media_folder` → `public_folder`) | Key Options |
| --- | --- | --- | --- |
| `projects` | `src/content/projects/*.md` | `/src/assets/projects/master` → `../../assets/projects/master` | Create/delete enabled; default sort `year` descending; filters for `Residential`, `Commercial`, and `Featured Only`; grouped by sector; `slugify_filename: true`; 20 MB upload cap. |
| `pages` → `about` | `src/content/about/index.md` | `/src/assets/about` → `../../assets/about` (field overrides for `portraits`, `team`, and `10th anniversary`) | Eight structured sections: `seo`, `hero`, `statements`, `leadership`, `story`, `values`, `teamTeaser`, `anniversaryFeature`. |

`output.omit_empty_optional_fields: true` keeps blank optional inputs from writing empty strings that would fail Astro's Zod validation.

## Aligning Media Paths with Astro

Astro's `image()` Zod helper resolves image strings relative to the Markdown file (`../../assets/projects/master/example.jpg`). Sveltia's media library needs the repo-root folder (`/src/assets/projects/master`) to know where to write uploaded files. Setting `media_folder` to the repo-root path and `public_folder` to the file-relative path allows CMS thumbnail previews and Astro ESM image imports to work together.

## Editor Workflow

1. Open `/admin` and sign in through the external Additions Worker.
2. Open **Projects Portfolio** to create, edit, reorder galleries, toggle `Feature on Homepage`, or delete entries — or open **Website Pages → About Page** to edit company copy and photography.
3. Saving commits directly to the configured Git branch and triggers a Cloudflare Pages rebuild.

## Real-World Adoption

After testing create, edit, upload, gallery reorder/replace, and round-trip YAML saves on a feature branch, the CMS went live for the client. A non-technical co-founder subsequently used it independently in production to test About page edits and update completion years on four completed residential projects.

## Limitations

- **`imageTypes` is not editable in the UI:** Existing `imageTypes` metadata (`WIDE`, `REAL_DOCUMENTARY`, `AI_SUPPLEMENTAL`) is preserved across CMS saves, but editors cannot modify it through `config.yml`.
- **Direct commits to the default branch:** Draft/review editorial workflows are not enabled; saves publish directly to the configured branch.
- **Unicode punctuation in filenames:** Special characters such as em-dashes in project titles can produce literal Unicode filenames; editors should stick to plain punctuation in titles.
- **Hardcoded slug fallback:** On the live site, deleting the default project slug referenced by `/services/design-planning` can break that build. This repository guards against that via `selectRelatedProject()` in `src/utils/projects.ts`.
- **YAML normalization:** Sveltia strips quotes and reorders keys on save, producing noisy first-edit Git diffs even though the YAML stays valid.
- **Structured preview only:** Editors see a field-by-field preview, not the full rendered Astro page layout.
