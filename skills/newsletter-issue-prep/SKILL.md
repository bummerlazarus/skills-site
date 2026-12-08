---
name: newsletter-issue-prep
description: Structure a weekly Catholic Substack or email issue around one concrete observation, one load-bearing distinction, a practical takeaway, and an unforced sign-off in your own voice.
license: MIT. See LICENSE.
---

# Newsletter issue prep

Turn a rough weekly notebook entry, reader question, or reading observation into a focused newsletter issue structure that respects your subscribers' inbox and sounds unmistakably like a real person.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup and zero internet lookups. Paste your raw notes, voice memo, or half-written draft, and get a four-beat issue blueprint ready to write or tighten without losing your own cadence.

## Why weekly issues stall on Thursday night

Recurring Catholic newsletters rarely struggle from a lack of big themes; they stall because big themes try to crowd into an 800-word email. Writers either warm up for four paragraphs before reaching their point, or bolt a jarring sales pitch onto the end of a quiet spiritual reflection. A durable weekly issue does one small job cleanly: it notices one concrete reality, draws one clarifying distinction, offers one lived practice or question for the week, and signs off plainly.

## Hard rules

1. Build the issue strictly from lived observations and pasted excerpts provided by the writer in the session. Never fabricate personal anecdotes, fake reader letters, or before-and-after life arcs.
2. Never supply Scripture verses, Catechism paragraphs, or saint quotes from model memory. If the writer mentions a quote without pasting the primary text, mark the slot `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]` in a separate verification note at the bottom.
3. Never write artificial urgency, guilt-tripping calls to action, fake scarcity, or synthetic AI transitions (`"It's not just X, it's Y"`, `"Let's dive in"`), and never use em dashes.
4. Keep any optional link to a podcast episode, book, event, or paid subscription tier brief and tonally separate from prayer or doctrinal claims so ministry and commerce never blur.
5. By default, produce a sharp four-beat editorial blueprint with drafted transitions and subject lines rather than overwriting the author's prose, unless the writer explicitly asks for a full first draft from their voice memo.

## The four-beat issue spine

### Beat 1: Concrete opening observation (100 to 180 words)

Open in the middle of something specific from the writer's notes: a line noticed in a book, a question heard after a talk, a seasonal liturgical detail, or an ordinary Tuesday problem. Cut throat-clearing generalizations about "modern culture today".

### Beat 2: One load-bearing distinction (250 to 450 words)

Name two things people commonly treat as identical and show calmly how they differ. Anchor the distinction in the writer's pasted primary excerpt or concrete example rather than abstract adjectives.

### Beat 3: One practical weekday takeaway (100 to 180 words)

Give the reader one concrete question to sit with, one brief reading habit, or one small adjustment to test before next week's issue. Keep it modest and doable rather than a ten-point life overhaul.

### Beat 4: Plain sign-off and optional resource note (40 to 80 words)

End on the last substantive sentence of Beat 3, then place any optional housekeeping link (new episode, upcoming talk, book order link, or archive note) below a clean break in one or two straightforward sentences.

## How to run this skill

### Step 1: Gather this week's raw material

If the writer has not shared notes yet, ask for:
- The raw observation, reading excerpt, or reader question sparking this week's issue.
- Approximate target word count (default 600 to 900 words).
- Any optional link or announcement they need to mention at the bottom (or "none").

If notes are already pasted, build the blueprint directly.

### Step 2: Test the distinction for specificity

Check Beat 2 before outlining. If Beat 2 is merely "remember to slow down and pray", look inside the writer's notes for the sharper friction point (for example, the difference between resting in silence and scrolling quietly on the couch) and surface that concrete contrast.

### Step 3: Draft three honest subject lines and preview lines

Write three subject-line options in plain sentence case under 55 characters:
- Option 1 names the core distinction directly.
- Option 2 names the concrete scene or question from Beat 1.
- Option 3 uses a quiet editorial title suitable for an archive page.

Confirm none of the subject lines rely on clickbait curiosity gaps or alarmist phrasing.

## Output format

Return the issue prep sheet in clean Markdown:

```markdown
# Newsletter issue prep: <working issue title>

Target length: <600 to 900 words>

## Subject and preview line options

1. Subject: <plain sentence-case option 1>
   Preview: <one concise supporting line>
2. Subject: <plain sentence-case option 2>
   Preview: <one concise supporting line>
3. Subject: <plain sentence-case option 3>
   Preview: <one concise supporting line>

## Four-beat issue blueprint

### Beat 1: Opening observation (<target word count>)
Anchor detail from your notes: <exact scene, question, or excerpt>
Opening first sentence draft: "<one clean, direct opening sentence in the writer's register>"

### Beat 2: Load-bearing distinction (<target word count>)
What gets confused: <Concept A> vs <Concept B>
Core claim: <one plain sentence>
Supporting material from your notes:
- <Story or verified excerpt from pasted notes>

### Beat 3: Practical weekday takeaway (<target word count>)
One concrete step or reflection prompt for the week: <1 to 2 plain sentences>

### Beat 4: Sign-off and resource note
Closing line of the essay: <final concrete thought>
Postscript / link note (optional): <1 to 2 unforced sentences, or omitted if no announcement this week>

## Verify before publishing
- <Any quote, verse, or factual detail in the notes requiring [HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org], or "No external quotes cited in this issue.">
```
