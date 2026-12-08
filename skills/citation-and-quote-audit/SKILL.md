---
name: citation-and-quote-audit
description: Cross-check every direct quote, Scripture verse, Catechism paragraph, papal reference, saint attribution, and statistic in a draft strictly against your pasted source packet.
license: MIT. See LICENSE.
---

# Citation and quote audit

Audit a finished article, book chapter, talk script, newsletter, or study guide so no misquoted verse, apocryphal saint aphorism, wrong Catechism paragraph number, or unbacked statistic slips into print.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup and zero internet calls. Paste your draft alongside your source packet (or paste the draft by itself to generate a complete primary-source verification checklist).

## Why model memory is never a citation check

Asking an AI assistant "Are all the quotes in my essay accurate?" without pasting primary texts is one of the riskiest habits in religious publishing. Language models routinely stamp famous internet misattributions as "accurate" because those misquotes appear thousands of times in training data. This skill enforces the opposite discipline: a quotation counts as verified only when its exact primary text was pasted into the current session and matches character for character. Everything else goes onto an explicit pre-publish human lookup list.

## Hard epistemic rules

1. Never verify, confirm, silently correct, or supply any quotation, verse number, Catechism paragraph (`CCC`), papal or conciliar reference, saint attribution, date, or statistic from model weights.
2. Operate strictly on two inputs in the current chat: the writer's draft and any primary-source excerpts the writer explicitly pasted as reference material.
3. If the writer submits a bare draft with zero pasted source excerpts, extract every single direct quote, indirect attribution, doctrinal citation, and numerical claim in the draft and mark each one `UNVERIFIED IN SESSION` with `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]`. Never mark a quote verified just because you recognize it.
4. Keep finished prose clean. Collect all verification flags and gaps inside the structured audit report and `Verify before publishing` checklist rather than injecting inline brackets into the writer's clean copy (unless the writer explicitly asks for an annotated draft).

## What this audit inspects

### 1. Direct quotations and block quotes

Every string inside quotation marks or Markdown blockquotes (`>`):
- Exact wording and punctuation (including any ellipsis cuts `...`) compared against the pasted source excerpt.
- Named speaker, author, document title, and section, chapter, or page number.

### 2. Scripture citations

- Book name and chapter-and-verse numbers matched against the pasted biblical excerpt.
- Named translation (for example RSV-2CE, NABRE, or Douay-Rheims) noted consistently, flagging if a draft mixes translations without saying so or quotes a verse without naming the translation when copyright attribution requires it.

### 3. Magisterial and patristic references

- Catechism paragraph numbers (`CCC`), ecumenical council constitutions or decrees, papal encyclicals or apostolic exhortations, Code of Canon Law canons, and liturgical texts.
- Patristic and saint attributions, paying special attention to short, punchy one-liners attributed to saints without a named work, book, or letter number.

### 4. Historical dates and numerical claims

- Years, council dates, biographical details, survey percentages, and audience or parish counts checked strictly against pasted source material.

## How to run this skill

### Step 1: Inventory every auditable item in the draft

Read the draft line by line and assign every quote or citation (including saint attributions, historical dates, and numerical claims) a sequential audit ID (`Q-01`, `Q-02`, `Q-03`), recording the paragraph or heading where it appears.

### Step 2: Compare against pasted session sources

Classify each `Q-ID` into one of four strict statuses:
- `VERIFIED MATCH`: Exact wording and citation match a primary excerpt pasted by the writer in this session.
- `WORDING OR CITATION DRIFT`: A matching source excerpt was pasted in this session, and the draft differs in wording, drops a qualifying clause, or cites the wrong paragraph/verse number. Show the exact diff.
- `PARAPHRASE PRESENTED AS QUOTE` (or `QUOTE PRESENTED WITHOUT MARKS`): Wording blends paraphrase inside quotation marks, or lifts verbatim phrases without quotation marks.
- `UNVERIFIED IN SESSION`: No verbatim primary-source excerpt for this item was pasted in the current chat. Emit `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]` (or book/report check for non-ecclesial sources).

### Step 3: Check translation and attribution notices

List which Scripture translations or copyrighted editions appear in the draft so the writer can include the accurate publisher attribution line required for their publication format (never generate boilerplate permission claims that the writer has not confirmed).

## Output format

Return the audit in clean Markdown:

```markdown
# Citation and quote audit: <draft title>

Source packet provided in session: <Yes (count of pasted excerpts) / No (bare-draft extraction mode)>
Total items audited: <count>
- Verified match against pasted packet: <count>
- Wording or citation drift found: <count>
- Unverified in session (human primary-source check required): <count>

## 1. Mismatches and drift to fix immediately

### Q-<NN>: <location in draft>
Draft text: "<exact line in draft>"
Pasted source text: "<exact line in pasted source packet>"
Issue: <wording mismatch / wrong paragraph number / paraphrase inside quotes>
Suggested fix: <exact corrected line matching the pasted source>

(Write "None detected against pasted sources." if zero drift items exist.)

## 2. Verify before publishing (no primary excerpt pasted in session)

### Q-<NN>: <location in draft>
Claim or quote in draft: "<exact quote, attribution, or statistic>"
Missing proof: <exact book/letter title, paragraph number, translation, or primary report needed>
Status: [HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]

## 3. Verified matches (confirmed against pasted excerpts)

- Q-<NN> (<location>): Matches pasted <source citation> verbatim.

## 4. Copyright and translation check
- <Note on named Scripture translation consistency and publisher credit to confirm before publishing.>
```
