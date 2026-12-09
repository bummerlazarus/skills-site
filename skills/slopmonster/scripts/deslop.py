#!/usr/bin/env python3
"""Hunt AI tells in the visible copy of a built page. Regex, no opinions, exits red.

    python3 deslop.py index.html
    python3 deslop.py index.html --view view-site     # score one tab only
    python3 deslop.py --text "some copy to check"
    python3 deslop.py draft.md --allow-em-dash    # upstream rule: only em-dash density fails

Vendored from github.com/ItsssssJack/SlopMonster (MIT) at f261dbf, 2026-09-19.
Local additions, marked inline: any em dash fails; British spellings fail
(--allow-uk to skip); markdown frontmatter, comments and entities handled;
strict UTF-8; exit 0 clean, 1 dirty, 2 could not score.

This reads only what a visitor can SEE: it strips <script>, <style>, and every HTML
tag, so it scores the words on the page rather than the markup around them.

Scoring is out of 5. Below 5 exits non-zero. That is deliberate — "mostly clean"
copy is how a page ends up sounding like every other AI page on the internet.
"""
import html as _html   # aliased: `visible_text` takes a parameter named `html`
import os
import re
import stat
import sys

MAX_FILE_BYTES = 5 * 1024 * 1024

# ── the catalogue ────────────────────────────────────────────────────────────
# Grouped by why they are a tell, because the fix differs per group.

# Matched by root, so every inflection fires: `elevate` also catches elevates,
# elevated, elevating, elevation. Landing-page copy is written in the third
# person ("Acme elevates your workflow"), so exact-string matching missed the
# single most common surface form of every word here.
VOCAB = [
    'delve', 'leverage', 'seamless', 'elevate', 'robust', 'unlock', 'unleash',
    'empower', 'streamline', 'cutting-edge', 'state-of-the-art', 'game-changer',
    'game-changing', 'revolutionize', 'revolutionise', 'transformative',
    'transformation', 'innovate', 'holistic', 'synergy', 'synergies', 'paradigm', 'bespoke',
    'meticulous', 'tapestry', 'testament', 'beacon', 'unparalleled', 'supercharge',
    'turbocharge', 'effortless', 'next-level',
    # second tier: fine once in a long page, damning in every section
    'pivotal', 'foster', 'showcase', 'compelling', 'intuitive', 'world-class',
    'best-in-class',
]

# Local addition: copy is US English only. British
# spellings fail the vocab group. Matched exactly, never by root, so `centre`
# never catches `center` and `programme` never catches `program`.
BRITISH = [
    'colour', 'colours', 'coloured', 'favour', 'favours', 'favourite', 'behaviour',
    'behaviours', 'organise', 'organised', 'organising', 'organisation', 'realise',
    'realised', 'recognise', 'recognised', 'centre', 'centres', 'programme',
    'programmes', 'analyse', 'analysed', 'travelled', 'travelling', 'cancelled',
    'labelled', 'defence', 'licence', 'honour', 'honoured', 'labour',
    'revolutionise', 'optimise', 'optimised', 'prioritise', 'apologise',
]

# Words with an ordinary literal sense — "we craft furniture", "harness the
# horse", "the landscape of the valley". Matched exactly, never by root, so the
# innocent use survives and only the marketing inflection is caught.
VOCAB_EXACT = [
    'crafted', 'curated', 'harnessing', 'harness the power', 'journey', 'realm', 'landscape',
    'navigate the', 'in the world of', "in today's", 'ever-evolving', 'fast-paced',
    'look no further', 'dive in', "let's dive", 'deep dive', 'embark',
    'unlock the power', 'buckle up', 'the secret sauce', 'level up',
]


def _root_pattern(word):
    """A regex matching `word` and its inflections.

    Strip a trailing e/ed/ing/ly to get the root, then allow the suffixes back.
    The bare `e?` alternative is load-bearing: without it, stripping the `e` from
    `elevate` leaves `elevat`, which no longer matches the base form itself.
    """
    root = re.sub(r'(ed|ing|ly|e)$', '', word)
    if len(root) < 4:                     # too short to stem safely
        return rf"(?<!\w){re.escape(word)}(?!\w)"
    return rf"(?<!\w){re.escape(root)}(?:e|es|ed|ing|ion|ions|ional|ive|al|ally|s|ly|ness)?(?!\w)"

