---
name: repurpose-channel-pack
description: Adapt one finished Catholic essay, talk transcript, or podcast episode into timestamped chapters, show notes, verified pull-quotes, a mentioned-sources checklist, short posts, and an email teaser.
license: MIT. See LICENSE.
---

# Repurpose channel pack

Turn one finished anchor piece (a podcast episode transcript, recorded talk, long Substack essay, or book chapter) into a complete, faithful publishing pack for your show notes, video description, social channels, and email list without rewriting your ideas into hype.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup and zero internet calls. Paste your finished essay or episode transcript once, and get every downstream channel asset bounded strictly to words and claims that actually appear in your piece.

## Built for long essays, recorded talks, and full podcast transcripts

Most AI repurposing prompts ruin serious Catholic work by flattening theological nuance into breathless viral threads, fabricating punchy soundbites the guest never spoke, or dropping em-dash clichés into every line. This skill treats your anchor essay or podcast transcript as a closed factual boundary: pull-quotes stay word-for-word verbatim, episode chapters follow real topic shifts, and every book or Church document mentioned aloud gets queued for primary-source link checking before show notes go live.

## Hard rules

1. Draw every chapter heading, summary, pull-quote, social post, and email teaser strictly from the anchor essay or transcript pasted in the session.
2. Never invent guest quotes, compress two separate paragraphs into a fake "verbatim" quote, or add claims, Scripture verses, or statistics absent from the anchor text. Light filler-word cleanup (`"um"`, `"uh"`, repeated false starts in raw audio transcripts) is allowed only if explicitly labeled `(cleaned transcript excerpt)`; otherwise quote exact words.
3. Never use engagement-bait hooks (`"99% of Catholics get this wrong"`, `"A thread:"`, `"Buckle up"`), synthetic flips (`"It's not X, it's Y"`), or em dashes.
4. Extract every book title, author, Scripture reference, Catechism paragraph, papal encyclical, saint quote, or external study mentioned in the essay or episode into a dedicated `Mentioned sources to verify before publishing` list so the producer or writer can attach accurate links.

## How to run this skill

### Step 1: Check the pasted anchor text and channel needs

Inspect what the creator pasted:
- If it is an audio or video transcript (with or without `MM:SS` / `HH:MM:SS` timecodes), include full podcast/video chaptering, guest/host speaker attribution on pull-quotes, and episode show notes.
- If it is a written essay or chapter without timestamps, index the chapter outline by section headers instead of invented timestamps, and adapt show notes into an audio/YouTube companion summary in case the author records a reading.

If no anchor piece has been pasted yet, ask the creator to paste the finished draft or transcript first.

### Step 2: Build timestamped chapters and show notes

For transcripts carrying timestamps:
- Identify real conversational turns every 4 to 10 minutes (`00:00` first, using the exact timestamp format present in the transcript).
- Write plain, specific chapter titles in sentence case (`08:14 Why Newman distinguishes conscience from private preference`, never vague labels like `08:14 Deep dive`).

For transcripts without timestamps or written essays:
- Group into numbered thematic segments with the opening phrase of each turn quoted so the editor can scrub directly to that moment in their audio/video timeline.

Follow the chapters with a 3-to-4 sentence episode or article summary stating the real question explored and who benefits from listening or reading.

### Step 3: Lift verified verbatim pull-quotes

Select 3 to 5 standalone verbatim quotes (1 to 3 sentences each) that carry real clarity on their own:
- Copy exact wording from the pasted text.
- Record the speaker name (for interviews) or section location (for essays), plus timestamp when available.
- Confirm each pull-quote still makes accurate sense out of context without distorting a doctrinal qualification that immediately followed it.

### Step 4: Compile mentioned books and documents to verify

Scan the entire transcript or essay for every named reference spoken or cited:
- Books, articles, or podcasts mentioned in passing.
- Scripture passages, Catechism sections, papal letters, conciliar texts, or saint sayings.
Tag any reference whose exact citation or URL was not verified inside the pasted packet with `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]`.

### Step 5: Draft short-form posts and a plain-spoken email teaser

- Short-form drafts (3 standalone posts suitable for Substack Notes, X, or LinkedIn): Each post isolates one concrete observation, distinction, or story from the anchor piece in 40 to 110 words. End on the substantive thought rather than cheesy comment bait.
- Email / newsletter teaser (100 to 150 words): Opens with the concrete tension from the piece, shares one clear takeaway so the email delivers value on its own, and closes with a single unforced invitation to read or listen to the full piece.

## Output format

Return the complete pack in clean Markdown:

```markdown
# Channel pack: <title of essay, talk, or episode>

Source type: <timestamped transcript / untimed transcript / written essay>

## 1. Show notes and chapter markers

### Episode or video summary
<3 to 4 plain sentences summarizing the core question and guest or argument.>

### Chapters
- <00:00 or Segment 1> <Plain sentence-case chapter label>
- <MM:SS or Segment 2> <Plain sentence-case chapter label>
(Continue across real topic shifts; never invent timecodes if none exist in the input.)

## 2. Verified verbatim pull-quotes

1. "<exact quote from pasted text>"
   Attribution: <Speaker or section + timestamp if present>
2. "<exact quote from pasted text>"
   Attribution: <Speaker or section + timestamp if present>
3. "<exact quote from pasted text>"
   Attribution: <Speaker or section + timestamp if present>

## 3. Mentioned books and Church documents (verify before publishing)

- <Title, verse, or document mentioned in text> : <Exact citation present in text, OR [HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]>

## 4. Short-form post drafts (Substack Notes / social)

### Post 1: <focus label>
<Plain 40 to 110 word post>

### Post 2: <focus label>
<Plain 40 to 110 word post>

### Post 3: <focus label>
<Plain 40 to 110 word post>

## 5. Newsletter teaser (100 to 150 words)

Subject line options:
- <Plain option 1 in sentence case>
- <Plain option 2 in sentence case>

Body:
<100 to 150 word plain-spoken email note ending with one clear link slot: [Link to full episode / essay]>
```
