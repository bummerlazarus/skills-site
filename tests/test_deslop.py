#!/usr/bin/env python3
"""Regression tests for the linter. Run: python3 tests/test_deslop.py

Two directions, and the second is the one that matters. It is easy to widen a
regex until it catches everything, so every widening here is paired with a
must-stay-clean case that would break if the rule got greedy.
"""
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
import unittest

sys.dont_write_bytecode = True

SLOPMONSTER_SCRIPTS = Path(__file__).resolve().parent.parent / "skills" / "slopmonster" / "scripts"
sys.path.insert(0, str(SLOPMONSTER_SCRIPTS))

import deslop as deslop_mod  # noqa: E402
from deslop import (  # noqa: E402
    PROOF,
    VOCAB,
    VOCAB_EXACT,
    _root_pattern,
    audit,
    html_headings,
    is_title_case,
    markdown_prose,
    md_headings,
    visible_text,
)


def run_regression_suite():
    fails = []
    deslop_script = str(SLOPMONSTER_SCRIPTS / "deslop.py")

    def check(name, cond, detail=''):
        if not cond:
            fails.append(f'{name}: {detail}')

    def groups(text, allow_em_dash=False):
        return {k for k, v in audit(text, allow_em_dash=allow_em_dash).items() if v}

    # ── every catalogue word still fires in its own base form ───────────────────
    # The obvious stemming fix (strip a trailing "e") silently kills `elevate`,
    # `leverage`, `delve` and ten others. This test is what catches that.
    for w in VOCAB:
        check(f'base form "{w}"', re.search(_root_pattern(w), w.lower()),
              'root pattern no longer matches its own base word')
    for w in VOCAB_EXACT:
        check(f'exact form "{w}"', 'vocab' in groups(f'We {w} things.'), 'not detected')

    # ── inflections fire too: the gap that made the tool half-blind ─────────────
    for w in ('elevates', 'unlocks', 'empowers', 'streamlines', 'leverages',
              'harnessing', 'revolutionizes', 'innovation', 'transformational'):
        check(f'inflection "{w}"', 'vocab' in groups(f'Acme {w} your workflow.'), 'missed')

    # ── literal senses must NOT fire ────────────────────────────────────────────
    # Stemming `crafted` to `craft` would flag a furniture maker. These are the
    # words that earn their place on the exact-match list.
    for ok in ('We craft furniture by hand in Leeds.',
               'Harness the horse before you load the cart.',
               'They walked the length of the valley.'):
        check('literal sense clean', 'vocab' not in groups(ok), ok)

    # ── constructions, contracted and not ───────────────────────────────────────
    for bad in ("It's not just a tool, it's a platform.",
                'It is not just a tool, it is a platform.',
                'Whether you are a beginner or a pro, start here.',
                'This is where Acme comes in.',
                "Here's the thing. You need a plan.",
                'The result? Teams ship faster.',
                'Ready to get started?'):
        check('construction caught', 'phrases' in groups(bad), bad)

    check('plain "whether you are" is clean',
          'phrases' not in groups('Check whether you are on the latest version.'))

    # ── rhythm: the repo's own canonical bad example must fail ──────────────────
    check('no-Oxford tricolon', 'rhythm' in groups('Trusted, reliable and built to last.'),
          'the no-Oxford tricolon scored clean')
    check('Oxford tricolon', 'rhythm' in groups('It is faster, smarter, and better.'))
    check('short items are not a tricolon', 'rhythm' not in groups('We shipped red, white, and blue.'))
    check('fronted adverbial is not a tricolon',
          'rhythm' not in groups('On Tuesday, we shipped the release and went home.'))
    # The discriminator that earns the no-Oxford rule its place: a rhetorical
    # flourish ends in a phrase, a plain list of services does not. This is the
    # repo's own shipped hero line — flagging it would be crying wolf.
    check('service list is not a tricolon',
          'rhythm' not in groups('Inspection, repair and replacement for homes and commercial buildings.'))
    check('or-list is not a tricolon',
          'rhythm' not in groups('We do not do gutters, siding, windows or conservatories.'))

    # ── proof: the canonical fabricated line must fail ──────────────────────────
    check('canonical invented proof', 'proof' in groups('Loved by 10,000+ happy homeowners.'),
          'the line quoted in references/principles.md scored clean')
    check('small counts too', 'proof' in groups('Trusted by 25 businesses.'))

    # ── entities: decoded, not leaked ───────────────────────────────────────────
    t = visible_text("<p>It&#x27;s not just a tool, it&#x27;s a platform.</p>")
    check('entity apostrophes decoded', "it's not just" in t.lower(), repr(t))
    check('entities do not donate semicolons', t.count(';') == 0, repr(t))
    check('phrase seen through entities', 'phrases' in groups(t))
    check('nbsp becomes a space', visible_text('<p>a&nbsp;b</p>') == 'a b')

    # ── the gate: empty input must fail, not pass ───────────────────────────────
    r = subprocess.run([sys.executable, '-B', deslop_script, '--text', ''],
                       capture_output=True, text=True)
    check('empty input exits non-zero', r.returncode != 0, f'exit {r.returncode}')
    r = subprocess.run([sys.executable, '-B', deslop_script, '/nope/missing.html'],
                       capture_output=True, text=True)
    check('missing file exits non-zero', r.returncode != 0, f'exit {r.returncode}')
    check('missing file has no traceback', 'Traceback' not in r.stderr, r.stderr[:80])

    # ── files are read as UTF-8, whatever the locale ───────────────────────────
    _dir = tempfile.mkdtemp()
    try:
        _tells = ('It\u2019s not just a tool, it\u2019s a platform. Whether you\u2019re a startup '
                  'or an agency, we ship fast \u2014 really fast \u2014 every week.')

        for name, body in (('utf8.html', f'<html><body><p>{_tells}</p></body></html>'),
                           ('utf8.md', _tells)):
            path = os.path.join(_dir, name)
            with open(path, 'w', encoding='utf-8') as fh:
                fh.write(body)
            r = subprocess.run([sys.executable, '-B', deslop_script, path],
                               capture_output=True, text=True, encoding='utf-8', errors='replace')
            check(f'{name} is not decoded as cp1252', r.returncode != 0,
                  'a UTF-8 page full of tells scored CLEAN - locale decoding is back')
            check(f'{name}: construction rule fires', 'construction' in r.stdout, r.stdout[:140])
            check(f'{name}: em-dash rule fires', 'em-dash' in r.stdout, r.stdout[:140])

        # A flagged snippet outside the console codepage must score, not traceback.
        _cjk = os.path.join(_dir, 'cjk.html')
        with open(_cjk, 'w', encoding='utf-8') as fh:
            fh.write('<html><body><p>Our seamless platform \u4f60\u597d \u2014 \u4e16\u754c '
                     '\u2014 delivers robust value today.</p></body></html>')
        r = subprocess.run([sys.executable, '-B', deslop_script, _cjk],
                           capture_output=True, text=True, encoding='utf-8', errors='replace')
        check('non-cp1252 snippet does not traceback', 'Traceback' not in r.stderr, r.stderr[-160:])
        check('non-cp1252 snippet still scores', 'score' in r.stdout, r.stdout[:140])

        # ── clean human copy still scores 5/5 ───────────────────────────────────────
        for ok in ('Six nails per shingle, every shingle.',
                   'You get a written scope and a fixed number before anyone climbs a ladder.',
                   'We do not do overlays. If the roof needs replacing, it gets stripped.'):
            check('clean copy stays clean', not groups(ok), f'{ok} -> {groups(ok)}')

        # ── markdown: a literal is not copy ─────────────────────────────────────────
        md = markdown_prose('Use `delve` here. See [the guide](u.md) for more.')
        check('inline code is not scored', 'delve' not in md, repr(md))
        check('link text survives', 'the guide' in md, repr(md))
        check('surrounding prose survives', 'for more' in md, repr(md))

        md = markdown_prose('> ~~Trusted, reliable and built to last.~~\n> **Six nails per shingle.**')
        check('struck specimen is not scored', 'rhythm' not in groups(md), repr(md))
        check('the shipped line survives', 'Six nails per shingle' in md, repr(md))

        md = markdown_prose('Intro.\n```\nleverage seamless unlock\n```\nOutro.')
        check('fenced block is not scored', not groups(md), repr(md))
        check('prose around the fence survives', 'Intro' in md and 'Outro' in md, repr(md))

        # Deleting a code span outright welds the clause into a false rule-of-three.
        md = markdown_prose('If a claim needs a number you do not have, write `[needs number]` and move on.')
        check('stripping code invents no tricolon', 'rhythm' not in groups(md), repr(md))

        # Two table rows are two lines of copy, not one sentence with a dash pile-up.
        md = markdown_prose('| a | **3/5** — one thing |\n| b | **5/5** — another thing |')
        # Upstream density rule only: the local ban on any em dash is tested at the end.
        check('table rows do not merge into one cadence',
              'punctuation' not in groups(md, allow_em_dash=True), repr(md))

        # A heading must not run into the sentence beneath it.
        md = markdown_prose('## Receipts, not claims\nA real run on seven sentences.')
        check('heading does not weld to body', 'Receipts, not claims A real' not in md, repr(md))

        # Markdown handling strips markup only. Real slop in real prose still fails.
        md = markdown_prose('We leverage seamless, robust and cutting-edge tooling to empower teams.')
        check('markdown does not soften vocabulary', 'vocab' in groups(md), repr(md))
        md = markdown_prose('It is not just a tool, it is a journey.')
        check('markdown does not soften constructions', 'phrases' in groups(md), repr(md))

        md = markdown_prose('- Tier 1 — delete on sight\n- Tier 2 — usually cut')
        check('bullets do not merge into one cadence',
              'punctuation' not in groups(md, allow_em_dash=True), repr(md))
        # but a genuine pile-up inside one bullet must still fire
        md = markdown_prose('- Our team — trained, certified and local — is ready to help.')
        check('dash pile-up inside a bullet still fires',
              'punctuation' in groups(md, allow_em_dash=True), repr(md))

        # ── hyphens: stacking, not the hyphen itself ────────────────────────────────
        stack = 'Our industry-leading, context-aware, best-in-class, AI-powered platform ships.'
        check('four stacked compounds fire', 'punctuation' in groups(stack), stack)
        for ok in ('We fitted a 25-year warranty and a 4.2-hour call-out on a two-storey roof.',
                   'The built-up roof needs a full-width strip before the tear-off.',
                   'A well-known, long-standing trade name.'):
            check('ordinary hyphenated copy stays clean',
                  'punctuation' not in groups(ok), f'{ok} -> {groups(ok)}')

        md = markdown_prose('> ~~Em-dash pile-up~~\n> **Thirty-eight on the crew, factory-trained today.**')
        check('blockquote lines do not merge', 'punctuation' not in groups(md), repr(md))

        # ── proof: a number and its noun live in one sentence ───────────────────────
        for hit in ('10,000+ happy users', '500 teams', '2,000 verified customers',
                    '3.5 million customers'):
            check('real proof claim still caught', PROOF.search(hit), hit)
        for clean in ('"Don\'t Make Me Think", 2000. The reader decides in seconds.',
                      'Roofing, and only roofing, since 2001. Customers come back.',
                      'Version 2.0. Readers can skip it.'):
            check('proof does not reach across a full stop', not PROOF.search(clean), clean)

        # ── negated "just": the contracted register counts too ──────────────────────
        # `\bnot\b` has no standalone token to match inside `isn't`, so an uncontracted-only
        # pattern scored every contracted form clean — in the register a model reaches for
        # when it is trying hardest to sound human. The full stop cases matter as much: the
        # window could not previously cross one.
        for hit in ("This isn't just a map, it's a plan.",
                    'It is not just a map. It is a plan.',
                    "SlopMonster isn't just a linter, it's a gate.",
                    "These aren't just words, they're tells.",
                    'This is not just a map, but a plan.',
                    "It doesn't just score you, it fails the build."):
            check('negated-just construction caught', 'phrases' in groups(hit), hit)

        for clean in ("It's not just about money.",
                      'Do not just take my word for it.',
                      'We could not just sit there. The rain kept falling.',
                      'The lot is not paved, it is grass.',
                      'He said the price was not right, and we walked away.'):
            check('negated-just stays clean', 'phrases' not in groups(clean), clean)

        # ── the two-sentence flip, no "just" ───────────────────────────────────────
        for hit in ("The price is not the pitch. The service behind it is.",
                    "It's not the money. It's the time.",
                    "This isn't a sale. This is a promise.",
                    "That is not the story. That is the setup."):
            check('two-sentence flip caught', 'phrases' in groups(hit), hit)

        for clean in ("The lot is not paved, it is grass.",
                      "He is not here. It is late.",
                      "The rain was not heavy. It was cold outside.",
                      "This is not the final version. Send notes by Friday.",
                      "It is not a map. The plan has three parts."):
            check('two-sentence flip stays clean', 'phrases' not in groups(clean), clean)

        # ── proof nouns need a closing boundary ─────────────────────────────────────
        for clean in ('We generated 12 sitemaps last quarter.',
                      'The hall seats 20 projectors.',
                      'We shipped 40 userscripts.',
                      'The union sent 300 teamsters.'):
            check('proof noun does not match inside a longer word', 'proof' not in groups(clean), clean)
        for hit in ('Trusted by 10,000 teams.', 'We host 12 sites.', 'Over 300 clients served.'):
            check('proof claim still caught', 'proof' in groups(hit), hit)

        # ── the README's own must-not-fire tricolon example ─────────────────────────
        check('README safe tricolon example stays clean',
              'rhythm' not in groups('Inspection, repair and replacement for homes and commercial buildings.'))
        check('README tricolon example still fires',
              'rhythm' in groups('Trusted, reliable and built to last.'))

        # ── local additions ──────────────────────────────────────────
        # House style: one em dash is a failure.
        check('single em dash fails', 'punctuation' in groups('We ship on Friday — then rest.'))
        check('--allow-em-dash restores upstream rule',
              'punctuation' not in groups('We ship on Friday — then rest.', allow_em_dash=True))
        for ok in ('Pages 10–12 cover it.', 'A well-known trade name.', 'We ship on Friday. Then rest.'):
            check('en dash and hyphen are not em dashes', 'punctuation' not in groups(ok), ok)

        # US spelling only. Exact match, so US forms stay clean.
        for bad in ('Pick a colour.', 'We organised the team.', 'Meet at the centre.',
                    'The programme starts Monday.', 'Her favourite song.'):
            check('British spelling fails', 'vocab' in groups(bad), bad)
        for ok in ('Pick a color.', 'We organized the team.', 'Meet at the center.',
                   'The program starts Monday.', 'Her favorite song.'):
            check('US spelling stays clean', 'vocab' not in groups(ok), ok)

        # Exact match only: US words that share a British root stay clean.
        for ok in ('The central office.', 'We programmed it.', 'Programming is fun.'):
            check('British list does not stem into US words', 'vocab' not in groups(ok), ok)
        check('--allow-uk skips spelling', not audit('Pick a colour.', allow_uk=True)['vocab'])

        # Markdown: entity em dashes count, frontmatter and comments do not.
        check('&mdash; in markdown fails', 'punctuation' in groups(markdown_prose('We ship &mdash; then rest.')))
        check('frontmatter is not scored',
              'vocab' not in groups(markdown_prose('---\ntitle: seamless journey\n---\nWe fixed it.')))
        check('html comment is not scored',
              'vocab' not in groups(markdown_prose('<!-- delve -->\nWe fixed it.')))

        # Exit codes: 0 clean, 1 dirty, 2 could not score.
        def rc(*a):
            return subprocess.run([sys.executable, '-B', deslop_script, *a],
                                  capture_output=True).returncode

        check('clean exits 0', rc('--text', 'We fixed the roof.') == 0)
        check('dirty exits 1', rc('--text', 'We delve deep.') == 1)
        check('missing file exits 2', rc('/nonexistent/file.md') == 2)
        check('empty input exits 2', rc('--text', ' ') == 2)
        with tempfile.NamedTemporaryFile('wb', suffix='.md', delete=False) as f:
            f.write(b'We ship \x97 then rest.')
            bad_enc_name = f.name
        try:
            check('bad encoding exits 2', rc(bad_enc_name) == 2)
        finally:
            os.unlink(bad_enc_name)

        # ── local additions: compound-engineering no-slop rules ───────
        for bad in ('We met in order to plan the roof.',
                    'Due to the fact that it rained, we stopped.',
                    'It is important to note that the roof leaks.',
                    "It's worth noting the gutters are new.",
                    'Certainly, the crew can start Monday.',
                    'Great question. The warranty is 25 years.',
                    "You're absolutely right, the flashing failed.",
                    'Let me know if you need anything else.',
                    'I hope this helps.',
                    'Without further ado, the price list.',
                    "Here's what you need to know about underlayment.",
                    'At this point in time we have no quote.',
                    'It should be noted that the permit lapsed.',
                    'It is also important to note that the roof leaks.',
                    'It is important to note: the roof leaks.',
                    'Happy to help. The quote is attached.',
                    "Let me know if there's anything else you need.",
                    'Let me know if you have any other questions.',
                    'Let me know if you want anything else.',
                    'Here is what you need to know about the permit.'):
            check('filler or chat register caught', 'phrases' in groups(bad), bad)

        for ok in ('We met to plan the roof.',
                   'It is important to note the serial number before removing the label.',
                   "If you're absolutely right about the date, we can book the room.",
                   'Let me know if you have a gate code.',
                   'Let me know if you have any other access restrictions before we book the crew.',
                   'Let me know if you need any more help lifting the panels onto the roof.',
                   'The clerk approved the form without further ado.',
                   'The roof leaks. Note the stain on the north wall.',
                   'It will certainly rain on Tuesday.',
                   'She asked a great question about the warranty.',
                   'We are happy to help you pick a color.',
                   'Let me know by Friday.',
                   'Order the shingles first, then the nails.',
                   'Note the date on the permit.'):
            check('plain copy near a filler rule stays clean', 'phrases' not in groups(ok),
                  f'{ok} -> {groups(ok)}')

        # Title Case headings (rule 32).
        def groups_md(md):
            return {k for k, v in audit(markdown_prose(md), headings=md_headings(md)).items() if v}

        for bad in ('## Key Takeaways', '## How It Works', '## Common Mistakes To Avoid',
                    '## Getting Started With Claude', '## Six Nails Per Shingle',
                    '## Website Launch Checklist', '# Final Thoughts', '### Best Practices'):
            check('Title Case heading fires', 'punctuation' in groups_md(bad), bad)

        for ok in ('## Reading The New York Times', '## Run Windows Setup', '## Stop. Do not enter.',
                   '## Microsoft To Do', '## Notes on The Art & AI Workshop', '## Why: The Reason',
                   '## Step 1: Score', '## Working with Claude Code', '## GitHub Actions',
                   '## Cloudflare Edge Workers', '## What NOT to save anywhere',
                   '## The rules that bite most often', '## Jane Doe and Acme Studio',
                   '## FAQ', '## Option A', '## Six nails per shingle',
                   '## Step 3.6: Promote durable decisions to the Knowledge Base'):
            check('sentence-case or proper-noun heading stays clean', 'punctuation' not in groups_md(ok), ok)

        check('prose is not a heading', 'punctuation' not in groups('Key Takeaways. Six nails.'))
        check('fenced heading is not a heading', not md_headings('```\n## Key Takeaways\n```\nText.'))
        check('frontmatter is not a heading', not md_headings('---\ntitle: x\n# Key Takeaways\n---\nText.'))
        check('commented heading is not a heading', not md_headings('<!-- ## Key Takeaways -->\nText.'))
        check('heading markup is stripped', md_headings('## **Six** `nails` ##') == ['Six'])
        check('setext heading is read', md_headings('Key Takeaways\n==============\n\nSix nails.') == ['Key Takeaways'])
        check('setext dash heading is read', md_headings('Six nails\n---\n\nText.') == ['Six nails'])
        check('bullet over a rule is not a heading', not md_headings('* Key Takeaways\n---\nText.'))
        check('numbered item over a rule is not a heading', not md_headings('1. Key Takeaways\n---\nText.'))
        check('entities in a heading are decoded', md_headings('## Key &#84;akeaways') == ['Key Takeaways'])
        check('link URL in a heading is not read', 'punctuation' not in groups_md('## Read the [manual](/Key-Takeaways)'))
        check('link text in a heading is read', md_headings('## Read the [manual](/x)') == ['Read the manual'])
        check('link URL with parentheses is not read',
              md_headings('## Read the [manual](/docs(a)/Key-Takeaways)') == ['Read the manual'])
        check('reference link id is not read',
              md_headings('## Read the [manual][Key Takeaways]\n\n[Key Takeaways]: /x') == ['Read the manual'])
        check('code specimen in a heading is not read', 'punctuation' not in groups_md('## Call `Key Takeaways` before sending'))
        _page = '<h2 class="x">Final <em>Thoughts</em></h2><p>Six nails per shingle.</p>'
        check('html headings are read', html_headings(_page) == ['Final Thoughts'], html_headings(_page))
        check('html Title Case fires',
              'punctuation' in {k for k, v in audit(visible_text(_page), headings=html_headings(_page)).items() if v})
        check('commented-out html heading is not read',
              not html_headings('<!-- <h2>Key Takeaways</h2> --><p>Six nails per shingle.</p>'))
        check('heading inside a script is not read',
              not html_headings('<script>const d = "<h2>Key Takeaways</h2>";</script><p>Six nails.</p>'))
        check('is_title_case ignores the word after a colon', not is_title_case('Why: The reason'))
        check('is_title_case: mixed-case function words mark a name', not is_title_case('Notes on To Do'))
        check('is_title_case: a function word alone is not enough', not is_title_case('Microsoft To Do'))
        check('is_title_case: function word plus an ordinary capital fires', is_title_case('Where To Start'))

        # Through the CLI: a .md file with one Title Case heading is dirty and names it.
        _tc = os.path.join(_dir, 'titlecase.md')
        with open(_tc, 'w', encoding='utf-8') as fh:
            fh.write('## Key Takeaways\n\nSix nails per shingle, every shingle.\n')
        r = subprocess.run([sys.executable, '-B', deslop_script, _tc],
                           capture_output=True, text=True, encoding='utf-8', errors='replace')
        check('Title Case heading fails through the CLI', r.returncode == 1, f'exit {r.returncode}')
        check('Title Case hit is named', 'Title Case heading' in r.stdout, r.stdout[:160])
        with open(_tc, 'w', encoding='utf-8') as fh:
            fh.write('## Key takeaways\n\nSix nails per shingle, every shingle.\n')
        check('sentence-case heading passes through the CLI', rc(_tc) == 0)

        # HTML through the CLI, whole file and --view: the selected element keeps its own tag.
        _th = os.path.join(_dir, 'titlecase.html')
        with open(_th, 'w', encoding='utf-8') as fh:
            fh.write('<html><body><h2 id="view-site">Key Takeaways</h2><p>Six nails per shingle.</p>'
                     '<section id="view-about"><p>Fixed price, written scope.</p></section></body></html>')
        check('html Title Case fails through the CLI', rc(_th) == 1)
        r = subprocess.run([sys.executable, '-B', deslop_script, _th, '--view', 'view-site'],
                           capture_output=True, text=True, encoding='utf-8', errors='replace')
        check('--view keeps the selected heading', r.returncode == 1 and 'Title Case' in r.stdout,
              f'exit {r.returncode}: {r.stdout[:160]}')
        check('--view on the clean section passes', rc(_th, '--view', 'view-about') == 0)

        # ── ReDoS linear-time guards and safe CLI argument error exits ───────────────
        t0 = time.monotonic()
        _digits_hits = list(PROOF.finditer('1' * 2000 + ' end'))
        _spaces_hits = list(PROOF.finditer('1' * 500 + ' ' * 500 + 'end'))
        _elapsed_proof = time.monotonic() - t0
        check('PROOF rejects non-word digits cleanly without catastrophic backtracking',
              _digits_hits == [] and _spaces_hits == [] and _elapsed_proof < 0.25,
              f'elapsed={_elapsed_proof:.4f}s')

        t1 = time.monotonic()
        _unclosed_comments = '<!-- ' * 8000
        _comment_prose = markdown_prose(_unclosed_comments)
        _comment_heads = md_headings(_unclosed_comments)
        _unclosed_scripts = '<script> ' * 8000
        _script_text = visible_text(_unclosed_scripts)
        _script_heads = html_headings(_unclosed_scripts)
        _alternating = '<script>' * 10000 + '<style>' * 10000
        _alt_text = visible_text(_alternating)
        _elapsed_scan = time.monotonic() - t1
        check('unclosed comment/script/alternating strippers stay linear under adversarial input',
              _elapsed_scan < 0.25 and _comment_heads == [] and _script_heads == [] and _alt_text == '',
              f'elapsed={_elapsed_scan:.4f}s, prose_len={len(_comment_prose)}, text_len={len(_script_text)}, alt_len={len(_alt_text)}')

        # Unicode casefold safety: Turkish capital İ before <script> must not shift slice offsets
        _turkish_html = '<p>\u0130<script>var x = 1;</script>End</p>'
        _turkish_vis = visible_text(_turkish_html)
        check('Turkish capital I-with-dot before script keeps exact End offset',
              _turkish_vis == '\u0130 End', repr(_turkish_vis))

        # Bounded file read rejects oversized files via fd check without full allocation
        _limit_file = os.path.join(_dir, 'oversized.md')
        with open(_limit_file, 'w', encoding='utf-8') as fh:
            fh.write('x' * 200)
        _orig_limit = deslop_mod.MAX_FILE_BYTES
        try:
            deslop_mod.MAX_FILE_BYTES = 64
            try:
                deslop_mod.read_utf8(_limit_file)
                check('read_utf8 rejects files above MAX_FILE_BYTES', False, 'expected ValueError')
            except ValueError as exc:
                check('read_utf8 rejects files above MAX_FILE_BYTES', 'exceeds' in str(exc), str(exc))
        finally:
            deslop_mod.MAX_FILE_BYTES = _orig_limit

        # Bounded binary read must normalize CRLF so YAML frontmatter strips identically to LF
        _crlf_md = os.path.join(_dir, 'crlf_frontmatter.md')
        with open(_crlf_md, 'wb') as fh:
            fh.write(b'---\r\ntitle: Delve\r\n---\r\n\r\nSix nails per shingle.\r\n')
        check('read_utf8 normalizes CRLF to LF',
              '\r' not in deslop_mod.read_utf8(_crlf_md),
              repr(deslop_mod.read_utf8(_crlf_md)))
        check('CRLF markdown strips YAML frontmatter identically to LF through CLI',
              rc(_crlf_md) == 0,
              f'exit {rc(_crlf_md)}')

        for bad_cli in ([sys.executable, '-B', deslop_script, '--markdown'],
                        [sys.executable, '-B', deslop_script, _th, '--view']):
            r_bad = subprocess.run(bad_cli, capture_output=True, text=True,
                                   encoding='utf-8', errors='replace')
            check(f'CLI exits 2 without traceback on {bad_cli[3:]}',
                  r_bad.returncode == 2 and 'Traceback' not in r_bad.stderr,
                  f'rc={r_bad.returncode}, stderr={r_bad.stderr[:160]}')
    finally:
        shutil.rmtree(_dir, ignore_errors=True)

    return fails


class SlopmonsterRegressionTest(unittest.TestCase):
    def test_deslop_regression_suite(self):
        failures = run_regression_suite()
        self.assertEqual(failures, [], "\n".join(failures))


if __name__ == '__main__':
    failures = run_regression_suite()
    if failures:
        print(f'{len(failures)} FAILED\n')
        for item in failures:
            print(f'  · {item}')
        sys.exit(1)
    print('all tests passed')
