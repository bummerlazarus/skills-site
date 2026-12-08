# Catholic Creator Skills

Standalone Next.js and Tailwind CSS v4 directory paired with 10 zero-network Agent Skills for Catholic writers, speakers, podcasters, and educators (MIT License, Edmund Mitchell).

## Design system rule

This repository uses the Warm Sand palette, Inter variable sans typography, monospace command labels, and dark recessed cyan icon bezels defined in `src/app/globals.css`. Keep all UI additions consistent with those tokens.

## Structure

- `skills/`: Ten self-contained Agent Skill folders (`SKILL.md`, optional `references/`, optional offline `scripts/deslop.py` for `slopmonster`) and `skills/catalog.json`.
- `scripts/validate_skills.py`: Deterministic catalog, frontmatter, zero-network purity, and leak validator.
- `tests/`: Python unit tests for `scripts/validate_skills.py` and `skills/slopmonster/scripts/deslop.py`.
- `src/app/`: App Router pages (`/`, `/skills/[slug]`, `/test`, `/test/skill`), layout, and global CSS theme tokens.
- `src/data/skills.ts`: Structured 10-skill catalog (3 editorial stages, 2 workflows).
- `src/lib/installPrompts.ts`: Server-only loader building Claude App install prompts directly from `skills/`.
- `src/components/`: Shell, navigation, search palette, cards, bezels, glyphs, and interactive copy controls.

## Verification commands

Run these checks before committing changes:

- `python3 scripts/validate_skills.py`
- `python3 scripts/validate_skills.py --check-leaks --scope full`
- `python3 tests/test_deslop.py && python3 -m unittest discover -s tests -p "test_*.py"`
- `pnpm typecheck && pnpm build`
