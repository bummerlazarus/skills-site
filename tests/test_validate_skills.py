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
                "tagline": "Organize notes cleanly before drafting.",
                "lead": "Turns loose notes and pasted excerpts into a source packet.",
                "slashCommand": "/alpha-skill",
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
                "tagline": "Cross-check every quotation before publishing.",
                "lead": "Audits every quote and citation against your pasted packet.",
                "slashCommand": "/beta-skill",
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
    }
    (skills_dir / "catalog.json").write_text(
        json.dumps(catalog, indent=2) + "\n",
        encoding="utf-8",
    )


class ValidateSkillsTests(unittest.TestCase):
    def test_live_worktree_passes_structure_and_phase2a_leaks(self) -> None:
        errors = validate_skills.validate_structure(REPO_ROOT, require_count=10)
        self.assertEqual(errors, [], "\n".join(errors))
        leaks = validate_skills.check_leaks(REPO_ROOT, "phase2a")
        self.assertEqual(leaks, [], "\n".join(leaks))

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
        ]
        self.assertEqual([s["slug"] for s in catalog["skills"]], expected_slugs)
        self.assertEqual([c["number"] for c in catalog["categories"]], ["01", "02", "03"])
        self.assertEqual(len(catalog["workflows"]), 2)

    def test_clean_fixture_passes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            # Place fixture inside a .worktrees/ parent folder to ensure relative-path filtering works.
            root = Path(tmp) / ".worktrees" / "sample-worktree"
            root.mkdir(parents=True, exist_ok=True)
            _make_clean_fixture(root)
            self.assertEqual(validate_skills.validate_structure(root), [])
            self.assertEqual(validate_skills.check_leaks(root, "phase2a"), [])
            self.assertEqual(validate_skills.check_leaks(root, "full"), [])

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

    def test_forbidden_network_imports_rejected(self) -> None:
        banned_snippets = [
            "import urllib.request\n",
            "import requests\n",
            "from http.client import HTTPSConnection\n",
            "import socket\n",
            "from playwright.sync_api import sync_playwright\n",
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
                    any("forbidden network" in err for err in errors),
                    f"Expected network rejection for {snippet!r}, got {errors}",
                )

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

    def test_all_leak_tokens_and_em_dash_caught_with_exact_location(self) -> None:
        samples = [
            "/Us" + "ers/jane/notes.md",
            "/pri" + "vate/var/run",
            "/tm" + "p/scratch",
            "my-skills/" + "library",
            "Place" + "holder Author",
            "aifo" + "rui",
            "rea-" + "spec",
            "sk-or-" + "v1-test",
            "gh" + "p_test",
            "gh" + "o_test",
            "sb" + "p_test",
            "Wait " + chr(0x2014) + " pause",
        ]
        for bad_line in samples:
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                _make_clean_fixture(root)
                md_path = root / "skills" / "alpha-skill" / "SKILL.md"
                base = md_path.read_text(encoding="utf-8")
                md_path.write_text(base + f"\n{bad_line}\n", encoding="utf-8")

                leaks = validate_skills.check_leaks(root, "phase2a")
                self.assertTrue(
                    any(item.startswith("skills/alpha-skill/SKILL.md:") for item in leaks),
                    f"Expected leak violation for {bad_line!r}, got {leaks}",
                )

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
            self.assertIn("secret-codename", leaks[0])

    def test_narrow_allowlists_enforced_strictly(self) -> None:
        attr = "place" + "holder"
        em_dash = chr(0x2014)
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)

            # HTML attribute and Tailwind variant pass in full scope
            (root / "src").mkdir()
            (root / "src" / "Search.tsx").write_text(
                f'<input {attr}="Search skills" className="text-sm {attr}:text-gray-900" />\n',
                encoding="utf-8",
            )
            # AGENTS.md allowlist passes for Next.js em-dash notice only
            (root / "AGENTS.md").write_text(
                f"Next.js dev note {em_dash} design tokens.\n",
                encoding="utf-8",
            )
            # Slopmonster detection script allowlisted for em dash only
            slop_scripts = root / "skills" / "alpha-skill"
            self.assertEqual(validate_skills.check_leaks(root, "full"), [])

            # Prose inside attribute value STILL fails!
            (root / "src" / "Search.tsx").write_text(
                f'<input {attr}="Search {attr} items" />\n',
                encoding="utf-8",
            )
            leaks = validate_skills.check_leaks(root, "full")
            self.assertEqual(len(leaks), 1, leaks)
            self.assertTrue(leaks[0].startswith("src/Search.tsx:1:"), leaks)

            # Non-allowlisted SKILL.md with em dash fails
            (slop_scripts / "SKILL.md").write_text(
                (slop_scripts / "SKILL.md").read_text(encoding="utf-8") + f"\nBad {em_dash} dash.\n",
                encoding="utf-8",
            )
            leaks_2 = validate_skills.check_leaks(root, "phase2a")
            self.assertTrue(
                any(item.endswith(f":{em_dash}") for item in leaks_2),
                leaks_2,
            )

    def test_cli_nonzero_exit_on_violation(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            _make_clean_fixture(root)
            bad_tok = "aifo" + "rui"
            (root / "skills" / "beta-skill" / "SKILL.md").write_text(
                (root / "skills" / "beta-skill" / "SKILL.md").read_text(encoding="utf-8")
                + f"\nLeaked {bad_tok} mention.\n",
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
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertNotEqual(proc.returncode, 0)
            self.assertIn("skills/beta-skill/SKILL.md:", proc.stdout)


if __name__ == "__main__":
    unittest.main()