# Negated "just/only/merely/simply", in either register.
#
# `\bnot\b` cannot match inside `isn't` — there is no standalone `not` token there — so
# an uncontracted-only pattern misses every contracted form, which is the register a
# model reaches for when it is trying hardest to sound human. Matching the `n't` suffix
# covers isn't / aren't / wasn't / doesn't / don't / won't / can't without enumerating
# them. Straight and curly apostrophes both.
_NEG_JUST = r"(?:\bnot|n['’]t)\s+(?:just|only|merely|simply)\b"

# The Y clause of the swap, reached across a comma or a single full stop. It is not
# always a copula — "it doesn't just park you, it GETS you there" is the same move — so
# this takes a pronoun subject and lets any verb follow. The punctuation carries the
# precision: "It's not just about money." has no Y clause and stays clean, and so does
# "Do not just take my word for it."
_XY_TAIL = r"[^!?]{0,80}?[,.]\s*(?:it|this|that|they|we|you|he|she|i)\b"

PHRASES = [
    # constructions, not words — these are the loudest tells
    # The contracted and uncontracted forms both matter: formal register is not an
    # adversarial rewrite, it is the default thing a model emits.
    (_NEG_JUST + r"[^.!?]{0,80}\bbut\b", "the 'not just X, but Y' construction"),
    (_NEG_JUST + _XY_TAIL, "the 'not just X, it's Y' construction"),
    (r"\bwhether you(?:'?re| are)\b[^.!?]{0,40}\bor\b", "the 'whether you're X or Y' opener"),
    # The two-sentence flip, the same swap without "just": "X is not A. B is." and
    # "It's not A. It's B." Local addition. The first
    # form needs the second sentence to END on a bare copula, and the second needs a
    # pronoun opener on both sentences, so "The lot is not paved, it is grass." and
    # "He is not here. It is late." stay clean.
    (r"\b(?:is|are|was|were)\s+not\s+(?:the|a|an|about)\s+[^.!?]{1,60}[.!?]\s+[^.!?]{1,80}?\b(?:is|are|was|were)\s*[.!?]",
                                                   "the two-sentence flip ('X is not A. B is.')"),
    (r"\b(?:it|this|that)(?:['’]s\s+not|\s+is\s+not|\s+isn['’]?t)\s+[^.!?]{1,60}[.!?]\s+(?:it|this|that)(?:['’]s|\s+is)\b",
                                                   "the two-sentence flip ('It's not A. It's B.')"),
    (r"\bmore than just\b",                        "'more than just'"),
    (r"\b(that|this)(?:'?s| is) where\b[^.!?]{0,30}\bcomes? in\b", "'that's where X comes in'"),
    (r"\bsay goodbye to\b",                        "'say goodbye to'"),
    (r"\bimagine (a|an|the)\b",                    "the 'imagine a…' opener"),
    (r"\bin conclusion\b|\bto sum up\b",           "essay-summary phrasing"),
    (r"\bwhen it comes to\b",                      "'when it comes to' filler"),
    (r"\bat the end of the day\b",                 "'at the end of the day'"),
    (r"\bthe key is\b|\bthe truth is\b",           "throat-clearing opener"),
    (r"\bhelps? you to\b|\bcan help you\b",        "hedged benefit ('helps you to…')"),
    (r"\bmay potentially\b|\bcould potentially\b|\bmight possibly\b", "stacked hedging"),
    (r"\bvery unique\b|\bquite literally\b",       "intensifier padding"),
    # Openers and self-answering questions. Cheap literals, near-zero false
    # positives, and they cover the register a pure vocabulary list cannot see.
    (r"\bhere'?s the thing\b|\blet'?s break (it|this) down\b|\bthe best part\b",
                                                   "throat-clearing opener"),
    (r"\bready to get started\b|\blet'?s get started\b", "boilerplate CTA"),
    (r"\bthe (result|answer|catch|kicker|upshot)\?\s", "self-answering question"),
    # Local addition, from the compound-engineering plugin's no-slop
    # catalog (references/noslop-patterns.md, rules 16 and 36 to 38): filler a shorter
    # word replaces, and chat register leaking into copy. Each is pinned to the shape
    # the tell takes, so the same words doing real work stay clean: "note" with an
    # object ("important to note the serial number") is an instruction, "if you're
    # absolutely right about the date" is a condition, "let me know if you have a gate
    # code" asks for a fact, and "approved it without further ado" describes an event.
    # Known miss, kept on purpose: "put the pages in order to print" fires, because
    # "in order to" has no shape a regex can split on, and the filler sense is far more
    # common in copy than the sequence sense.
    (r"\bin order to\b|\bdue to the fact that\b|\bat this point in time\b",
                                                   "filler ('in order to', 'due to the fact that')"),
    (r"\bit(?: is|'s) (?:\w+ )?(?:important to note(?: that\b|[,:])|worth noting\b)|\bit should be noted\b",
                                                   "'it is important to note' filler"),
    (r"(?:^|[.!?] )(?:(?:certainly|great question|happy to help)[,.!]|you'?re absolutely right\b)",
                                                   "chatbot opener"),
    # The closer is the stock sign-off only: "anything else", "any other questions",
    # and it must end the sentence within three words. "Let me know if you have any
    # other access restrictions" asks for a fact, and "any more help lifting the panels
    # onto the roof" is coordination; both stay clean because the sentence runs on.
    (r"\blet me know if (?:you (?:need|have|want)|there(?:'s| is)) "
     r"(?:anything else|something else|any (?:other|further|more) (?:questions?|help|concerns?|issues?|thoughts?))"
     r"(?:\s+\w+){0,3}\s*(?:[.!?]|$)"
     r"|\bi hope this helps\b",                  "chatbot closer"),
    (r"(?:^|[.!?] )without further ado\b|\bhere(?:'s| is) what you need to know\b",
                                                   "announcing the next point"),
]

