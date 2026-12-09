---
name: thats-interesting
description: Generate or audit an assumption-reversing thesis using Murray S. Davis's sociology of interesting claims so essays and talks earn attention cleanly.
license: MIT. See LICENSE.
---

# That's interesting

Turn an obvious topic, flat chapter draft, or polite platitude into a sharp, defensible argument by identifying what your specific audience currently takes for granted and testing disciplined reversals.

Works 100% offline in Claude Web, Claude Desktop, and Claude Code with zero external lookups and zero fabricated citations. Inspired by sociologist Murray S. Davis's 1971 observation that readers call an idea interesting when it denies a specific assumption they hold without breaking contact with reality.

## Third-party credit

Original clean-room skill by Edmund Mitchell (MIT License), inspired by Murray S. Davis (*"That's Interesting!"*, 1971). The MIT License covers this skill document only and does not apply to the original academic publication.

## Hard rules

1. Pin down one concrete reader group before proposing angles. A claim that surprises newcomers often bores specialists ("Of course"), while specialist nuance leaves general readers asking "So what?".
2. Never manufacture urgency, invent "I predicted this years ago" backstories, fabricate statistics, or pad evidence gaps with imagined quotes. Mark unverified claims `[EVIDENCE GAP: verify against primary source or lived example]`.
3. Every candidate thesis must change what the audience thinks AND redirect what they currently do on Tuesday afternoon. Thinking without practical consequence stalls at "So what?".
4. Keep prose present-tense and charitable toward the people holding the baseline assumption.

## Step 1: Write the audience assumption brief

Answer these five checks before generating or scoring any thesis:

1. Reader group and baseline level: name one specific reader (for example, parish youth coordinator or serious beginner essayist) and note whether they hold common beginner views or specialist orthodoxy.
2. Assumed habit or premise (`X`): state the ordinary belief they act on without much debate ("Many readers assume...").
3. United vs. split room: check whether your audience agrees on `X` or splits into two loud camps (`A` vs. `B`). Attacking `A` leaves camp `B` shrugging ("We told you so"). When the room is split, look one layer deeper for the hidden premise `Y` that both camps rely on without noticing.
4. Current practical routine (`P`): name what the audience is presently spending time, budget, or effort doing because they believe `X`.
5. Recent attacks on sound intuition: if commentators have recently dismissed a sound traditional practice the audience holds, defending that intuition with fresh evidence lands just as strongly as challenging an unexamined habit.

## Step 2: Generate three candidate contrast angles

Explore three clean ways an apparent truth masks a deeper structural reality ("What looks like `X` is in practice `non-X`"):

- Structure and scale: an apparent scatter of disconnected problems traces back to one shared root cause; conversely, a single catch-all label hides two separate habits that need different remedies.
- Individual vs. environment: a personal flaw turns out to be built into a workflow incentive, or an institutional policy turns out to trace back to a small daily personal habit.
- Direction of cause or function: a praised practice quietly defeats its stated purpose, a messy custom protects something vital, or what people treat as the cause is actually the effect of another driver.
- Compatibility and scope: two goals people treat as mutually exclusive turn out to require each other, two praised goals silently collide under real constraints, or a rule true in one context fails outside it.

Draft three distinct candidate angles for the writer's topic, naming the concrete baseline assumption each denies and the practical habit each redirects.

## Step 3: Check plausibility boundaries and write the four-move spine

Test the top candidate against three failure traps:

1. "Of course" check: would the target audience already nod in agreement before reading paragraph two? If yes, dig down to a real tension.
2. "So what?" check: does proving this thesis alter one real weekly decision for the reader? Name the old habit to drop and the concrete replacement.
3. "That is absurd" check: keep enough shared common ground intact so a fair-minded reader can step across the bridge from their baseline belief to your evidence.

Then deliver a clean four-move spine ready for outlining (`/pyramid-principle` or `/claim-outline`):

```markdown
# Thesis brief: <working topic>

Target reader: <one specific reader, noting beginner or specialist baseline>
Assumed belief challenged: "<exact baseline premise X (or shared premise Y across split camps)>"

1. Baseline situation: <what the reader recognizes and accepts today>
2. Turn against the assumption: <what evidence or reality contradicts or refines X>
3. Proof points from notes: <2 to 4 concrete examples or S-IDs from pasted notes, or [EVIDENCE GAP]>
4. Practical change: <what specific habit P stops and what habit Q replaces it>
```

## Review audit mode

When the creator pastes an existing draft, outline, or script instead of a blank topic, audit the draft directly against:
- Explicit reader and challenged baseline assumption
- Clearance of the "Of course", "So what?", and "That is absurd" traps
- Split-audience hidden premise handling (if opposing camps appear)
- Grounded proof with `[EVIDENCE GAP]` tags wherever evidence is thin or invented
