# Repository Index

Subsystems, active web routes, skill modules, and verification entry points for Catholic Creator Skills (`Edmund Mitchell`, MIT License).

## Top-Level Subsystems

| Path | Role | Owner Doc | Status |
|---|---|---|---|
| `skills/` | Zero-network Agent Skills library (`SKILL.md`, `references/`, `scripts/`) plus `catalog.json` | [skills/CONTEXT.md](skills/CONTEXT.md) | Active |
| `src/` | Next.js 16 App Router catalog site, glyphs, search dialog, and prompt generator | [src/CONTEXT.md](src/CONTEXT.md) | Active |
| `scripts/` | Catalog schema, Python AST/shell network ban, delimiter spoofing, leak, and UI parity checker | [SECURITY.md](SECURITY.md) | Active |
| `tests/` | Python regression (`test_deslop.py`, `test_validate_skills.py`) and Node prompt boundary tests | [SECURITY.md](SECURITY.md) | Active |

## App Routes

| Route | Purpose | Production Status |
|---|---|---|
| `/` | Directory overview, stage groups, guided workflows, hero CLI and Claude App bundle install | Public static route |
| `/library` | Creator Library with catalog skills, software, gear and websites. Edit external cards and offers in `src/data/resources.ts`. | Public static route |
| `/skills/[slug]` | Per-skill interactive retro monitor, copyable CLI and Claude App prompts, before/after showcase, and examples | Public SSG route |
| `/changelog` | Plain-language release notes for visitors (data in `src/data/changelog.ts`) | Public static route |
| `/llms.txt` | Plain-text catalog summary for AI tools, generated from `skills/catalog.json` | Public static route |
| `/test` | Warm Sand token, typography, card, and glyph test bench | Local development (`NODE_ENV=development` or `ENABLE_TEST_ROUTES=1` only; returns `404` otherwise) |
| `/test/skill` | Retro mini-monitor skill hero test bench | Local development (`NODE_ENV=development` or `ENABLE_TEST_ROUTES=1` only; returns `404` otherwise) |

## Root Documentation

- [AGENTS.md](AGENTS.md): Layer 1 agent map and Routing Table.
- [CLAUDE.md](CLAUDE.md): `@AGENTS.md` pointer for Claude Code.
- [README.md](README.md): Public installation and usage guide.
- [SECURITY.md](SECURITY.md): Security headers, prompt boundary, and vulnerability reporting.
- [CHANGELOG.md](CHANGELOG.md): Release and structural change log.
- [LICENSE](LICENSE): MIT License (`Edmund Mitchell`).