# Invented social proof. Deliberately broad: this is the one mistake with no
# route back, so recall matters more than precision. If your number is real and
# you can evidence it, pass --allow-proof and the rule drops to advisory.
# Hyphenated compound modifiers. One is ordinary English: "a 25-year warranty".
# Four in a sentence is a model reaching for authority it has not earned, and the
# giveaway is that they stack in front of one noun: "our industry-leading,
# context-aware, best-in-class, AI-powered platform". The floor is high on purpose.
# Real trade copy runs one to three per hundred words, and stacked slop runs sixty.
COMPOUND = re.compile(r'\b[a-z]{2,}-[a-z]{2,}(?:-[a-z]{2,})*\b', re.I)
COMPOUND_FLOOR = 4

PROOF = re.compile(
    # Left-anchored against digits/decimals and requiring at least '+' or space
    # before following words, avoiding O(N^3) backtracking on long digit runs.
    r"(?<![\d.,])(\d[\d,]*(?:\.\d+)?)(?:[ \t]*\+[ \t]*|[ \t]+)"
    r"((?:happy|early|active|satisfied|verified|trusted|delighted)[ \t]+)?"
    r"(?:[A-Za-z][A-Za-z0-9_'-]*[ \t]+)?"
    r"(users?|customers?|learners?|students?|teams?|members?|companies|businesses"
    r"|homeowners?|subscribers?|clients?|patients?|readers?|sites?|projects?)"
    # Closed with a word boundary, like `_root_pattern`. Without it `sites?`
    # matched inside "sitemaps", `teams?` inside "teamsters" and `projects?`
    # inside "projectors", and "12 sitemaps" scored as invented social proof.
    r"(?!\w)",
    re.I)

