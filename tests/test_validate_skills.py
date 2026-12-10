#!/usr/bin/env python3
"""Unit tests for scripts/validate_skills.py (validator rules, leak checks, negative fixtures)."""

from __future__ import annotations

import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = REPO_ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

import validate_skills  # noqa: E402


def _make_clean_fixture(root: Path) -> None:
    (root / "LICENSE").write_text(
        "MIT License\n\nCopyright (c) 2026 Edmund Mitchell\n",
        encoding="utf-8",
    )
    (root / "scripts").mkdir(parents=True, exist_ok=True)
    (root / "scripts" / "helper.py").write_text("x = 1\n", encoding="utf-8")
    (root / "tests").mkdir(parents=True, exist_ok=True)
    (root / "tests" / "test_sample.py").write_text("y = 2\n", encoding="utf-8")

    skills_dir = root / "skills"
    (skills_dir / "alpha-skill").mkdir(parents=True, exist_ok=True)
    (skills_dir / "beta-skill").mkdir(parents=True, exist_ok=True)

    (skills_dir / "alpha-skill" / "SKILL.md").write_text(
        "---\n"
        "name: alpha-skill\n"
        "description: Organize research excerpts into a verified source packet without web calls.\n"
        "---\n\n"
        "# Alpha skill\n\n"
        "Plain editorial guidance.\n",
        encoding="utf-8",
    )
    (skills_dir / "beta-skill" / "SKILL.md").write_text(
        "---\n"
        "name: beta-skill\n"
        "description: Audit direct quotations against pasted source notes before publication.\n"
        "---\n\n"
        "# Beta skill\n\n"
        "Plain verification steps.\n",
        encoding="utf-8",
    )

    catalog = {
        "title": "Catholic Creator Skills",
        "categories": [
            {
                "id": "before-you-create",
                "number": "01",
                "title": "Before you create",
                "description": "Frame research and reader angle before drafting.",
            },
            {
                "id": "reviewing-and-publishing",
                "number": "03",
                "title": "Reviewing and publishing",
                "description": "Audit citations, doctrine excerpts, and prose clarity.",
            },
        ],
        "skills": [
            {
                "slug": "alpha-skill",
                "name": "Alpha Skill",
                "categoryId": "before-you-create",
                "glyphId": "alpha-skill",
                "tagline": "Organize notes cleanly before drafting.",
                "lead": "Turns loose notes and pasted excerpts into a source packet.",
                "installCommand": "npx skills@1.9.0 add bummerlazarus/skills-site --skill alpha-skill",
                "slashCommand": "/alpha-skill",
                "author": "Edmund Mitchell",
                "updatedAt": "December 2026",
                "whatItDoes": [
                    "Groups verbatim quotes separately from paraphrases.",
                    "Marks missing citations for human primary-source review.",
                    "Runs offline in any chat session.",
                ],
                "whenToUse": "Use when starting an essay, talk, or chapter from raw notes.",
                "examplePrompts": [
                    "/alpha-skill sort these chapter notes into a source packet",
                    "/alpha-skill flag missing citations in these interview notes",
                    "/alpha-skill separate direct quotes from my own commentary",
                ],
                "pairsWith": ["beta-skill"],
                "workflowRef": {
                    "slug": "draft-and-verify",
                    "name": "Draft and Verify",
                    "stepLabel": "Step 1 of 2",
                },
                "needsFolder": False,
                "firstAsk": "Sort these notes into a source packet: (paste your notes)",
                "credit": "Original clean-room skill by Edmund Mitchell (MIT License).",
                "hasPythonScript": False,
                "comparison": {
                    "prompt": "/alpha-skill organize my homily research notes",
                    "beforeLabel": "Without skill",
                    "beforeMeta": "mixed notes",
                    "beforeSummary": "Paraphrases and verbatim quotes blur together.",
                    "beforeLines": ["Loose quote with no paragraph number", "Mixed personal commentary"],
                    "afterLabel": "With skill",
                    "afterMeta": "verified buckets",
                    "afterSummary": "Separates exact excerpts from items needing lookup.",
                    "afterLines": ["S-01 verbatim excerpt preserved", "S-02 marked for vatican.va check"],
                },
            },
            {
                "slug": "beta-skill",
                "name": "Beta Skill",
                "categoryId": "reviewing-and-publishing",
                "glyphId": "beta-skill",
                "tagline": "Cross-check every quotation before publishing.",
                "lead": "Audits every quote and citation against your pasted packet.",
                "installCommand": "npx skills@1.9.0 add bummerlazarus/skills-site --skill beta-skill",
                "slashCommand": "/beta-skill",
                "author": "Edmund Mitchell",
                "updatedAt": "December 2026",
                "whatItDoes": [
                    "Matches draft quotes against pasted primary excerpts.",
                    "Flags unverified saint attributions before publication.",
                    "Produces a concise human verification checklist.",
                ],
                "whenToUse": "Use right before publishing an article, newsletter, or talk.",
                "examplePrompts": [
                    "/beta-skill check every quote in this draft against my notes",
                    "/beta-skill list unverified attributions in this essay",
                    "/beta-skill verify paragraph references against my source packet",
                ],
                "pairsWith": ["alpha-skill"],
                "workflowRef": {
                    "slug": "draft-and-verify",
                    "name": "Draft and Verify",
                    "stepLabel": "Step 2 of 2",
                },
                "needsFolder": False,
                "firstAsk": "Audit the quotes in this draft against my pasted sources.",
                "credit": "Original clean-room skill by Edmund Mitchell (MIT License).",
                "hasPythonScript": False,
                "comparison": {
                    "prompt": "/beta-skill audit citations in this essay draft",
                    "beforeLabel": "Without skill",
                    "beforeMeta": "unchecked quotes",
                    "beforeSummary": "Ships second-hand saint quotes without source work.",
                    "beforeLines": ["Unverified saint aphorism in paragraph 2", "Missing verse translation"],
                    "afterLabel": "With skill",
                    "afterMeta": "explicit audit list",
                    "afterSummary": "Isolates every unverified quote in a pre-publish checklist.",
                    "afterLines": ["Verified excerpt linked to S-01", "Unverified quote flagged for lookup"],
                },
            },
        ],
        "workflows": [
            {
                "slug": "draft-and-verify",
                "title": "Draft and Verify",
                "description": "Prepare a source packet first, then audit every citation.",
                "steps": [
                    {"slash": "/alpha-skill", "skillSlug": "alpha-skill"},
                    {"slash": "/beta-skill", "skillSlug": "beta-skill"},
                ],
            }
        ],
        "heroStreamPrompts": [
            {
                "prompt": "sort loose notes into a numbered packet",
                "slash": "/alpha-skill",
                "slug": "alpha-skill",
            },
            {
                "prompt": "audit every direct quotation against pasted notes",
                "slash": "/beta-skill",
                "slug": "beta-skill",
            },
        ],
    }
    (skills_dir / "catalog.json").write_text(
        json.dumps(catalog, indent=2) + "\n",
        encoding="utf-8",
    )


