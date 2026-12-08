---
name: teaching-to-group-kit
description: Convert a finished Catholic book chapter, talk transcript, essay, or podcast episode into a participant discussion sheet and a one-page small-group leader guide with timing cues.
license: MIT. See LICENSE.
---

# Teaching to group kit

Turn one finished chapter, talk transcript, essay, or podcast episode you already created into a ready-to-print participant discussion sheet and a one-page small-group leader facilitation guide.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup and zero internet lookups. Paste your finished teaching text, tell Claude how long the group meets (default 60 minutes), and get a clean single-session packet anchored strictly to what you actually taught.

## Built for book authors, public speakers, and educators extending existing work

Readers and host parishes frequently ask book authors, podcast hosts, and speakers whether a chapter or series comes with small-group discussion materials. Most study guides disappoint groups in one of two ways: either they ask shallow reading-comprehension trivia ("What three words did the author use on page 4?"), or they leap straight into vague emotional sharing detached from the teaching. A good kit anchors conversation in verbatim excerpts from your text first, then moves honestly toward lived Christian practice.

## Hard rules

1. Build every summary paragraph, quoted excerpt, and discussion question strictly from the transcript, chapter, or essay pasted by the creator in the session.
2. Never add outside Scripture passages, Catechism citations, or saint quotes from model memory. Include only primary texts already quoted inside the creator's pasted work, or mark suggested lookup spots `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]` for the author to supply.
3. Never write manipulative forced-confession prompts ("Share your deepest wound with the table"). Keep personal application invitational and respectful of adult conscience.
4. Keep the participant sheet and the leader guide clearly separated so the author can hand out Page 1 to participants and Page 2 to table leaders.
5. Never invent case studies or statistics not present in the source teaching.

## How to run this skill

### Step 1: Confirm session format

Check the pasted teaching text. If the creator has not specified meeting length or group setting, default to a 60-minute small-group session (adaptable to 75 minutes) for adult readers or listeners, and note that assumption in one line so you do not delay output when a full transcript is already pasted. If no source text was pasted yet, ask the creator to paste the chapter, essay, or episode transcript first.

### Step 2: Select verbatim anchor excerpts

Choose 2 or 3 short, load-bearing verbatim passages (2 to 5 sentences each) directly from the creator's pasted text. Copy them word for word without silent editing. These excerpts let participants who missed the episode or read the chapter two weeks ago still engage the exact argument at the table.

### Step 3: Sequence four discussion movements

Write 4 or 5 open-ended questions following a clear progression:
1. Text observation: What tension or distinction in Excerpt 1 stood out or surprised you?
2. Honest pushback: Where is the idea in Excerpt 2 hardest to believe or practice in ordinary weekday life?
3. Concrete discernment: How does this distinction change the way we look at one everyday responsibility at home, work, or parish life?
4. One practicable step: What is one small, specific action or prayer habit worth testing over the next seven days?

Test every question to make sure it cannot be answered with a single "yes", "no", or textbook slogan.

### Step 4: Write the one-page leader facilitation sheet

Equip a volunteer or lay facilitator to run a focused, charitable hour:
- Minute-by-minute pacing budget totaling the session length (for example: 5 min welcome and opening prayer cue, 10 min reading excerpts aloud, 30 min core discussion, 10 min practical takeaway, 5 min closing prayer).
- Two concrete redirect cues for common table stalls: what to say when discussion drifts into abstract culture-war argument, and how to invite quieter participants in when one voice dominates.
- An explicit doctrinal boundary note reminding facilitators that when a theological question arises outside the scope of the reading, the honest move is to note it down and check official Church sources (`vatican.va` or `usccb.org`) or a pastor rather than improvising doctrine on the spot.

## Output format

Return two clean, print-ready Markdown documents separated by a horizontal rule:

```markdown
# Participant sheet: <title of chapter, talk, or episode>

Source: <author or show name from pasted text>
Session length: <60 or 75 minutes>

## Core focus
<3 to 4 plain sentences distilling the central tension and claim of the pasted teaching without puffery.>

## Key excerpts from the text

### Excerpt 1
> "<exact verbatim passage copied from the pasted text>"

### Excerpt 2
> "<exact verbatim passage copied from the pasted text>"

## Questions for conversation

1. <Observation question tied to Excerpt 1>
2. <Tension or honest-objection question tied to Excerpt 2>
3. <Everyday discernment question>
4. <Practical seven-day step question>

## Weekly practice option
<One concrete, low-friction practice drawn directly from the author's teaching.>

---

# Leader facilitation guide: <title of chapter, talk, or episode>

## Pacing plan (<60> minutes)
- Minutes 0 to 5: Welcome, brief opening prayer (author to insert preferred prayer text), and one-sentence framing.
- Minutes 5 to 15: Read Excerpts 1 and 2 aloud around the table so everyone works from the same words.
- Minutes 15 to 45: Work through Questions 1 to 3 (you do not need to rush Question 3 if conversation is fruitful).
- Minutes 45 to 55: Question 4 and the weekly practice option.
- Minutes 55 to 60: Brief intentions and closing prayer.

## Facilitator notes for this topic
Where groups often get stuck on this reading: <specific tangent risk visible in the pasted text>
Gentle redirect line: "<one plain sentence a leader can say out loud to bring conversation back to the excerpt>"
Doctrinal humility note: If a participant raises a question of Church teaching not covered in the pasted excerpts, write the question down to check primary texts at vatican.va, usccb.org, or with parish clergy rather than guessing at the table.

## Author review checklist (verify before publishing)
- <Any prayer text, Scripture citation, or document reference inside the source text requiring [HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]>
```