# Local addition: Title Case headings (noslop-patterns.md rule 32).
# Headings only, read from the raw markdown or HTML before the text is flattened,
# because by the time `audit` sees prose a heading is one more sentence. Names are
# the false-positive risk ("Cloudflare Edge Workers" is a name, not a style), so
# the rule fires only on evidence a name rarely gives: after the first word, either
# a capitalized function word ("How It Works", "Six Nails Per Shingle") or a
# capitalized stock heading noun ("Key Takeaways", "Final Thoughts"). Three guards
# keep names and sentences clean. "the" is not counted, because a name can carry
# its own article ("The New York Times") and title case rarely capitalizes it. A
# capitalized function word counts only when no function word in the heading is
# lowercase, because mixed case ("Notes on The Art & AI Workshop") marks a name,
# not a style. Every . ! ? : restarts the sentence, so the word after it is a
# sentence start, not a title-case capital. Acronyms and single letters are
# ignored. The noun list leaves out words products use ("Setup", "Actions"). A
# capitalized function word also needs one capitalized ordinary word beside it,
# so a product name built from function words ("Microsoft To Do") stays clean.
# A name that looks exactly like title case still fires; a miss costs less than
# a wolf cry, so the guards lean toward clean.
_FUNCTION_WORDS = {
    'a', 'an', 'and', 'or', 'but', 'nor', 'so', 'yet', 'of', 'in', 'on', 'at',
    'to', 'for', 'with', 'from', 'by', 'as', 'into', 'onto', 'over', 'under', 'about',
    'than', 'then', 'via', 'per', 'vs', 'is', 'are', 'was', 'were', 'be', 'been', 'it',
    'its', 'this', 'that', 'these', 'those', 'your', 'our', 'my', 'their', 'his', 'her',
    'you', 'we', 'they', 'how', 'why', 'what', 'when', 'where', 'which', 'who', 'not',
    'no', 'all', 'any', 'every', 'each', 'more', 'most', 'some', 'if', 'up', 'out',
    'off', 'do', 'does', 'did', 'has', 'have', 'had', 'should', 'would', 'could',
}
_HEADING_NOUNS = {
    'takeaways', 'thoughts', 'steps', 'practices', 'started', 'overview', 'summary',
    'introduction', 'conclusion', 'checklist', 'guide', 'tips', 'tricks', 'mistakes',
    'questions', 'matters', 'works', 'considerations', 'benefits', 'advantages',
    'challenges', 'strategies', 'insights', 'lessons', 'learnings', 'principles',
    'recommendations', 'requirements', 'findings', 'examples', 'basics',
    'fundamentals', 'essentials', 'roadmap', 'pitfalls', 'limitations', 'alternatives',
    'troubleshooting', 'objectives', 'outcomes', 'verdict', 'remarks',
}


def is_title_case(heading):
    cap_func = low_func = cap_major = 0
    skip_next = True                      # the first word never counts
    for tok in re.findall(r"[A-Za-z][A-Za-z']*|[.!?:]", heading):
        if tok in ('.', '!', '?', ':'):
            skip_next = True              # "Step 1: Score", "Stop. Do not enter."
            continue
        if skip_next:
            skip_next = False
            continue
        if len(tok) == 1 or tok.isupper():   # "Option A", "FAQ", "KB"
            continue
        low = tok.lower()
        if low in _FUNCTION_WORDS:
            if tok[0].isupper():
                cap_func += 1
            else:
                low_func += 1
            continue
        if tok[0].isupper():
            cap_major += 1
            if low in _HEADING_NOUNS:
                return True
    return cap_func >= 1 and low_func == 0 and cap_major >= 1


def _strip_frontmatter(md):
    """Remove leading YAML frontmatter in O(N) without regex backtracking."""
    if not md.startswith('---\n'):
        return md
    end = md.find('\n---\n', 4)
    if end != -1:
        return ' ' + md[end + 5:]
    if md.endswith('\n---'):
        return ' '
    return md


def _strip_delimited(text, open_tok, close_tok, repl=' '):
    """Strip balanced open/close markers linearly in O(N) time."""
    if open_tok not in text:
        return text
    out = []
    pos = 0
    n = len(text)
    open_len = len(open_tok)
    close_len = len(close_tok)
    while pos < n:
        start = text.find(open_tok, pos)
        if start < 0:
            out.append(text[pos:])
            break
        end = text.find(close_tok, start + open_len)
        if end < 0:
            out.append(text[pos:])
            break
        out.append(text[pos:start])
        out.append(repl)
        pos = end + close_len
    return ''.join(out)


_HTML_TAG_TOKEN_RE = re.compile(
    r'<(/?)(script|style)(?=[\s/>]|$)',
    re.IGNORECASE | re.ASCII,
)


