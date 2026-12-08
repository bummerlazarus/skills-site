---
name: slopmonster
description: Score any draft out of 5 for AI-writing vocabulary, synthetic sentence flips, em dashes, reflex rule-of-three lists, and invented proof claims while protecting quoted prayers, creeds, and Scripture.
license: MIT. See LICENSE.
compatibility: Works in Claude Web and Claude Desktop with zero Python via the 5-group manual checklist below, or offline in terminal and Claude Code via python3 scripts/deslop.py.
metadata:
  upstream: github.com/ItsssssJack/SlopMonster
---

# SlopMonster

A fixed five-point audit for the habits that make prose sound written by a language model. It scores your draft out of 5, names every hit, and suggests a plain line edit while leaving your argument and quoted sources intact.

Adapted from [SlopMonster](https://github.com/ItsssssJack/SlopMonster) by Jack Roberts (MIT, see `LICENSE`) and the 41-rule no-slop pattern catalog from Every (MIT, see `references/noslop-patterns.md`), with three local editorial rules added: any em dash fails, British spellings fail in US copy, and Title Case section headings fail.

## Zero-Python mode for Claude Web and Claude Desktop

You do not need Python, a terminal, or local files to use this skill. When running inside Claude Web or Claude Desktop, read the draft directly against the five groups below in order, mark each group `PASS` (1 point) or `FAIL` (0 points), and total the score out of 5 before suggesting any edits. Do not soften a failing group into a pass.

If you are working in Claude Code or a local terminal, you can also run the offline deterministic regex scorer (`python3 scripts/deslop.py`) described under the CLI option below.

## Protected quotations (never flag or rewrite)

Never flag, alter, or paraphrase verbatim quoted text, titles of published works, or fixed liturgical and doctrinal texts whose exact wording carries authority, including:
- Scripture verses
- Creeds and traditional prayers
- Catechism paragraphs, conciliar passages, and papal quotations
- Named book titles or legal terms

If a phrase inside a direct quotation triggers a pattern, note in one short line that it belongs to a verbatim quote and keep it untouched.

## The five groups (one point each, total out of 5)

### Group 1: AI vocabulary

Model filler words such as `delve`, `seamless`, `unlock`, `elevate`, `journey`, `landscape`, `beacon`, `tapestry`, `testament`, `robust`, `foster`, `pivotal`, `leverage`, and `crafted`, plus British spellings in US English drafts (`colour`, `organise`, `centre`, `programme`, `behaviour`).

### Group 2: AI sentence shapes

Synthetic contrast flips such as `not just X, but Y` and the two-sentence reversal (`It's not A. It's B.`), broad openers (`whether you're X or Y`, `when it comes to`), throat-clearing (`here's the thing`, `that's where X comes in`), self-answering questions (`The result?`), padded connectors (`in order to`, `due to the fact that`, `it is important to note`), and leaked chat phrases (`Certainly,`, `Great question.`, `I hope this helps`).

### Group 3: Punctuation and heading formatting

Any em dash in prose. Four or more stacked hyphenated compound modifiers in a single sentence. Heavy semicolon chains in web or newsletter prose. Title Case section headings where sentence case belongs.

### Group 4: Rule-of-three rhythm

Reflex three-beat adjective or noun lists (`faster, smarter, and better` or `trusted, reliable and built to last`). A genuine list of three concrete facts or named sources is fine; call it a deliberate keep in one line when it is real information rather than rhythmic padding.

### Group 5: Invented social proof

Unverified headcounts or round numbers paired with audience nouns (`10,000+ readers`, `hundreds of parishes`, `thousands of listeners`) that are not backed by a cited source in the writer's notes.

Full word and shape reference: `references/signs-of-ai-writing.md`.

Deeper prose reference: `references/noslop-patterns.md` covers 41 structural tells that slip past word lists, including puffery bolted onto plain facts, trailing `-ing` commentary clauses (`highlighting`, `underscoring`), vague attribution (`many thinkers say`), and summary-recap endings. Check it whenever a draft scores 5/5 on surface tokens yet still sounds synthetic.

## Workflow

### Step 1: Score the draft as written

Score all five groups before proposing changes.

In Claude Web or Claude Desktop chat: inspect the draft group by group (`1` through `5`), quote the exact offending phrase for each hit, and report `score X/5`.

In Claude Code or local terminal (optional offline CLI, paths relative to this skill folder unless running from repository root):

```bash
python3 scripts/deslop.py draft.md                  # Markdown: skips code spans, fences, ~~struck~~ text
python3 scripts/deslop.py page.html                 # HTML: scores visible reader text only
python3 scripts/deslop.py --text "paste a draft"
python3 scripts/deslop.py draft.md --allow-proof    # keep verified numbers backed by a real source
python3 scripts/deslop.py draft.md --allow-em-dash  # relax to upstream density rule (2+ per sentence)
python3 scripts/deslop.py draft.md --allow-uk       # allow UK English spelling
```

Exit `0` means `5/5 CLEAN`. Exit `1` means dirty copy and prints every hit by group. Exit `2` means the script could not read or score the input (missing file, empty input, or invalid UTF-8); treat exit `2` as not run, never as a pass.

### Step 2: Suggest surgical line fixes

Treat every hit as a local line edit rather than a full rewrite of the writer's voice:
- Swap inflated vocabulary for the plain everyday verb or noun.
- Cut the negative setup clause in `not just X, but Y` and state `Y` directly.
- Replace each em dash with a period, comma, or colon.
- Break reflex three-item lists into the one or two items that carry real meaning.
- Never invent a replacement statistic. Mark unsupported counts `[needs verified source or cut]` instead.

Rewrite the full draft only when the writer explicitly asks you to apply the edits. By default, return the score and the line-by-line fix list so the writer stays in control.

### Step 3: Re-score after edits

Whenever you apply fixes, run a second pass across all five groups. Fixing an em dash or cutting a phrase often introduces a new tricolon or filler verb. Finish at `5/5`, with any kept list or protected quotation named explicitly.

## Regression tests for local script edits

If you modify `scripts/deslop.py`, run the top-level regression suite from the repository root:

```bash
python3 tests/test_deslop.py
```

Every detection rule pairs positive catches with must-stay-clean human sentences so false positives stay near zero.

## Output format

1. Score line (`Score: X/5` with `PASS` or `FAIL` listed for each of the five groups).
2. Protected quotes left untouched (if any Scripture, prayer, or cited excerpt appeared in the draft).
3. Numbered hits showing the exact line, the rule triggered, and a one-line plain-English fix.
