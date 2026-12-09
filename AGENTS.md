# Catholic Creator Skills

Standalone Next.js 16 and Tailwind CSS v4 directory paired with zero-network Agent Skills for Catholic writers, speakers, podcasters, and educators (MIT License, Edmund Mitchell).

## Routing Table

| Task | Go to | Read | Skills / Tools |
|:---|:---|:---|:---|
| Author or revise Agent Skills and catalog metadata | `skills/` | [`skills/CONTEXT.md`](skills/CONTEXT.md) | `scripts/validate_skills.py`, `skills/slopmonster/scripts/deslop.py` |
| Edit directory pages, glyphs, or prompt builder | `src/` | [`src/CONTEXT.md`](src/CONTEXT.md) | `pnpm typecheck`, `pnpm build`, `tests/test_install_prompts.mjs` |
| Security posture, CSP headers, and leak gates | `scripts/`, `tests/` | [`SECURITY.md`](SECURITY.md) | `scripts/validate_skills.py`, `tests/test_validate_skills.py` |
| Repo map and release milestones | `./` | [`INDEX.md`](INDEX.md), [`CHANGELOG.md`](CHANGELOG.md) | `none` |

## Folder Map

```
AGENTS.md            Layer 1 Map and Routing Table (canonical)
CLAUDE.md            Pointer (@AGENTS.md)
INDEX.md             Directory subsystem and route map
CHANGELOG.md         Release and milestone history
SECURITY.md          Trust boundaries, CSP posture, and reporting policy
skills/              Layer 2 Room + MIT Agent Skills catalog (catalog.json + skills/*/SKILL.md)
src/                 Layer 2 Room + Next.js App Router directory UI and prompt builder
scripts/             Deterministic catalog, AST, leak, and UI-parity validators
tests/               Python unittest and Node test suites
inbox/, archive/     Optional gitignored local scratch folders (never deployed)
```

## Public Rules and Design System

1. Use the Warm Sand palette, Inter variable sans typography, monospace labels, and dark recessed cyan icon bezels defined in `src/app/globals.css`. Keep all UI additions consistent with those tokens.
2. Keep every skill 100% offline: zero network libraries, zero web scrapers, zero shell fetches, and zero invented quotations.
3. Keep all public copy free of em dashes (`\u2014` allowed only inside `slopmonster` test/detection assets) and free of private machine paths or credentials.
4. Read the target room `CONTEXT.md` before modifying `skills/` or `src/`.

## Verification Commands

- `python3 scripts/validate_skills.py --check-ui-parity --check-leaks --scope full`
- `python3 tests/test_deslop.py && python3 -m unittest discover -s tests -p "test_*.py"`
- `node --experimental-strip-types --test tests/test_install_prompts.mjs`
- `pnpm audit && pnpm typecheck && pnpm build`