def _strip_html_tag_blocks(html):
    """Strip <script>...</script> and <style>...</style> blocks in O(N) over original offsets."""
    matches = list(_HTML_TAG_TOKEN_RE.finditer(html))
    if not matches:
        return html
    n = len(html)
    last_close = {'script': -1, 'style': -1}
    valid_close = [False] * len(matches)
    for idx, m in enumerate(matches):
        if m.group(1) == '/':
            after = m.end()
            while after < n and html[after] in ' \t\r\n':
                after += 1
            if after < n and html[after] == '>':
                valid_close[idx] = True
                last_close[m.group(2).lower()] = idx

    out = []
    pos = 0
    i = 0
    num_matches = len(matches)
    while i < num_matches:
        m = matches[i]
        if m.start() < pos or m.group(1) == '/':
            i += 1
            continue
        tag = m.group(2).lower()
        if i >= last_close[tag]:
            i += 1
            continue
        open_gt = html.find('>', m.end())
        if open_gt < 0:
            break
        if open_gt >= matches[last_close[tag]].start():
            last_close[tag] = -1
            i += 1
            continue
        j = i + 1
        close_end = -1
        while j <= last_close[tag]:
            mj = matches[j]
            if valid_close[j] and mj.start() > open_gt and mj.group(2).lower() == tag:
                after = mj.end()
                while after < n and html[after] in ' \t\r\n':
                    after += 1
                close_end = after + 1
                break
            j += 1
        if close_end < 0:
            last_close[tag] = -1
            i += 1
            continue
        out.append(html[pos:m.start()])
        out.append(' ')
        pos = close_end
        i = j + 1
    out.append(html[pos:])
    return ''.join(out)


def _heading_text(h):
    """A markdown heading as the reader sees it: specimens out, link text kept."""
    dest = r'\((?:[^()]|\([^()]*\))*\)'                   # (url), one level of nested parens
    h = re.sub(r'!\[[^\]]*\](?:' + dest + r'|\[[^\]]*\])', ' ', h)   # image: alt text is metadata
    h = re.sub(r'\[([^\]]*)\](?:' + dest + r'|\[[^\]]*\])', r'\1', h)  # link: text stays, URL or ref goes
    h = re.sub(r'`[^`]*`', ' ', h)                        # code span: a specimen, not copy
    h = _strip_delimited(h, '~~', '~~', ' ')              # struck: shown as wrong on purpose
    h = re.sub(r'<[^>]+>', ' ', h)
    return normalise(re.sub(r'[*_]', '', _html.unescape(h)))


def md_headings(md):
    """Markdown headings, ATX (`## Title`) and setext (a line over `===` or `---`),
    with frontmatter, comments, and fenced blocks skipped first, the same exclusions
    `markdown_prose` applies, so a heading quoted inside a fence is not scored."""
    md = _strip_frontmatter(md)
    md = _strip_delimited(md, '<!--', '-->', ' ')
    md = _strip_delimited(md, '```', '```', ' ')
    found = re.findall(r'^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$', md, flags=re.M)
    # Setext: the text line may not be a list item, quote, table row, or ATX heading.
    found += re.findall(r'^(?![\s#>|*+-]|\d+[.)])([^\n]+)\n(?:=+|-+)[ \t]*$', md, flags=re.M)
    return [_heading_text(h) for h in found]


def html_headings(html):
    """The text of every <h1> to <h6> a visitor can see: script, style, and comments
    are dropped first, the same way `visible_text` drops them."""
    html = _strip_html_tag_blocks(html)
    html = _strip_delimited(html, '<!--', '-->', ' ')
    found = re.findall(r'<h[1-6]\b[^>]*>(.*?)</h[1-6]\s*>', html, flags=re.S | re.I)
    return [normalise(_html.unescape(re.sub(r'<[^>]+>', ' ', h))) for h in found]


def normalise(t):
    """Fold the typographic variants back to the plain ones the rules match.

    A non-breaking hyphen is not `-`, \xa0 is not a space, and a curly
    apostrophe is not `'`. Miss any of them and `cutting-edge`,
    `it's not just X` and `whether you're` all stop matching on real copy,
    because real copy is exactly where the pretty characters come from.

    Every input path runs through here. Markdown skipped it once, and the
    construction rules went blind on every .md file with a smart quote in it.
    """
    t = t.replace('‑', '-').replace('\xa0', ' ').replace('’', "'")
    return re.sub(r'\s+', ' ', t).strip()


