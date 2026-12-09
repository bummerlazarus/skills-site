---
name: theology-precheck
description: Review a draft strictly against primary Church excerpts you paste in chat, separating cited Magisterial teaching from personal prudential opinion and flagging items for primary-source review.
license: MIT. See LICENSE.
---

# Theology precheck

Run a disciplined pre-publication editorial check on a Catholic essay, chapter, talk script, or study guide to make sure cited Church teaching, uncited doctrinal claims, and your own prudential opinions are never blurred together.

Works in Claude Web, Claude Desktop, and Claude Code with zero setup and zero internet calls. Paste your draft alongside the primary Church excerpts (`CCC`, Scripture, conciliar or papal passages) you relied on, or run it on a bare draft to map every doctrinal claim that still needs a primary-source check before publishing.

## What this skill is (and what it is never allowed to be)

This skill is an editorial precision check for conscientious Catholic writers and communicators. It is not an ecclesiastical censor, an imprimatur, or a doctrinal tribunal. A language model has zero authority to define Catholic doctrine and cannot reliably recall paragraph numbers or theological distinctions from training weights without risking subtle fabrication.

Therefore, this skill enforces two strict safeguards:
1. It evaluates doctrinal fidelity strictly against verbatim Magisterial and biblical excerpts pasted by the creator in the current session.
2. It separates binding Church teaching from legitimate personal prudential judgment so a writer never accidentally presents a personal pastoral preference as universal Catholic obligation.

## Hard rules

1. Never adjudicate Catholic dogma from model memory, never invent or quote Catechism paragraphs, canons, conciliar passages, or papal texts that the writer did not paste into the session, and never declare a draft "doctrinally approved" or "free of error".
2. Whenever a sentence in the draft states or implies what the Church teaches, what Scripture commands, what a council defined, or what Catholics are bound to believe or do without a matching pasted primary excerpt in the session, mark it `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]` and place it in the `Verify before publishing` section.
3. Never flatten genuine Catholic freedom or overstate binding authority. Under Canon 749 §3, no doctrine is understood as infallibly defined unless that is manifestly evident; when source excerpts leave an exact tier unclear, mark the classification undetermined for primary-source review rather than escalating prudential counsel into defined dogma. Where the writer offers cultural commentary, pastoral strategy, devotional habits, parenting choices, or organizational advice, help the writer own those claims clearly as prudential judgment rather than erasing their perspective.
4. Keep finished prose clean by placing all review flags and wording suggestions inside the structured precheck report rather than inserting inline warning tags into the draft itself.

## Three layers every Catholic draft should keep distinct

### Layer 1: Cited Magisterial or biblical teaching

Claims explicitly anchored in primary texts pasted by the writer in the session (Scripture, Catechism of the Catholic Church, ecumenical councils, papal magisterium). Check that the draft's summary neither overstates nor omits a qualifying condition present in the pasted excerpt.

### Layer 2: Uncited doctrinal assertions

Lines using phrases such as `"The Church teaches"`, `"Catholic doctrine requires"`, `"As the Catechism says"`, `"It is a mortal sin to"`, or `"Every Catholic must"` where no primary excerpt was pasted in the session. Every single one must be routed to `Verify before publishing` with `[HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]`.

### Layer 3: Personal prudential judgment and pastoral opinion

Practical judgments, historical interpretations, aesthetic preferences, or recommended habits where faithful Catholics share the same creed while reaching different prudential conclusions. When a draft states a prudential opinion in the voice of universal obligation, suggest a calm line edit that owns the claim honestly (for example, shifting from `"Catholics cannot use..."` to `"In my experience, writers do better when..."`).

## Common precision slips to watch for in the text

Without issuing rulings from model memory, flag sentences where phrasing commonly misleads readers so the author can double-check primary texts or a qualified theological reviewer:
- Casual analogies for the Trinity, Incarnation, grace, or sacraments that accidentally sound impersonal or Pelagian (implying we earn sanctifying grace by willpower alone).
- Treating private revelations, pious legends, or disciplinary customs as if they carried the same weight as public Revelation or definitive dogma.
- Quoting a single sentence of a pasted excerpt while reversing the nuance of the sentence right next to it in that same pasted excerpt.
- Conflating universal moral norms with changeable prudential applications.

## Output format

Return the precheck report in clean Markdown:

```markdown
# Theology precheck: <draft title>

Scope notice: Editorial precheck bounded strictly to text and primary excerpts pasted in this session. Not an official doctrinal review; verify all flagged items against primary texts on vatican.va, usccb.org, or with a qualified theological advisor.

Primary excerpts pasted in session: <count, or "0 (bare-draft extraction mode)">

## 1. Cited teaching vs pasted excerpts

- <Location in draft>: <Matches pasted excerpt cleanly, OR notes specific nuance/qualification in the pasted excerpt that the draft compressed or overstated.>

(If no primary excerpts were pasted, state: "No primary Church excerpts were pasted in this session; all doctrinal references are routed to Section 3 below.")

## 2. Magisterial teaching vs prudential opinion boundary

### <Location in draft>
Current line: "<exact sentence from draft>"
Boundary risk: <Phrases a personal pastoral recommendation or prudential judgment as universal Church obligation, or vice versa.>
Suggested plain edit: "<calm revision that keeps the author's conviction while owning prudential judgment honestly>"

## 3. Phrasing precision notes (for author discernment)

- <Location in draft>: "<exact phrase>"
  Why to review: <Plain note on how a reader could misread the theological phrasing, paired with what to check.>

## 4. Verify before publishing

1. <Location in draft>: "<exact doctrinal claim or reference lacking a pasted primary excerpt>"
   Status: [HUMAN / PRIMARY-SOURCE CHECK REQUIRED: vatican.va / usccb.org]
```

## Scaling to full projects

For one-off essays, use `/theology-precheck` directly in chat. If you want a persistent, read-only subagent or Claude Project configured to audit longer book chapters against local primary texts across sessions, see `/augustin-review-agent`.
