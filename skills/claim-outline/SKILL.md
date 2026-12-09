---
name: claim-outline
description: Turn sprawling talk transcripts, homily notes, or rough chapter drafts into a Minto SCQA and thesis-inversion outline that pairs every claim with real notes and flags evidence gaps.
license: MIT. See LICENSE.
---

# Claim outline

Convert a rambling voice memo, talk transcript, homily outline, or rough book-chapter dump into a clear, load-bearing argument structure before you spend hours polishing paragraphs.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup and zero internet lookups. Paste your rough notes or `/source-packet-prep` output, and this skill builds an honest outline where every section heading carries a real claim and every missing proof point is marked openly.

## Two tools behind this skill

### 1. Minto SCQA opening frame

Adapted from Barbara Minto's Pyramid Principle, SCQA keeps an introduction from wandering through three pages of background before reaching the point:
- Situation: The familiar reality or shared starting ground your reader already recognizes without debate (keep this context in the opening and never repeat it inside body sections).
- Complication: The specific tension, confusion, or practical failure that disrupts that starting ground.
- Question: The honest question raised by that complication.
- Answer: Your governing thesis stated in one or two plain sentences.

### 2. Thesis inversion check

Before outlining sections, invert your proposed Answer and ask: would a thoughtful, good-faith reader actually hold or live by the opposite?
- Weak truism: "Catholics should take prayer seriously." Nobody argues the opposite, so the essay will drift into pious platitudes.
- Real governing claim: "Treating mental prayer mainly as emotional stress relief causes beginners to quit the week consolation dries up." Reasonable people fall into the opposite habit every day, giving the essay real work to do.

## Hard rules

1. Work strictly from the notes, transcript, or source packet pasted by the writer in the session.
2. Never invent Scripture verses, Catechism citations, saint quotes, historical anecdotes, or survey numbers to bolster a section.
3. Whenever a claim in the outline lacks supporting evidence in the writer's notes, mark the slot `[EVIDENCE GAP: add lived example or verified primary excerpt from vatican.va / usccb.org]`.
4. Write section headings as complete declarative claims or sharp distinctions, never dead topic labels like `Introduction`, `More thoughts`, or `Conclusion`.
5. Never impose a forced three-part outline when the material naturally has two load-bearing movements or four. Let the evidence set the section count.

## How to run this skill

### Step 1: Extract the raw spine

Read the writer's pasted notes or transcript and identify:
- The central claim trying to emerge (even if it currently appears buried at the bottom of page four, where writers often discover their real point).
- Every concrete story, distinction, or verified excerpt (`S-01`, `S-02`) already present in the material.
- Tangent blocks that belong in a separate future piece rather than this draft.

If the writer gave only a bare two-word topic with zero notes, ask for a five-sentence brain dump of what prompted the piece and what they currently think is true about it.

### Step 2: Run the thesis inversion test

Draft the candidate Answer sentence, write out its plain negation, and verify that the negation describes a real confusion or competing view rather than a cartoon villain. If the candidate thesis fails inversion, sharpen it using the concrete tension already visible in the writer's notes and show both versions so the writer can confirm the shift.

### Step 3: Build the claim tree

Group supporting material into 2 to 5 logical sections ordered so each section earns the next:
- Under each claim heading, list the exact evidence items pulled from the writer's notes (quoting `S-ID` numbers if a source packet was pasted, or naming the specific story/note).
- Note where the reader's strongest counterargument (from `/audience-angle-brief`, if present) gets answered directly rather than brushed aside.
- Flag every unbacked assertion with an explicit evidence-gap marker.

### Step 4: Quarantine good tangents

Writers hate losing good lines, which is why tangents clog rough drafts. Collect off-spine stories or side arguments in a short `Saved for a separate piece` box at the bottom so cutting them feels safe.

## Output format

Return the finished outline in clean Markdown:

```markdown
# Claim outline: <working title>

Target format and length: <essay / chapter / talk / episode>

## 1. SCQA opening frame
Situation: <1 to 2 plain sentences>
Complication: <1 to 2 plain sentences>
Question: <the single question the piece answers>
Governing answer (thesis): <1 to 2 plain sentences>

## 2. Thesis inversion check
Opposite claim tested: "<the plausible habit or view a thoughtful reader actually holds>"
Verdict: <Pass (real tension) or Sharpened from truism>

## 3. Section-by-section claim outline

### Section 1: <Declarative claim heading in sentence case>
Purpose in the argument: <one sentence>
Evidence from your notes:
- <Story, observation, or verified excerpt S-ID from pasted material>
Evidence gaps to fill before drafting:
- <None, or [EVIDENCE GAP: specific primary source or concrete example needed]>

### Section 2: <Declarative claim heading in sentence case>
Purpose in the argument: <one sentence>
Reader objection addressed here: <fair restatement of the pushback answered in this section>
Evidence from your notes:
- <Story, observation, or verified excerpt S-ID>
Evidence gaps to fill before drafting:
- <None, or [EVIDENCE GAP: ...]>

(Continue for each load-bearing section, ending with a concrete closing movement rather than a repetitive recap.)

## 4. Saved for a separate piece (cut from this outline)
- <Tangent or second essay idea preserved from the raw notes>

## 5. Verify before publishing
- <Any citation or factual claim mentioned in the notes that still requires [HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]>
```

## Handoff

Ask the writer whether the governing Answer matches what they truly want to stand behind, and invite them to fill any `[EVIDENCE GAP]` slots before drafting full prose. If the governing claim still sounds obvious, run `/thats-interesting` first; if the piece expands into a multi-section proposal, book chapter blueprint, or ministry strategy memo requiring deep MECE trees, continue with `/pyramid-principle`.