def visible_text(html):
    """What a visitor actually reads. Script/style stripped, tags removed."""
    t = _strip_html_tag_blocks(html)
    t = _strip_delimited(t, '<!--', '-->', ' ')
    t = re.sub(r'<[^>]+>', ' ', t)
    # Decode every entity, not a hand-written six. Numeric entities used to leak
    # through as literal text: each `&#x27;` donated a phantom semicolon to the
    # punctuation rule, and every apostrophe-encoded page went blind to the
    # `it's not just X` and `whether you're` patterns.
    t = _html.unescape(t)
    return normalise(t)


def read_utf8(path):
    """Read a regular UTF-8 file cleanly with fd-level stat and bounded read."""
    # Local: strict. `errors='replace'` turned a mis-encoded em dash into U+FFFD
    # and scored it CLEAN. An unreadable file is a gate error, not a pass.
    with open(path, 'rb') as fh:
        st = os.fstat(fh.fileno())
        if not stat.S_ISREG(st.st_mode):
            raise ValueError(f'not a regular file: {path}')
        if st.st_size > MAX_FILE_BYTES:
            raise ValueError(f'file exceeds {MAX_FILE_BYTES} bytes limit: {path}')
        raw = fh.read(MAX_FILE_BYTES + 1)
    if len(raw) > MAX_FILE_BYTES:
        raise ValueError(f'file exceeds {MAX_FILE_BYTES} bytes limit: {path}')
    return raw.decode('utf-8').replace('\r\n', '\n').replace('\r', '\n')


def markdown_prose(md):
    """The prose of a Markdown file, with the specimens removed.

    A literal is not copy. A README that documents `delve` has not shipped the
    word, it has quoted it, and a linter that cannot tell the difference makes
    every catalogue score zero. So four things come out before scoring:

      fenced blocks   ```…```      commands and code, never prose
      inline code     `delve`      the specimen being named
      struck text     ~~before~~   the line being shown as wrong, on purpose
      images          ![alt](src)  alt text is metadata, not body copy

    Link text stays, because that is read as part of the sentence. Everything
    else is scored exactly as before: this strips markup, it does not soften a
    single rule.
    """
    # Local: frontmatter and HTML comments are never read, and entities are.
    # Without this, `&mdash;` slipped past the em-dash ban and YAML keys were scored.
    md = _strip_frontmatter(md)
    md = _strip_delimited(md, '<!--', '-->', ' ')
    md = _html.unescape(md)
    md = _strip_delimited(md, '```', '```', ' ')
    md = re.sub(r'!\[[^\]]*\]\([^)]*\)', ' . ', md)
    md = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', md)
    # Stand-ins, not deletions. Removing `[needs number]` outright welds
    # "you do not have, write ... and move on" into a false rule-of-three, and
    # a linter that invents a hit is worse than one that misses. Two letters
    # keep the clause intact without ever matching a rule itself.
    md = re.sub(r'`[^`]*`', ' it ', md)
    md = _strip_delimited(md, '~~', '~~', ' it ')
    # Headings, table cells and rows are separate copy, not one long sentence.
    # Joined, two em-dashes from two table rows read as one machine cadence.
    md = re.sub(r'^\s{0,3}#{1,6}\s*(.*)$', r' . \1 . ', md, flags=re.M)
    md = re.sub(r'\|', ' . ', md)
    # A bullet is its own line of copy. Left joined, two list items donate one
    # em-dash each and read as a single machine cadence that nobody wrote.
    md = re.sub(r'^\s*(?:[-*+]|\d+\.)\s+', ' . ', md, flags=re.M)
    md = re.sub(r'^\s*>\s?', ' . ', md, flags=re.M)
    md = re.sub(r'[*_>]', ' ', md)
    return normalise(md)


