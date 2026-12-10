# Catholic Creator Skills

Zero-network Agent Skills for Catholic writers, speakers, podcasters, and educators, paired with a static Next.js directory app.

Created by Edmund Mitchell under the MIT License. Every skill in this repository runs 100% offline inside your chat or local workspace without web scrapers, hidden API calls, or model-memory quote fabrication.

## Catalog overview

### 01. Before you create

- `source-packet-prep`: Organize raw research notes, transcripts, and pasted Scripture or Catechism excerpts into a numbered pre-draft packet with explicit missing-source flags.
- `audience-angle-brief`: Narrow a broad topic to one concrete reader scene, state their strongest hesitation fairly, and list adjacent debates the piece leaves out.
- `scaffold-project`: Set up a persistent book manuscript, newsletter series, or podcast workspace in local folders or browser-based Claude Web Projects.

### 02. Building the work

- `claim-outline`: Convert talk transcripts, homily notes, or rough chapter outlines into a Minto SCQA spine with thesis inversion and explicit evidence gaps.
- `teaching-to-group-kit`: Package a finished book chapter, talk transcript, or podcast episode into a printable participant discussion sheet and 60-minute small-group leader guide.
- `repurpose-channel-pack`: Adapt one finished essay, talk, or podcast transcript into timestamped chapters, show notes, verbatim pull-quotes, a reference verification list, short posts, and a plain email teaser.
- `newsletter-issue-prep`: Shape rough weekly notes into a calm four-beat Substack or email blueprint with honest sentence-case subject lines and a cleanly separated postscript.

### 03. Reviewing and publishing

- `citation-and-quote-audit`: Cross-check every direct quotation, Scripture verse, Catechism paragraph number, papal title, saint attribution, and statistic strictly against primary excerpts pasted in chat.
- `theology-precheck`: Separate cited Magisterial teaching from personal prudential opinion using only creator-pasted primary excerpts, routing uncited doctrinal claims to a `vatican.va` and `usccb.org` human verification list.
- `slopmonster`: Score any draft out of 5 across AI vocabulary, synthetic sentence flips, em dashes, reflex rule-of-three lists, and unverified headcounts while protecting quoted prayers, creeds, and Scripture.

### 04. Thinking & agent patterns

- `thats-interesting`: Test and sharpen an assumption-reversing thesis using Murray S. Davis's sociology of interesting propositions before outlining or drafting.
- `pyramid-principle`: Build clear R1/R2 memos, proposals, chapters, and strategy cases using Barbara Minto's answer-first SCQA, MECE logic trees, and assertion headings.
- `theory-of-constraints`: Diagnose the single constraint capping throughput in a creator workflow, team, or apostolate and sequence focus and conflict-resolution moves.
- `augustin-review-agent`: Set up a persistent, strictly read-only, source-locked Catholic doctrine reviewer agent blueprint (`Read, Grep, Glob` only, five-tier authority ladder, non-blocking gap reporting).

## Installing the skills

### Option 1: Claude Web and Claude Desktop (no terminal required)

1. Open any skill page in the directory (or run the app locally) and click `Copy for Claude App`.
2. Paste the copied prompt into a new Claude Web or Claude Desktop chat (with `Skills` and `Code execution and file creation` turned on in `Settings`), or paste `skills/<slug>/SKILL.md` directly into a Claude Project's instructions.
3. Upload the generated `.zip` archive in `Settings -> Skills`, or invoke `/<skill-slug>` directly inside your project chat.

Note on `slopmonster`: Claude Web and Claude Desktop users do not need Python or a terminal. Claude runs the five-group manual checklist in `skills/slopmonster/SKILL.md` directly in chat.

### Option 2: CLI and Claude Code

Install the full 14-skill catalog or a single skill with the Agent Skills CLI:

```bash
npx skills@1.9.0 add bummerlazarus/skills-site
npx skills@1.9.0 add bummerlazarus/skills-site --skill source-packet-prep
```

Or copy any `skills/<slug>/` folder directly into `~/.claude/skills/<slug>/`.

## Repository layout

- `AGENTS.md` / `CLAUDE.md` / `INDEX.md` / `CHANGELOG.md` / `SECURITY.md`: Layer 1 repository map, subsystem index, release history, and security policy.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): how to suggest a skill, report a bug, or open a pull request.
- `skills/`: Self-contained Agent Skill folders (`SKILL.md`, optional `references/`, optional offline `scripts/deslop.py` for `slopmonster`), `skills/CONTEXT.md`, and `skills/catalog.json`.
- `scripts/validate_skills.py`: Deterministic validator checking catalog schema, YAML frontmatter, zero-network AST and text purity, delimiter boundaries, leak regexes, and UI parity.
- `tests/`: Python unit tests for `validate_skills.py` and `slopmonster/scripts/deslop.py`, plus Node tests for `src/lib/installPrompts.ts`.
- `src/`: Next.js App Router directory (`/`, `/skills/[slug]`) with hardened HTTP headers (`next.config.ts`) and server-only Claude App install prompts (`src/lib/installPrompts.ts`).
- `LICENSE`: Root MIT License (`Edmund Mitchell`).

## Verification and build commands

Run the Python validators, unit tests, and Node prompt-boundary tests:

```bash
python3 scripts/validate_skills.py --check-ui-parity --check-leaks --scope full
python3 tests/test_deslop.py
python3 -m unittest discover -s tests -p "test_*.py"
node --experimental-strip-types --test tests/test_install_prompts.mjs
```

Run security audit, TypeScript validation, and build the Next.js production bundle:

```bash
pnpm audit
pnpm typecheck
pnpm build
```

## License and credits

Released under the [MIT License](LICENSE) (`Edmund Mitchell`).

- `scaffold-project` builds on the Interpretable Context Methodology (ICM) by [Jake Van Clief](https://www.youtube.com/@JEVanClief) (MIT License). Paper: [Interpretable Context Methodology: Folder Structure as Agentic Architecture](https://arxiv.org/abs/2603.16021) (Van Clief and McDermott, 2026).
- `slopmonster` adapts [SlopMonster](https://github.com/ItsssssJack/SlopMonster) by Jack Roberts (MIT License, preserved in `skills/slopmonster/LICENSE`) and the no-slop pattern catalog from Every (MIT License).
- `thats-interesting` draws cleanly on Murray S. Davis (*"That's Interesting!"*, 1971); `pyramid-principle` applies concepts from Barbara Minto's Pyramid Principle; `theory-of-constraints` applies concepts from Eliyahu M. Goldratt's Theory of Constraints. The MIT License applies strictly to the original clean-room skill files in this repository.