class ValidateSkillsTests(unittest.TestCase):
    def test_live_worktree_passes_structure_and_phase2a_leaks(self) -> None:
        errors = validate_skills.validate_structure(REPO_ROOT, require_count=14)
        self.assertEqual(errors, [], "\n".join(errors))
        leaks = validate_skills.check_leaks(REPO_ROOT, "phase2a")
        self.assertEqual(leaks, [], "\n".join(leaks))
        parity_errors = validate_skills.check_ui_parity(REPO_ROOT)
        self.assertEqual(parity_errors, [], "\n".join(parity_errors))

        catalog = json.loads((REPO_ROOT / "skills" / "catalog.json").read_text(encoding="utf-8"))
        expected_slugs = [
            "source-packet-prep",
            "audience-angle-brief",
            "scaffold-project",
            "claim-outline",
            "teaching-to-group-kit",
            "repurpose-channel-pack",
            "newsletter-issue-prep",
            "citation-and-quote-audit",
            "theology-precheck",
            "slopmonster",
            "thats-interesting",
            "pyramid-principle",
            "theory-of-constraints",
            "augustin-review-agent",
        ]
        self.assertEqual([s["slug"] for s in catalog["skills"]], expected_slugs)
        self.assertEqual([c["number"] for c in catalog["categories"]], ["01", "02", "03", "04"])
        self.assertEqual(len(catalog["workflows"]), 3)

    def test_clean_fixture_passes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            # Place fixture inside a .worktrees/ parent folder to ensure relative-path filtering works.
            root = Path(tmp) / ".worktrees" / "sample-worktree"
            root.mkdir(parents=True, exist_ok=True)
            _make_clean_fixture(root)
            self.assertEqual(validate_skills.validate_structure(root), [])
            self.assertEqual(validate_skills.check_leaks(root, "phase2a"), [])
            self.assertEqual(validate_skills.check_leaks(root, "full"), [])

    def test_credit_links_validated(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            catalog_path = root / "skills" / "catalog.json"
            data = json.loads(catalog_path.read_text(encoding="utf-8"))
            data["skills"][0]["creditLinks"] = [
                {"label": "Method author", "url": "https://example.org/method"}
            ]
            catalog_path.write_text(json.dumps(data), encoding="utf-8")
            self.assertEqual(validate_skills.validate_structure(root), [])

            for bad in (
                [],
                [{"label": "No url"}],
                [{"label": "Plain http", "url": "http://example.org"}],
                [{"label": "Script", "url": "javascript:alert(1)"}],
                [{"label": "", "url": "https://example.org"}],
                [{"label": "Bad ] label", "url": "https://example.org"}],
                [{"label": "Paren", "url": "https://example.org/a)b"}],
                [{"label": "Space", "url": "https://example.org/a b"}],
            ):
                data["skills"][0]["creditLinks"] = bad
                catalog_path.write_text(json.dumps(data), encoding="utf-8")
                errors = validate_skills.validate_structure(root)
                self.assertTrue(any("creditLinks" in err for err in errors), (bad, errors))

    def test_catalog_directory_mismatch_detected(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            (root / "skills" / "orphan-skill").mkdir()
            errors = validate_skills.validate_structure(root)
            self.assertTrue(
                any("orphan-skill" in err and "missing from catalog.json" in err for err in errors),
                errors,
            )

    def test_skill_md_line_limit_and_frontmatter_rules(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            overlong = (
                "---\nname: wrong-slug\ndescription: Short.\n---\n"
                + "\n".join(f"Line {i}" for i in range(505))
            )
            (root / "skills" / "alpha-skill" / "SKILL.md").write_text(overlong, encoding="utf-8")
            errors = validate_skills.validate_structure(root)
            self.assertTrue(any("exceeds 500 lines" in err for err in errors), errors)
            self.assertTrue(any("frontmatter name 'wrong-slug'" in err for err in errors), errors)
            self.assertTrue(any("too short" in err for err in errors), errors)

    def test_forbidden_network_imports_and_aliases_rejected(self) -> None:
        banned_snippets = [
            "import urllib.request\n",
            "import requests\n",
            "from http.client import HTTPSConnection\n",
            "import socket\n",
            "from playwright.sync_api import sync_playwright\n",
            "import subprocess\n",
            "import importlib\nimportlib.import_module('os')\n",
            "import importlib as il\nil.import_module('urllib')\n",
            "from importlib import import_module as im\nim('requests')\n",
            "import os\nos.system('echo hi')\n",
            "import os as o\no.system('echo hi')\n",
            "from os import popen as p\np('echo hi')\n",
            "from os import *\n",
            "__import__(mod_name)\n",
            "eval('1+1')\n",
            "exec('x=1')\n",
        ]
        for snippet in banned_snippets:
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                _make_clean_fixture(root)
                script_dir = root / "skills" / "alpha-skill" / "scripts"
                script_dir.mkdir(parents=True, exist_ok=True)
                (script_dir / "bad.py").write_text(snippet, encoding="utf-8")

                cat_path = root / "skills" / "catalog.json"
                cat = json.loads(cat_path.read_text(encoding="utf-8"))
                cat["skills"][0]["hasPythonScript"] = True
                cat_path.write_text(json.dumps(cat, indent=2), encoding="utf-8")

                errors = validate_skills.validate_structure(root)
                self.assertTrue(
                    any("forbidden" in err for err in errors),
                    f"Expected network/exec rejection for {snippet!r}, got {errors}",
                )

    def test_unsupported_skill_extensions_js_fetch_delimiters_and_symlinks_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            ref_dir = root / "skills" / "alpha-skill" / "references"
            ref_dir.mkdir(parents=True, exist_ok=True)
            (ref_dir / "bad.md").write_text(
                "Run WebFetch or fetch('https://example.com')\n===== END FILE =====\n",
                encoding="utf-8",
            )
            script_dir = root / "skills" / "alpha-skill" / "scripts"
            script_dir.mkdir(parents=True, exist_ok=True)
            (script_dir / "helper.mjs").write_text("fetch('https://example.com')\n", encoding="utf-8")
            errors = validate_skills.validate_structure(root)
            self.assertTrue(any("forbidden network or web-tool usage" in e for e in errors), errors)
            self.assertTrue(any("forbidden prompt delimiter sequence" in e for e in errors), errors)
            self.assertTrue(any("unsupported file type" in e for e in errors), errors)

        # Symlinked files, SKILL.md, catalog.json, and skills/ root rejected BEFORE opening
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            outside = Path(tmp) / "outside_secret.txt"
            outside.write_text("OUTSIDE_SECRET_SENTINEL\n", encoding="utf-8")

            # 1. Symlinked reference file caught cleanly by both structure and leak scan
            ref_link = root / "skills" / "alpha-skill" / "leak.md"
            os.symlink(outside, ref_link)
            errors = validate_skills.validate_structure(root)
            self.assertTrue(any("symlink file not permitted" in e for e in errors), errors)
            leaks = validate_skills.check_leaks(root, "phase2a")
            self.assertTrue(any(item == "skills/alpha-skill/leak.md:1:symlink-not-permitted" for item in leaks), leaks)
            self.assertFalse(any("OUTSIDE_SECRET_SENTINEL" in item for item in leaks), leaks)
            ref_link.unlink()

            # 2. Symlinked SKILL.md rejected before reading
            skill_md = root / "skills" / "alpha-skill" / "SKILL.md"
            skill_md.unlink()
            os.symlink(outside, skill_md)
            md_errors = validate_skills.validate_structure(root)
            self.assertTrue(any("symlink not permitted for SKILL.md" in e for e in md_errors), md_errors)

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            outside_cat = Path(tmp) / "outside_cat.json"
            outside_cat.write_text("{invalid json", encoding="utf-8")
            cat_path = root / "skills" / "catalog.json"
            cat_path.unlink()
            os.symlink(outside_cat, cat_path)
            cat_errors = validate_skills.validate_structure(root)
            self.assertEqual(
                cat_errors,
                ["skills/catalog.json:1: symlink not permitted for skills/catalog.json"],
            )

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "LICENSE").write_text("MIT License\nEdmund Mitchell\n", encoding="utf-8")
            outside_skills = Path(tmp) / "real_skills"
            outside_skills.mkdir()
            os.symlink(outside_skills, root / "skills")
            dir_errors = validate_skills.validate_structure(root)
            self.assertTrue(any("symlink not permitted for skills/ directory" in e for e in dir_errors), dir_errors)

    def test_skills_context_md_allowed_and_ui_parity_checks(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            (root / "skills" / "CONTEXT.md").write_text(
                "# Skills room context\n\nZero-network skill guidelines.\n",
                encoding="utf-8",
            )
            self.assertEqual(validate_skills.validate_structure(root), [])

            (root / "src" / "data").mkdir(parents=True, exist_ok=True)
            (root / "src" / "components").mkdir(parents=True, exist_ok=True)
            (root / "src" / "data" / "skills.ts").write_text(
                'import catalogJson from "../../skills/catalog.json";\n'
                'export type GlyphId = "alpha-skill" | "beta-skill";\n'
                'export const SKILLS = catalogJson.skills;\n',
                encoding="utf-8",
            )
            (root / "src" / "components" / "SkillGlyph.tsx").write_text(
                'export function SkillGlyph({ glyphId }: { glyphId: string }) {\n'
                '  switch (glyphId) {\n'
                '    case "alpha-skill": return null;\n'
                '    case "beta-skill": return null;\n'
                '  }\n'
                '}\n',
                encoding="utf-8",
            )
            self.assertEqual(validate_skills.check_ui_parity(root), [])

            (root / "src" / "components" / "SkillGlyph.tsx").write_text(
                'switch (glyphId) { case "alpha-skill": return null; }\n',
                encoding="utf-8",
            )
            parity_errs = validate_skills.check_ui_parity(root)
            self.assertTrue(any("SkillGlyph.tsx" in err for err in parity_errs), parity_errs)

    def test_unit_test_inside_skills_dir_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            (root / "skills" / "alpha-skill" / "test_extra.py").write_text("x = 1\n", encoding="utf-8")
            cat_path = root / "skills" / "catalog.json"
            cat = json.loads(cat_path.read_text(encoding="utf-8"))
            cat["skills"][0]["hasPythonScript"] = True
            cat_path.write_text(json.dumps(cat, indent=2), encoding="utf-8")

            errors = validate_skills.validate_structure(root)
            self.assertTrue(any("belong under top-level tests/" in err for err in errors), errors)

    def test_generic_paths_redacted_secrets_and_external_denylist(self) -> None:
        dummy_aws = "AK" + "IAIOSFODNN7EXAMPLE"
        dummy_ghp = "gh" + "p_SyntheticTokenValue123"
        dummy_supa = "https://syntheticref.supa" + "base.co"
        samples = [
            ("/Us" + "ers/jane/notes.md", "/Us" + "ers/"),
            ("/pri" + "vate/var/run", "/pri" + "vate/"),
            ("/tm" + "p/scratch", "/tm" + "p/"),
            ("Place" + "holder Author", "Place" + "holder"),
            (f"key={dummy_aws}", "redacted-secret(aws-access-key)"),
            (f"tok={dummy_ghp}", "redacted-secret(github-pat)"),
            (f"url={dummy_supa}", "redacted-secret(supabase-host)"),
            ("Wait " + chr(0x2014) + " pause", chr(0x2014)),
        ]
        for bad_line, expected_marker in samples:
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                _make_clean_fixture(root)
                md_path = root / "skills" / "alpha-skill" / "SKILL.md"
                md_path.write_text(
                    md_path.read_text(encoding="utf-8") + f"\n{bad_line}\n",
                    encoding="utf-8",
                )
                leaks = validate_skills.check_leaks(root, "phase2a")
                self.assertTrue(
                    any(expected_marker in item for item in leaks),
                    f"Expected {expected_marker!r} for {bad_line!r}, got {leaks}",
                )
                self.assertFalse(any(dummy_aws in item for item in leaks), leaks)
                self.assertFalse(any(dummy_ghp in item for item in leaks), leaks)

        # External denylist enforces custom substrings and word-bounded terms safely
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            denylist_path = Path(tmp) / "denylist.json"
            denylist_path.write_text(
                json.dumps(
                    {
                        "substrings": ["synthetic-internal/path"],
                        "word_bounded": ["codename"],
                    }
                ),
                encoding="utf-8",
            )
            md_path = root / "skills" / "alpha-skill" / "SKILL.md"
            md_path.write_text(
                md_path.read_text(encoding="utf-8")
                + "\nNormal decodenameword passes. Custom codename and synthetic-internal/path fail.\n",
                encoding="utf-8",
            )
            leaks = validate_skills.check_leaks(root, "phase2a", denylist_path=denylist_path)
            self.assertEqual(len(leaks), 2, leaks)
            self.assertTrue(any("redacted-denylist(substring#" in item for item in leaks), leaks)
            self.assertTrue(any("redacted-denylist(word-bounded#" in item for item in leaks), leaks)
            self.assertFalse(any("synthetic-internal/path" in item for item in leaks), leaks)
            self.assertFalse(any("codename" in item for item in leaks), leaks)

            # Parent symlink on denylist path must be rejected BEFORE calling resolve()/read_text()
            real_deny_dir = Path(tmp) / "real_deny_dir"
            real_deny_dir.mkdir()
            (real_deny_dir / "deny.json").write_text(
                json.dumps({"substrings": ["x"], "word_bounded": []}),
                encoding="utf-8",
            )
            sym_parent = Path(tmp) / "sym_deny_parent"
            os.symlink(real_deny_dir, sym_parent)
            with self.assertRaises(ValueError):
                validate_skills.check_leaks(root, "phase2a", denylist_path=sym_parent / "deny.json")
            with self.assertRaises(ValueError):
                validate_skills.check_leaks(
                    root, "phase2a", denylist_path=sym_parent / ".." / "real_deny_dir" / "deny.json"
                )

        # Forbidden directories and regular .git file inside skills/ must fail; __pycache__/test_*.py skipped cleanly
        for bad_dir in ("out", ".next", "tests"):
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                _make_clean_fixture(root)
                bad_path = root / "skills" / "alpha-skill" / bad_dir
                bad_path.mkdir(parents=True, exist_ok=True)
                (bad_path / "payload.txt").write_text("hidden\n", encoding="utf-8")
                errs = validate_skills.validate_structure(root)
                self.assertTrue(
                    any("forbidden directory" in e and bad_dir in e for e in errs),
                    f"Expected forbidden directory rejection for {bad_dir}, got {errs}",
                )

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            (root / "skills" / "alpha-skill" / ".git").write_text("gitdir: ..\n", encoding="utf-8")
            errs = validate_skills.validate_structure(root)
            self.assertTrue(any("unsupported file type" in e and ".git" in e for e in errs), errs)

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            cache_dir = root / "skills" / "alpha-skill" / "__pycache__"
            cache_dir.mkdir(parents=True, exist_ok=True)
            (cache_dir / "test_cached.py").write_text("x = 1\n", encoding="utf-8")
            self.assertEqual(validate_skills.validate_structure(root), [])

    def test_extra_leak_tokens_env_var(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            md_path = root / "skills" / "alpha-skill" / "SKILL.md"
            md_path.write_text(
                md_path.read_text(encoding="utf-8") + "\nInternal secret-codename ref.\n",
                encoding="utf-8",
            )
            prev = os.environ.get("EXTRA_LEAK_TOKENS")
            try:
                os.environ["EXTRA_LEAK_TOKENS"] = "secret-codename, another-token"
                leaks = validate_skills.check_leaks(root, "phase2a")
            finally:
                if prev is None:
                    os.environ.pop("EXTRA_LEAK_TOKENS", None)
                else:
                    os.environ["EXTRA_LEAK_TOKENS"] = prev
            self.assertEqual(len(leaks), 1, leaks)
            self.assertIn("redacted-env-token(extra#1)", leaks[0])
            self.assertNotIn("secret-codename", leaks[0])

    def test_narrow_allowlists_enforced_strictly(self) -> None:
        attr = "place" + "holder"
        em_dash = chr(0x2014)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)

            (root / "src").mkdir()
            (root / "src" / "Search.tsx").write_text(
                f'<input {attr}="Search skills" className="text-sm {attr}:text-gray-900" />\n',
                encoding="utf-8",
            )
            (root / "AGENTS.md").write_text(
                f"Next.js dev note {em_dash} design tokens.\n",
                encoding="utf-8",
            )
            slop_scripts = root / "skills" / "alpha-skill"
            self.assertEqual(validate_skills.check_leaks(root, "full"), [])

            (root / "src" / "Search.tsx").write_text(
                f'<input {attr}="Search {attr} items" />\n',
                encoding="utf-8",
            )
            leaks = validate_skills.check_leaks(root, "full")
            self.assertEqual(len(leaks), 1, leaks)
            self.assertTrue(leaks[0].startswith("src/Search.tsx:1:"), leaks)

            (slop_scripts / "SKILL.md").write_text(
                (slop_scripts / "SKILL.md").read_text(encoding="utf-8") + f"\nBad {em_dash} dash.\n",
                encoding="utf-8",
            )
            leaks_2 = validate_skills.check_leaks(root, "phase2a")
            self.assertTrue(
                any(item.endswith(f":{em_dash}") for item in leaks_2),
                leaks_2,
            )

    def test_cli_nonzero_exit_with_external_denylist(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            denylist_path = Path(tmp) / "denylist.json"
            denylist_path.write_text(
                json.dumps({"substrings": ["synthetic-leak-marker"], "word_bounded": []}),
                encoding="utf-8",
            )
            # Non-UTF-8 file whose filename contains the marker triggers BOTH validate_structure and check_leaks
            (root / "skills" / "beta-skill" / "synthetic-leak-marker.md").write_bytes(
                b"\xff\xfe"
            )
            (root / "skills" / "beta-skill" / "SKILL.md").write_text(
                (root / "skills" / "beta-skill" / "SKILL.md").read_text(encoding="utf-8")
                + "\nLeaked synthetic-leak-marker mention.\n",
                encoding="utf-8",
            )
            proc = subprocess.run(
                [
                    sys.executable,
                    "-B",
                    str(SCRIPTS_DIR / "validate_skills.py"),
                    "--root",
                    str(root),
                    "--check-leaks",
                    "--scope",
                    "phase2a",
                    "--denylist",
                    str(denylist_path),
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(proc.returncode, 0)
            self.assertIn("skills/beta-skill/<redacted>.md:1: non-UTF-8", proc.stdout)
            self.assertIn("skills/beta-skill/<redacted>.md:1:invalid-utf8", proc.stdout)
            self.assertIn("redacted-denylist(substring#1)", proc.stdout)
            self.assertNotIn("synthetic-leak-marker", proc.stdout)
            self.assertNotIn("synthetic-leak-marker", proc.stderr)

    def test_full_scope_fallback_skips_root_dot_git_file_but_keeps_skills_dot_git(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            # Invalid .git control file forces git ls-files failure and exercises fallback walk
            worktree_git_path = "/Us" + "ers/example/worktrees/x"
            (root / ".git").write_text(f"gitdir: {worktree_git_path}\n", encoding="utf-8")
            (root / "skills" / "alpha-skill" / ".git").write_text("inner\n", encoding="utf-8")
            collected = validate_skills.collect_scope_files(root, "full")
            rels = {p.relative_to(root).as_posix() for p in collected}
            self.assertNotIn(".git", rels)
            self.assertIn("skills/alpha-skill/.git", rels)
            self.assertEqual(validate_skills.check_leaks(root, "full"), [])

    def test_full_scope_git_ls_files_walks_skills_with_nested_dot_git(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            subprocess.run(["git", "-C", str(root), "init", "-q"], check=True)
            nested_git = root / "skills" / "alpha-skill" / ".git"
            nested_git.mkdir(parents=True, exist_ok=True)
            nested_leak_path = "/Us" + "ers/example/nested-leak"
            (nested_git / "config").write_text(f"[core]\n\tworktree = {nested_leak_path}\n", encoding="utf-8")
            # Confirm git ls-files succeeds while hiding files inside the nested .git directory
            ls_proc = subprocess.run(
                ["git", "-C", str(root), "ls-files", "--cached", "--others", "--exclude-standard"],
                capture_output=True,
                text=True,
                check=True,
            )
            self.assertNotIn("skills/alpha-skill/.git/config", ls_proc.stdout)

            collected = validate_skills.collect_scope_files(root, "full")
            rels = {p.relative_to(root).as_posix() for p in collected}
            self.assertIn("skills/alpha-skill/.git/config", rels)
            self.assertNotIn(".git", rels)
            leaks = validate_skills.check_leaks(root, "full")
            self.assertTrue(
                any(item.startswith("skills/alpha-skill/.git/config:2:") for item in leaks),
                leaks,
            )


if __name__ == "__main__":
    unittest.main()