def audit(text, allow_em_dash=False, allow_uk=False, headings=()):
    hits = {'vocab': [], 'phrases': [], 'punctuation': [], 'rhythm': [], 'proof': []}
    low = text.lower()

    for w in VOCAB:
        n = len(re.findall(_root_pattern(w), low))
        if n:
            hits['vocab'].append((w, n))

    for w in VOCAB_EXACT:
        n = len(re.findall(rf"(?<!\w){re.escape(w)}(?!\w)", low))
        if n:
            hits['vocab'].append((w, n))

    for w in ([] if allow_uk else BRITISH):
        n = len(re.findall(rf"(?<!\w){re.escape(w)}(?!\w)", low))
        if n:
            hits['vocab'].append((f'British spelling: {w}', n))

    for pat, label in PHRASES:
        found = re.findall(pat, low)
        if found:
            hits['phrases'].append((label, len(found)))

    # Local addition: this skill bans the em dash outright,
    # so one is a failure, not a cadence question.
    # --allow-em-dash drops back to the upstream density rule below.
    if not allow_em_dash and '—' in text:
        hits['punctuation'].append(('em dash (any em dash fails)',
                                    f"{text.count('—')} found"))

    # Em-dash density: two or more in one sentence reads as machine cadence.
    # Bounded to a 220-char window on purpose — UI strings (nav items, quiz options,
    # labels) carry no terminal punctuation, so a naive sentence split merges the
    # whole page into one "sentence" and this rule fires on every page. Ask me how
    # I know. A linter that cries wolf gets switched off.
    for s in re.split(r'(?<=[.!?])\s+', text):
        for i in range(0, max(1, len(s)), 220):
            window = s[i:i + 220]
            if window.count('—') >= 2:
                hits['punctuation'].append(('two or more em-dashes in one sentence',
                                            window[:70].strip()))
                break
    for s in re.split(r'(?<=[.!?])\s+', text):
        for i in range(0, max(1, len(s)), 220):
            window = s[i:i + 220]
            found = COMPOUND.findall(window)
            if len(found) >= COMPOUND_FLOOR:
                hits['punctuation'].append((f'{len(found)} hyphenated compounds stacked '
                                            'in one sentence', ', '.join(found[:4])))
                break

    # Floor of 3: two semicolons in a long technical page is a style, not a tell.
    if text.count(';') > max(3, len(text) // 1200):
        hits['punctuation'].append(('semicolon-heavy for web copy', f"{text.count(';')} found"))

    # Local addition: headings arrive separately, see is_title_case.
    for h in headings:
        if is_title_case(h):
            hits['punctuation'].append(('Title Case heading', h[:60]))

    # Tricolon: the rule-of-three reflex. Two shapes, deliberately narrow.
    #
    # With the Oxford comma, three single words: "faster, smarter, and better".
    # Without it, the third item must be a 2–3 word phrase that ends the clause:
    # "Trusted, reliable and built to last". That phrase requirement is what
    # separates a rhetorical flourish from a plain list of services —
    # "Inspection, repair and replacement for homes and commercial buildings"
    # is three real things a roofer does, its third item runs long, and
    # flagging it would be exactly the wolf-crying that gets a linter switched
    # off. Note the shape is what is judged, not the meaning: a three-word
    # closing item ("replacement for homes") does fire, by design.
    for pat in (r'\b(\w{4,}),\s+(\w{4,}),\s+and\s+(\w{4,})\b',
                r'\b(\w{4,}),\s+(\w{4,})\s+and\s+((?:\w+\s+){1,2}\w+)\s*[.!?,;:]'):
        for m in re.finditer(pat, text):
            hits['rhythm'].append(('rule-of-three list', m.group(0)[:60]))

    for m in PROOF.finditer(text):
        hits['proof'].append(m.group(0).strip())

    return hits


def report(hits, label='', allow_proof=False):
    weights = {'vocab': 1, 'phrases': 1, 'punctuation': 1, 'rhythm': 1, 'proof': 1}
    if allow_proof:
        # The one rule a regex cannot judge: it sees a number beside a noun, not
        # whether you can evidence it. --allow-proof still prints the hits, but
        # stops a true, defensible claim from blocking a green build forever.
        weights['proof'] = 0
    failed = [k for k, v in hits.items() if v]
    score = 5 - sum(weights[k] for k in failed)
    score = max(0, score)

    titles = {
        'vocab': 'AI vocabulary',
        'phrases': 'AI constructions',
        'punctuation': 'punctuation and formatting',
        'rhythm': 'rule-of-three rhythm',
        'proof': 'possible invented proof',
    }

    if label:
        print(f'── {label}')
    for k in ('proof', 'phrases', 'vocab', 'punctuation', 'rhythm'):
        if not hits[k]:
            continue
        print(f'  {titles[k]}:')
        for item in hits[k][:8]:
            print(f'    · {item[0] if isinstance(item, tuple) else item}'
                  + (f'  ({item[1]})' if isinstance(item, tuple) and len(item) > 1 else ''))
        if len(hits[k]) > 8:
            print(f'    · …and {len(hits[k]) - 8} more')

    print(f'\n  score {score}/5', end='  ')
    print('CLEAN' if score == 5 else 'needs a cleanse')
    return score


def fail(msg):
    """Local: exit 2 for an operational failure, so callers can tell a broken
    run (2) from dirty copy (1) from clean copy (0)."""
    print(msg, file=sys.stderr)
    sys.exit(2)


if __name__ == '__main__':
    # Reading UTF-8 correctly means real non-ASCII now reaches print(), and a
    # Windows console is cp1252: one CJK character or emoji inside a flagged
    # snippet would end the run in a UnicodeEncodeError traceback. Replace
    # rather than raise. Naming the tell is the job; echoing it byte-for-byte
    # is not, and the suite already asserts this tool never shows a traceback.
    try:
        sys.stdout.reconfigure(errors='replace')
    except (AttributeError, ValueError):      # already-wrapped or exotic stream
        pass

    args = sys.argv[1:]
    if not args:
        fail(__doc__)

    allow_proof = '--allow-proof' in args
    args = [a for a in args if a != '--allow-proof']

    allow_uk = '--allow-uk' in args
    args = [a for a in args if a != '--allow-uk']

    allow_em_dash = '--allow-em-dash' in args
    args = [a for a in args if a != '--allow-em-dash']

    as_md = '--markdown' in args
    args = [a for a in args if a != '--markdown']

    view_id = None
    if '--view' in args:
        vidx = args.index('--view')
        if vidx + 1 >= len(args):
            fail('deslop: --view requires an element id')
        view_id = args[vidx + 1]
        args = args[:vidx] + args[vidx + 2:]

    if not args:
        fail(__doc__)

    headings = ()
    if args[0] == '--text':
        text = ' '.join(args[1:])
        if as_md:
            headings = md_headings(text)
            text = markdown_prose(text)
    elif args[0].endswith('.md') or as_md:
        try:
            raw = read_utf8(args[0])
        except (FileNotFoundError, IsADirectoryError, PermissionError, UnicodeDecodeError, ValueError, OSError) as e:
            fail(f'deslop: cannot read {args[0]}: {getattr(e, "strerror", None) or e}')
        headings = md_headings(raw)
        text = markdown_prose(raw)
    else:
        try:
            html = read_utf8(args[0])
        except (FileNotFoundError, IsADirectoryError, PermissionError, UnicodeDecodeError, ValueError, OSError) as e:
            fail(f'deslop: cannot read {args[0]}: {getattr(e, "strerror", None) or e}')
        if view_id is not None:
            # score one element only: slice from its id= to the next id="view-…"
            idpos = html.find(f'id="{view_id}"')
            if idpos < 0:
                fail(f'no element with id "{view_id}"')
            # Back up to the element's own `<`, so a selected <h2 id="view-…"> keeps
            # its heading tag and the slice never starts or ends mid-tag.
            start = max(0, html.rfind('<', 0, idpos))
            nxt = html.find('id="view-', idpos + 1)
            if nxt > 0:
                nxt = html.rfind('<', 0, nxt)
            html = html[start:nxt if nxt > 0 else len(html)]
        headings = html_headings(html)
        text = visible_text(html)

    # Nothing to score is a failure, not a pass. A cleanse that times out leaves a
    # zero-byte file, and a gate that stamps an empty file CLEAN reports slop as
    # clean at exactly the moment the pipeline broke.
    if not text.split():
        fail('deslop: no visible copy to score: empty input')

    print(f'{len(text.split())} words of visible copy\n')
    sys.exit(0 if report(audit(text, allow_em_dash=allow_em_dash, allow_uk=allow_uk, headings=headings),
                         allow_proof=allow_proof) == 5 else 1)
