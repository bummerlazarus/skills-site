# Skills Room (`skills/`)

Layer 2 contract for authoring, updating, and validating zero-network Agent Skills and catalog metadata.

## Inputs

- Clean-room concept, workflow, or methodology grounded in verified public craft or creator-supplied source patterns.
- Target slug in `kebab-case`, placed at `skills/<slug>/SKILL.md`, registered in `skills/catalog.json`.

## Process

1. Keep `SKILL.md` concise (`<= 500` lines), starting with YAML frontmatter containing exact matching `name` (`<slug>`), `description` (`15..420` characters), and `license: MIT. See LICENSE.`.
2. Enforce strict zero-network purity:
   - Never import networking, subprocess, or dynamic execution modules in optional `scripts/*.py` (`urllib`, `requests`, `http`, `socket`, `subprocess`, `importlib`, `eval`, `exec`).
   - Never instruct agents to run shell HTTP fetch tools, external web search/fetch connectors, or unverified memory recall.
3. Enforce clean-room MIT hygiene:
   - Never embed private local filesystem paths, credentials, internal agent names, private client references, or verbatim commercial book excerpts.
   - Include an explicit third-party credit/methodology separation note when adapting published intellectual frameworks.
   - Never insert `===== FILE:` or `===== END FILE =====` prompt delimiter lines inside skill files.
   - Avoid em dashes (`\u2014`) in skill Markdown and catalog strings (`slopmonster` detection fixtures exempt only).
4. Mirror every addition or removal accurately in `skills/catalog.json` (`categories`, `skills`, `workflows`, `heroStreamPrompts`) before updating `src/data/skills.ts`.

## Outputs

- `skills/<slug>/SKILL.md` (plus optional offline `references/` or `scripts/`)
- Updated `skills/catalog.json`

## Verification

Run after any edit inside `skills/`:

- `python3 scripts/validate_skills.py --check-leaks --scope full`
- `python3 skills/slopmonster/scripts/deslop.py skills/<slug>/SKILL.md` (must exit `0` with `5/5 CLEAN`)
- `python3 tests/test_deslop.py && python3 -m unittest discover -s tests -p "test_*.py"`
