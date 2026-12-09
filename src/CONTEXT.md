# Directory App Room (`src/`)

Layer 2 contract for the Next.js 16 App Router directory interface, icon glyphs, search palette, and install prompt generator.

## Inputs

- Validated skill metadata from `skills/catalog.json` and raw files from `skills/<slug>/`.
- Warm Sand palette, Inter variable sans, monospace accent, and recessed bezel CSS tokens in `src/app/globals.css`.

## Process

1. Keep `skills/catalog.json` as the single data source imported by `src/data/skills.ts`, and keep `GlyphId` plus `SkillGlyph.tsx` switch cases synchronized 1:1 with catalog slugs.
2. Add a matching 32x32 stroke icon case (`strokeWidth: 1.35`) in `src/components/SkillGlyph.tsx` whenever `GlyphId` adds a new slug.
3. Keep all counts and section numbers dynamic (`SKILLS.length`, `SKILL_CATEGORIES.length`, `SKILL_WORKFLOWS.length`) across `src/app/page.tsx`, `src/components/SearchDialog.tsx`, `src/lib/installPrompts.ts`, and `src/app/test/page.tsx`.
4. Protect server filesystem reads in `src/lib/installPrompts.ts` with `assertSafeWithinRoot` (`lstatSync` symlink rejection + `realpathSync` containment), `readSkillFileStrict`, and single-line header validation.
5. Keep HTTP security headers intact in `next.config.ts`, keep `/test` and `/test/skill` gated behind `NODE_ENV === "development" || ENABLE_TEST_ROUTES === "1"`, and ensure raw skill install bundles stay out of client `.next/static/chunks/` bundles.

## Outputs

- Updated `src/data/skills.ts`, `src/components/SkillGlyph.tsx`, components, routes, and prompt helpers under `src/`.

## Verification

Run after any edit inside `src/`:

- `python3 scripts/validate_skills.py --check-ui-parity --check-leaks --scope full`
- `node --experimental-strip-types --test tests/test_install_prompts.mjs`
- `pnpm typecheck && pnpm build`
