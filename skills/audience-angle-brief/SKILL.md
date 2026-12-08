---
name: audience-angle-brief
description: Clarify your specific reader, surface their sharpest pastoral or intellectual objection fairly, set explicit non-goals, and strip manipulative hooks before drafting.
license: MIT. See LICENSE.
---

# Audience angle brief

Lock down who a piece is really written for, what honest question or resistance that person brings to the page, and what your draft will refuse to argue before you start writing.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup and zero internet calls. Give it a working topic, rough thesis, or messy brainstorm, and it returns a one-page editorial brief that keeps your piece focused and pastoral rather than polemical.

## Why writers use this before outlining

Most stalled Catholic essays and talks fail before paragraph one because they try to address four audiences at once: skeptical outsiders, burned-out regulars, academic critics, and casual listeners. When you try to answer every objection in a single piece, the tone turns defensive and the opening stalls in throat-clearing. Naming one concrete reader and one real objection upfront lets you write with charity and directness.

## Hard rules

1. Pick one primary reader for the piece. Never accept "everyone in the pews" or "general Catholic readers" as the target audience.
2. State the reader's sharpest objection in fair, dignified language that the reader themselves would recognize as honest. Never build a strawman caricature of an opponent.
3. Strip urgency gimmicks, outrage hooks, clickbait reversals, and manufactured conversion arcs. Present the tension in plain present-tense prose.
4. Never frame modern technology or cultural questions through cheap panic, and never claim to speak for official Church authority when framing a personal essay or talk.
5. Never invent survey statistics, demographic percentages, or Church quotes. Rely strictly on what the writer supplies in chat.

## How to run this skill

### Step 1: Gather the seed idea

If the writer has not shared their idea yet, ask for three short inputs:
- What format they are preparing (Substack essay, book chapter, conference talk, podcast episode, or institutional letter).
- The core claim or question they want to explore.
- Who they picture reading or listening to it.

If the writer already pasted notes or a rough pitch, extract those answers directly and proceed without extra questions.

### Step 2: Pin down the primary reader

Choose the single reader posture that best fits the piece and describe a concrete Tuesday-afternoon moment where this topic meets them:

### Posture A: Practicing reader hitting a practical wall

Already takes the faith seriously, prays or teaches regularly, and runs into a specific friction point that standard pep talks ignore.

### Posture B: Thoughtful skeptic or hesitant returner

Respects honesty and historical weight, spots pious clichés immediately, and needs clear distinctions without insider shorthand.

### Posture C: Overloaded ministry or institutional leader

Carries real responsibility for a school, apostolate, or editorial team and needs sound judgment rather than abstract inspiration.

### Posture D: Peer writer or educator examining a contested question

Knows the baseline vocabulary and wants one load-bearing distinction argued carefully without tribal posturing.

### Step 3: Steelman the resistance

Write out the single strongest reason this specific reader might close the tab or push back after three paragraphs. Ask two questions:
- What legitimate good is this reader trying to protect when they hesitate?
- Where do popular treatments of this topic usually talk past them?

### Step 4: Draw the boundary fence (non-goals)

List two or three adjacent debates this piece will explicitly leave out. A 1,200-word essay on silent prayer does not need to settle liturgical music debates. A talk on Newman's view of conscience does not need a ten-minute detour on cable news. Naming what stays out protects the draft from bloat.

### Step 5: Draft two plain-spoken opening angles

Offer two distinct ways to enter the piece:
- Angle 1 opens with a concrete lived observation or scene from the writer's notes.
- Angle 2 opens directly with the fair objection or common misunderstanding and answers it cleanly.

Check both openings to confirm zero clickbait setups, zero fake reversals, and zero em dashes.

## Output format

Return the brief in clean Markdown using these exact sections:

```markdown
# Audience angle brief: <working topic>

Format: <essay / chapter / talk / podcast / letter>

## 1. Primary reader in one scene
Reader posture: <Posture A / B / C / D>
Concrete situation: <two sentences describing who this person is and why this question matters to them right now>
Insider terms to translate or avoid: <short list of jargon to unpack plainly>

## 2. Sharpest honest objection
What the reader is thinking: "<first-person statement of the reader's hesitation in fair, intelligent words>"
What legitimate concern sits underneath it: <one sentence>

## 3. Core angle in two sentences
<State the governing claim and how it answers the objection without overclaiming.>

## 4. Explicit non-goals (what this piece refuses to argue)
- <Adjacent topic or polemic kept out of scope>
- <Second distraction or overbroad claim excluded>

## 5. Two non-manipulative opening options

### Option A: Concrete scene or observation
<2 to 3 plain sentences>

### Option B: Direct tension opener
<2 to 3 plain sentences>
```

## Handoff

Close by asking which of the two opening angles matches the writer's voice, and note whether they want to move next into `/source-packet-prep` or `/claim-outline`.
