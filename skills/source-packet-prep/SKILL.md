---
name: source-packet-prep
description: Organize scattered research notes, interview transcripts, and pasted Scripture or Catechism excerpts into a clean pre-draft source packet with explicit missing-citation markers and zero web scraping.
license: MIT. See LICENSE.
---

# Source packet prep

Turn a messy pile of research notes, book highlights, talk transcripts, and pasted Church excerpts into one organized reference packet before you write a word of prose.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup, zero terminal commands, and zero internet lookups. Paste your raw notes directly into chat and let this skill sort what you actually have from what still needs a primary-source check.

## Why start here

Drafting from half-remembered quotes and scattered tabs invites two mistakes: attributing a paraphrase as a direct quotation, or letting an AI assistant fill a citation gap from memory. Building a clean source packet first locks your real evidence in place so every later outline or draft stays honest.

## Hard rules

1. Work strictly from the text the writer pasted or uploaded in the current session.
2. Never retrieve external web pages, run search queries, or supply missing Scripture verses, Catechism paragraphs, papal passages, or saint quotes from model memory.
3. Never repair or silently complete a partial quote. Keep verbatim text exact to the character, including punctuation and capitalization.
4. Whenever a note names a verse, Catechism paragraph, conciliar document, papal letter, saint attribution, historical date, or statistic without the verbatim source text attached, tag it `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]` and log it under the verification checklist at the end.
5. Keep quoted text separate from the writer's own commentary so commentary never masquerades as Magisterial teaching or direct citation.

## How to run this skill

### Step 1: Collect or confirm inputs

If the writer has not pasted their notes yet, ask for:
- The working topic or format (essay, book chapter, homily or talk prep, podcast episode, or study guide).
- Any raw notes, voice-memo transcripts, reading highlights, or pasted primary-source excerpts they want to use.

If notes are already present, go straight to Step 2 without asking redundant intake questions.

### Step 2: Classify every item by provenance

Assign every distinct piece of material a short ID (`S-01`, `S-02`, `S-03`) and place it into one of four provenance buckets:

### Bucket A: Verified verbatim excerpts

Exact text pasted by the writer alongside a specific citation, such as a named Scripture translation and verse, a Catechism paragraph number (`CCC`), an encyclical title and section number, a liturgical text, or a book title with author and page number.

### Bucket B: Unverified references and half-remembered quotes

Paraphrases, partial quotes, saint sayings without a named work and chapter, numbers without a cited report, or bare citations (`"check CCC on prayer"`, `"Newman quote on conscience"`) where the exact primary text was not pasted.

### Bucket C: Personal scenes and first-hand examples

First-hand scenes, pastoral anecdotes, interview quotes from the writer's own conversations, or practical examples that belong to the writer's lived experience rather than external bibliography.

### Bucket D: Core tensions and candidate claims

Questions, distinctions, counterarguments, or rough thesis lines buried inside the raw notes that could anchor the piece later.

### Step 3: Flag hidden attribution traps

Scan Bucket A and Bucket B specifically for common Catholic publishing hazards:
- Apocryphal or widely misattributed saint sayings where no specific book, letter, or sermon is named.
- Scripture quotes missing a named translation (such as RSV-2CE, Douay-Rheims, or NABRE) when exact wording matters.
- Catechism or conciliar references missing paragraph numbers.
- Secondary-blog quotes treated as primary Magisterial documents.
- Dates, survey percentages, or historical claims lacking a primary source.

Do not guess whether a quote is genuine from model memory. If the exact primary source and text are not in the pasted notes, flag the item for human lookup.

## Output format

Return the finished packet in clean Markdown using these exact sections:

```markdown
# Source packet: <working topic>

Format target: <essay / chapter / talk / podcast / newsletter>
Items cataloged: <count> (<verified count> verbatim, <unverified count> flagged for primary-source check)

## 1. Verified verbatim excerpts (safe to quote directly)

### S-01: <short source label>
Citation provided: <exact book, document, translation, section, or page from user notes>
Verbatim text:
> "<exact pasted excerpt without edits>"
Notes on context: <one plain sentence from the user's notes, if any>

## 2. Personal scenes and concrete examples

### S-02: <short scene or example label>
Source: Writer's own notes or interview transcript
Detail: <concise summary keeping names, places, and concrete details intact>

## 3. Candidate claims and distinctions surfaced in your notes

- <Claim or distinction 1, referencing S-01 or S-02>
- <Claim or distinction 2, referencing S-03>

## 4. Verify before publishing (do not quote as verbatim yet)

### S-03: <unverified quote, reference, or number>
What appeared in notes: <what the writer pasted or wrote>
Gap: <missing verbatim text / missing paragraph number / missing named work / missing translation>
Action: [HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]
```

## Handoff to drafting or outlining

End with two short lines telling the writer:
1. Which claims in their packet already carry strong verbatim or personal evidence.
2. Which specific items in Section 4 they should paste from `vatican.va`, `usccb.org`, or the printed book before running `/claim-outline`, `/theology-precheck`, or `/citation-and-quote-audit`.
