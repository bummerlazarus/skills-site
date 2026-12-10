---
name: scaffold-project
description: Set up an organized workspace for a book manuscript, newsletter series, or podcast archive using a short routing map, room notes, and a light topic wiki in local folders or Claude Web Projects.
license: MIT. See LICENSE.
metadata:
  method: Interpretable Context Methodology (ICM) by Jake Van Clief
---

# Scaffold project

Organize a multi-session creative project so Claude loads only the notes relevant to today's task instead of wading through dozens of unsorted drafts.

Based on Jake Van Clief's Interpretable Context Methodology (ICM, MIT License), adapted for writers, book authors, public speakers, and podcast hosts working in either local folders or cloud-only Claude Web Projects.

Method source: Van Clief and McDermott, "Interpretable Context Methodology: Folder Structure as Agentic Architecture" (2026), https://arxiv.org/abs/2603.16021. Jake Van Clief teaches ICM on YouTube at https://www.youtube.com/@JEVanClief.

## Examples of when to use this skill

- You are starting a 10-chapter Catholic trade book manuscript and want chapter drafts, primary-source packets, and editorial decisions separated cleanly across months of writing.
- You write a weekly Substack or email series and want past issue archives, voice rules, and upcoming topic ideas organized without repeating instructions every chat.
- You host a seasonal podcast or speaking series and want guest prep packets, raw transcripts, and finished episode notes stored in predictable locations.

## Two ways to run this skill (pick the one matching your app)

### Mode A: Local folder workspace (Claude Desktop, Cowork, or Claude Code)

When Claude has access to a folder on your computer, this skill creates the folder map and starter Markdown files directly on disk without overwriting anything that already exists.

### Mode B: Cloud project workspace (Claude Web or Claude Projects without disk access)

When you are chatting inside a browser window without local folder access, you need zero terminal commands. Tell Claude you are using Claude Web Projects, and this skill outputs ready-to-copy blocks you can paste directly into your Project Instructions and Project Knowledge shelf (`AGENTS.md` map, `plan.md`, and `wiki-index.md`).

## The three ICM layers

### Layer 1: The map (`AGENTS.md`)

One short file at the top of the project (kept under 60 lines) explaining what the project is, who it serves, and a routing table telling Claude where to look for each kind of task.

### Layer 2: The rooms (`CONTEXT.md`)

One subfolder (or Project document prefix) per distinct kind of work, such as `chapters/`, `sources/`, or `episodes/`. Each room carries a short `CONTEXT.md` holding rules for that room alone so research notes do not crowd prose-polishing sessions.

### Layer 3: The tools

Reusable skills (such as `/source-packet-prep`, `/claim-outline`, or `/citation-and-quote-audit`) listed in the routing table next to the tasks where they help.

## Safety rules before creating anything

1. In Mode A (local folders), build inside the exact folder the creator named or opened. Never guess a path, and never create a nested subfolder workspace inside an existing `AGENTS.md` workspace. If an `AGENTS.md` already sits above you, offer to add a room to it instead.
2. Check existing files first. Never delete or overwrite any file on disk. If a file already exists at a target name, leave it untouched and list it as skipped at the end.
3. If the creator has not told you whether they want local folders (Mode A) or copy-paste Claude Project blocks (Mode B) and no local filesystem tool is active, default automatically to Mode B so browser users get immediate usable templates.
4. Pick the simplest tier below that fits the project. Default to Tier 2 when unsure.

## Choosing the right project size

### Tier 1: Single-piece micro setup

Best for a standalone talk, long essay, or one-off white paper spanning two or three work sessions. Creates only the top-level map (`AGENTS.md` plus `CLAUDE.md` in local mode).

### Tier 2: Standard creator workspace (default)

Best for a recurring newsletter, seasonal podcast, or single-author book project. Includes the top-level map, `plan.md`, `inbox/` for raw notes, `archive/` for published or retired drafts, and `wiki/` for durable editorial decisions.

### Tier 3: Multi-room studio workspace

Best when one project combines distinct workflows with separate rules, such as `manuscript/`, `source-packets/`, and `companion-study-guide/`. Adds one folder per room, each with its own `CONTEXT.md` and a row in the main routing table.

## Templates to generate

### 1. Project map (`AGENTS.md`)

Fill in real details from what the creator told you about their book, series, or show:

```markdown
# <Project title>

<Two or three plain sentences: what this project is, who the reader or listener is, and what finished work looks like.>

## Routing table

| Task | Location | Read first | Helpful skills |
|:---|:---|:---|:---|
| Check goals and current schedule | / | plan.md | none |
| Triage raw voice notes and clippings | inbox/ | AGENTS.md | source-packet-prep |
| Check durable voice, citation, or series decisions | wiki/ | wiki/index.md | none |

## File naming

- Working drafts: lowercase words with hyphens and stage at the end, such as `ch03-conscience-draft.md` or `ep14-newman-final.md`.
- Dated notes and issues: `YYYY-MM-DD-topic.md`.

## House rules

- Keep this map under 60 lines so it fits on one screen. Put room-specific details inside that room's CONTEXT.md.
- Never overwrite or delete finished drafts. Move retired versions to archive/.
- Store each durable decision or verified citation rule in one wiki note and link to it instead of duplicating rules across files.
```

### 2. Claude pointer file (`CLAUDE.md`, Mode A local folders only)

In local folder setups, create `CLAUDE.md` next to `AGENTS.md` containing one exact line so Claude Desktop and Claude Code import the canonical map automatically:

```markdown
@AGENTS.md
```

Never put separate instructions inside `CLAUDE.md`. If `CLAUDE.md` already exists on disk, leave it untouched and offer to add `@AGENTS.md` at the top.

### 3. Single project plan (`plan.md`)

Keep all milestones and active tasks in one place rather than splitting across multiple checklists:

```markdown
# <Project title> plan

## Goal
<One or two plain sentences describing the finished manuscript, series, or season.>

## Publishing rhythm or milestones
- <Key milestone, chapter target, or weekly cadence>

## Next tasks
- [ ] <First concrete writing or source-gathering task>
```

### 4. Room guide (`<room>/CONTEXT.md`, Tier 3 only)

```markdown
# <Room name>

## Purpose
<One or two sentences describing what work happens here.>

## Inputs
<What notes, transcripts, or source packets enter this folder.>

## Outputs
<What finished chapters, scripts, or guides leave this folder.>

## Room rules
- <Specific editorial, citation, or formatting rule for this room>
```

### 5. Light project wiki (`wiki/index.md`)

`wiki/` stores short, durable project decisions: which Scripture translation the book uses, recurring series terms, guest bio standards, or style rulings. Start `wiki/index.md` clean with a heading and add one short file per decision as the project grows (updating existing notes when a decision changes rather than creating duplicates). Do not create a `memory.md` file up front; create one later only if a non-obvious workflow quirk appears.

## Finishing checklist

1. In Mode A, show the exact folder tree created and list any existing files left untouched.
2. In Mode B, present three clean copyable blocks (`Project Instructions` from `AGENTS.md`, `plan.md`, and `wiki-index.md`) with one-sentence instructions on pasting them into a Claude Project.
3. Replace every `<...>` bracketed blank with real project details, or ask one concise question for any detail still missing.
