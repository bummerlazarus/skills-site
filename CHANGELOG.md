# Changelog

All notable changes to the Catholic Creator Skills catalog, directory UI, and security architecture are recorded here.

## Unreleased

### Added
- Creator Library at `/library` with category filters, current-use markers, search and optional gift links. The homepage, navigation, site search and `/llms.txt` link to the library.

## 0.3.0 (2026-12-09)

### Added
- `/changelog` page with plain-language release notes (`src/data/changelog.ts`) and a footer link.
- `/llms.txt` route generated from `skills/catalog.json` at build time.
- Optional `creditLinks` catalog field (validated: non-empty label, https URL) rendered under License & credit; `scaffold-project` now links Jake Van Clief's YouTube channel and the ICM paper (arXiv 2603.16021).
- `CONTRIBUTING.md`, issue forms (skill idea, bug report), and a pull request checklist; security reports route to GitHub private vulnerability reporting.

## 0.2.1 (2026-12-09)

### Security
- Pinned the terminal install command to `npx skills@1.9.0 add ...` so installs never pull an untested release of the `skills` package.
- CI token is read-only (`permissions: contents: read`) and every GitHub Action is pinned to a full commit SHA.

### Fixed
- `skills/slopmonster/LICENSE` now carries Every's full MIT notice for the vendored `references/noslop-patterns.md`.

## 0.2.0 (2026-12-09)

### Added
- Four new clean-room zero-network skills and patterns under Category `04` (`Thinking & agent patterns`), plus guided workflow `diagnose-frame-and-structure`:
  - `thats-interesting`: Murray S. Davis assumption-reversal framework for writers and speakers.
  - `pyramid-principle`: Barbara Minto R1/R2 problem framing, SCQA, MECE trees, and declarative claim pyramids.
  - `theory-of-constraints`: Eliyahu M. Goldratt constraint diagnosis, five focusing steps, policy checks, and conflict clouds.
  - `augustin-review-agent`: Strictly read-only, source-locked Catholic doctrine reviewer pattern (`tools: Read, Grep, Glob` only, five-tier authority ladder, non-blocking missing-source audit).
- Bespoke animated 32x32 cyan glyphs in `src/components/SkillGlyph.tsx` for each new entry.
- Complete ICM repository documentation (`AGENTS.md` Layer 1 Routing Table, `INDEX.md`, `CHANGELOG.md`, `SECURITY.md`, `skills/CONTEXT.md`, and `src/CONTEXT.md`).
- Runtime Node test suite (`tests/test_install_prompts.mjs`) validating symlink rejection, path segment constraints, and prompt delimiter guards, plus `.github/workflows/ci.yml` (`pnpm check`).

### Security and Hardening
- Configured HTTP security headers in `next.config.ts` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` scoping `'unsafe-eval'` strictly to development).
- Unified strict symlink rejection (`fs.lstatSync` + `fs.realpathSync`), safe relative path checks, line-level prompt delimiter rejection, single-line catalog metadata checks, and `slopmonster/scripts/deslop.py` build presence checks across `src/lib/installPrompts.ts`.
- Eliminated `O(N^3)` and `O(N^2)` backtracking paths, Unicode `.lower()` index drift, and unsafe fd/size handling in `skills/slopmonster/scripts/deslop.py`.
- Expanded `scripts/validate_skills.py` AST aliased shell/exec bans, skill bundle extension allowlists, symlink checks before file reads, redacted secret reporting, external `--denylist` support, and single-source-of-truth UI parity.
- Gated `/test` and `/test/skill` to local development or explicit `ENABLE_TEST_ROUTES=1` opt-in.
- Pinned exact dependency versions in `package.json` alongside `.npmrc` (`ignore-scripts=true`, `save-exact=true`) and anchored `.gitignore` / `.vercelignore` paths so `skills/slopmonster/scripts/deslop.py` stays included.

### Changed
- Aligned `skills/claim-outline/SKILL.md` SCQA Situation rules with Minto and added CIC c.749 §3 infallibility-restraint guidance to `skills/theology-precheck/SKILL.md`.
- Derived `src/data/skills.ts` directly from `skills/catalog.json`, replaced hardcoded counts in `src/app/page.tsx`, `src/components/SearchDialog.tsx`, `src/lib/installPrompts.ts`, and `src/app/test/page.tsx` with dynamic catalog values, and updated `README.md` for the 14-skill catalog.

## 0.1.0 (2026-12-07)

### Added
- Initial public MIT release featuring 10 zero-network Catholic Creator Agent Skills (`source-packet-prep`, `audience-angle-brief`, `scaffold-project`, `claim-outline`, `teaching-to-group-kit`, `repurpose-channel-pack`, `newsletter-issue-prep`, `citation-and-quote-audit`, `theology-precheck`, `slopmonster`), `skills/catalog.json`, `scripts/validate_skills.py`, Python unit test suites, and the Next.js App Router directory.
