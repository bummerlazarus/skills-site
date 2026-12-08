#!/usr/bin/env python3
"""Deterministic validator and leak checker for Catholic Creator Skills."""

from __future__ import annotations

import argparse
import ast
import json
import os
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

sys.dont_write_bytecode = True

DEFAULT_ROOT = Path(__file__).resolve().parent.parent

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
MAX_SKILL_LINES = 500
MIN_DESCRIPTION_CHARS = 15
MAX_DESCRIPTION_CHARS = 420

BANNED_NETWORK_MODULES = {
    "aiohttp",
    "ftplib",
    "http",
    "http.client",
    "httpx",
    "playwright",
    "requests",
    "smtplib",
    "socket",
    "urllib",
    "urllib3",
    "websocket",
    "websockets",
    "xmlrpc",
}

NETWORK_TEXT_PATTERNS = [
    re.compile(
        r"(?:^|;)\s*(?:import|from)\s+"
        r"(?:urllib|urllib3|requests|http(?:\.client)?|socket|playwright|httpx|aiohttp)\b"
    ),
    re.compile(
        r"\b(?:urllib\.request|urllib\.parse|http\.client|playwright\.sync_api|playwright\.async_api)\b"
    ),
    re.compile(
        r"\b(?:requests|httpx)\s*\.\s*(?:get|post|put|delete|patch|head|request|Session)\s*\("
    ),
    re.compile(
        r"\bsocket\s*\.\s*(?:socket|create_connection|getaddrinfo)\s*\("
    ),
    re.compile(
        r"""(?:require|import)\s*\(?\s*['"](?:node:http|node:https|node:net|playwright|axios|node-fetch)['"]"""
    ),
]

# Assembled from fragments so this validator script never self-matches during leak scans.
CASE_INSENSITIVE_LEAK_TOKENS: tuple[str, ...] = tuple(
    a + b
    for a, b in (
        ("/Us", "ers/"),
        ("/pri", "vate/"),
        ("/tm", "p/"),
        ("my-skills/", "library"),
        ("place", "holder"),
        ("aifo", "rui"),
        ("rea-", "spec"),
        ("sk-or-", "v1-"),
        ("gh", "p_"),
        ("gh", "o_"),
        ("sb", "p_"),
    )
)

ATTR_TOKEN = "place" + "holder"
EM_DASH_CHAR = chr(0x2014)

HTML_ATTR_RE = re.compile(rf"\b{ATTR_TOKEN}\s*=", re.IGNORECASE)
TAILWIND_VARIANT_RE = re.compile(
    rf"(?<![\w-]):?(?:[a-z0-9-]+:)*{ATTR_TOKEN}:[A-Za-z0-9_/\[\]#%.-]+",
    re.IGNORECASE,
)

EM_DASH_ALLOWLIST_PATHS = {
    "AGENTS.md",
    "skills/slopmonster/references/noslop-patterns.md",
    "skills/slopmonster/references/signs-of-ai-writing.md",
    "skills/slopmonster/scripts/deslop.py",
    "tests/test_deslop.py",
}

ATTR_WORD_FILE_ALLOWLIST: set[str] = set()

SKIP_DIR_NAMES = {
    ".git",
    ".next",
    ".vercel",
    ".worktrees",
    "__pycache__",
    "node_modules",
    "out",
}

SKIP_FILE_NAMES = {
    ".DS_Store",
    ".git",
}

BINARY_SUFFIXES = {
    ".gif",
    ".ico",
    ".jpeg",
    ".jpg",
    ".otf",
    ".pdf",
    ".png",
    ".pyc",
    ".pyo",
    ".ttf",
    ".webp",
    ".woff",
    ".woff2",
    ".zip",
}

REQUIRED_SKILL_STR_FIELDS = (
    "slug",
    "name",
    "categoryId",
    "tagline",
    "lead",
    "slashCommand",
    "whenToUse",
    "firstAsk",
    "credit",
)

REQUIRED_COMPARISON_STR_FIELDS = (
    "prompt",
    "beforeLabel",
    "beforeMeta",
    "beforeSummary",
    "afterLabel",
    "afterMeta",
    "afterSummary",
)


def parse_frontmatter(text: str, rel_path: str, errors: list[str]) -> dict[str, Any] | None:
    if not text.startswith("---\n"):
        errors.append(f"{rel_path}:1: missing opening YAML frontmatter delimiter '---'")
        return None
    end_idx = text.find("\n---\n", 4)
    if end_idx == -1:
        if text.endswith("\n---"):
            end_idx = len(text) - 4
        else:
            errors.append(f"{rel_path}:1: missing closing YAML frontmatter delimiter '---'")
            return None

    raw_block = text[4:end_idx]
    data: dict[str, Any] = {}
    current_map_key: str | None = None

    for offset, raw_line in enumerate(raw_block.splitlines(), start=2):
        if not raw_line.strip() or raw_line.lstrip().startswith("#"):
            continue
        if raw_line.startswith("  ") and current_map_key is not None:
            sub = raw_line.strip()
            if ":" not in sub:
                errors.append(f"{rel_path}:{offset}: invalid nested YAML entry '{sub}'")
                return None
            sub_k, sub_v = sub.split(":", 1)
            sub_k = sub_k.strip()
            sub_v = _strip_yaml_quotes(sub_v.strip())
            if not isinstance(data.get(current_map_key), dict):
                data[current_map_key] = {}
            data[current_map_key][sub_k] = sub_v
            continue

        if raw_line[0].isspace():
            errors.append(f"{rel_path}:{offset}: unexpected indentation in YAML frontmatter")
            return None

        if ":" not in raw_line:
            errors.append(f"{rel_path}:{offset}: invalid YAML frontmatter line '{raw_line}'")
            return None

        key, val = raw_line.split(":", 1)
        key = key.strip()
        val = val.strip()
        if not key or not re.match(r"^[A-Za-z0-9_-]+$", key):
            errors.append(f"{rel_path}:{offset}: invalid YAML key '{key}'")
            return None

        if val == "":
            data[key] = {}
            current_map_key = key
        else:
            data[key] = _strip_yaml_quotes(val)
            current_map_key = None

    return data


def _strip_yaml_quotes(value: str) -> str:
    if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
        return value[1:-1]
    return value


def check_python_ast_imports(py_path: Path, rel_path: str, errors: list[str]) -> None:
    try:
        source = py_path.read_text(encoding="utf-8")
    except UnicodeDecodeError as exc:
        errors.append(f"{rel_path}:1: file is not valid UTF-8 ({exc})")
        return

    try:
        tree = ast.parse(source, filename=rel_path)
    except SyntaxError as exc:
        errors.append(f"{rel_path}:{exc.lineno or 1}: Python syntax error: {exc.msg}")
        return

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                mod = alias.name
                top = mod.split(".")[0]
                if mod in BANNED_NETWORK_MODULES or top in BANNED_NETWORK_MODULES:
                    errors.append(
                        f"{rel_path}:{node.lineno}: forbidden network import '{mod}'"
                    )
        elif isinstance(node, ast.ImportFrom):
            mod = node.module or ""
            top = mod.split(".")[0] if mod else ""
            if mod in BANNED_NETWORK_MODULES or top in BANNED_NETWORK_MODULES:
                errors.append(
                    f"{rel_path}:{node.lineno}: forbidden network import 'from {mod}'"
                )
            for alias in node.names:
                combined = f"{mod}.{alias.name}" if mod else alias.name
                if combined in BANNED_NETWORK_MODULES or alias.name in BANNED_NETWORK_MODULES:
                    errors.append(
                        f"{rel_path}:{node.lineno}: forbidden network import '{combined}'"
                    )
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id == "__import__":
                if node.args and isinstance(node.args[0], ast.Constant) and isinstance(node.args[0].value, str):
                    mod = node.args[0].value
                    if mod in BANNED_NETWORK_MODULES or mod.split(".")[0] in BANNED_NETWORK_MODULES:
                        errors.append(
                            f"{rel_path}:{node.lineno}: forbidden dynamic network import '{mod}'"
                        )


def scan_skills_for_network_usage(skills_dir: Path, root: Path, errors: list[str]) -> None:
    for path in sorted(skills_dir.rglob("*")):
        if not path.is_file():
            continue
        rel_parts = path.relative_to(root).parts
        if any(part in SKIP_DIR_NAMES for part in rel_parts) or path.name in SKIP_FILE_NAMES:
            continue
        if path.suffix.lower() in BINARY_SUFFIXES:
            continue

        rel_path = path.relative_to(root).as_posix()
        if path.suffix == ".py":
            check_python_ast_imports(path, rel_path, errors)

        try:
            text = path.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            errors.append(f"{rel_path}:1: non-UTF-8 file inside skills/ ({exc})")
            continue

        for lineno, line in enumerate(text.splitlines(), start=1):
            for pattern in NETWORK_TEXT_PATTERNS:
                match = pattern.search(line)
                if match:
                    errors.append(
                        f"{rel_path}:{lineno}: forbidden network usage '{match.group(0).strip()}'"
                    )


def validate_structure(root: Path, require_count: int | None = None) -> list[str]:
    errors: list[str] = []

    license_path = root / "LICENSE"
    if not license_path.is_file():
        errors.append("LICENSE:1: missing root MIT LICENSE file")
    else:
        try:
            license_text = license_path.read_text(encoding="utf-8")
            if "MIT License" not in license_text:
                errors.append("LICENSE:1: root LICENSE must declare 'MIT License'")
            if "Edmund Mitchell" not in license_text:
                errors.append("LICENSE:1: root LICENSE must credit 'Edmund Mitchell'")
        except UnicodeDecodeError as exc:
            errors.append(f"LICENSE:1: invalid UTF-8 ({exc})")

    skills_dir = root / "skills"
    catalog_path = skills_dir / "catalog.json"
    if not skills_dir.is_dir():
        errors.append("skills:1: missing skills/ directory")
        return errors
    if not catalog_path.is_file():
        errors.append("skills/catalog.json:1: missing skills/catalog.json")
        return errors

    try:
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    except UnicodeDecodeError as exc:
        errors.append(f"skills/catalog.json:1: invalid UTF-8 ({exc})")
        return errors
    except json.JSONDecodeError as exc:
        errors.append(f"skills/catalog.json:{exc.lineno}: invalid JSON ({exc.msg})")
        return errors

    if not isinstance(catalog, dict):
        errors.append("skills/catalog.json:1: top-level JSON value must be an object")
        return errors

    categories = catalog.get("categories")
    if not isinstance(categories, list) or not categories:
        errors.append("skills/catalog.json:1: 'categories' must be a non-empty list")
        category_ids: set[str] = set()
    else:
        category_ids = set()
        for idx, cat in enumerate(categories):
            if not isinstance(cat, dict):
                errors.append(f"skills/catalog.json:1: categories[{idx}] must be an object")
                continue
            for field in ("id", "number", "title", "description"):
                val = cat.get(field)
                if not isinstance(val, str) or not val.strip():
                    errors.append(
                        f"skills/catalog.json:1: categories[{idx}].{field} must be a non-empty string"
                    )
            cat_id = cat.get("id")
            if isinstance(cat_id, str):
                if cat_id in category_ids:
                    errors.append(f"skills/catalog.json:1: duplicate category id '{cat_id}'")
                category_ids.add(cat_id)

    skills_list = catalog.get("skills")
    if not isinstance(skills_list, list) or not skills_list:
        errors.append("skills/catalog.json:1: 'skills' must be a non-empty list")
        return errors

    if require_count is not None and len(skills_list) != require_count:
        errors.append(
            f"skills/catalog.json:1: expected {require_count} skills, found {len(skills_list)}"
        )

    catalog_slugs: list[str] = []
    seen_slugs: set[str] = set()
    for idx, entry in enumerate(skills_list):
        if not isinstance(entry, dict):
            errors.append(f"skills/catalog.json:1: skills[{idx}] must be an object")
            continue
        slug = entry.get("slug")
        if not isinstance(slug, str) or not SLUG_RE.match(slug):
            errors.append(
                f"skills/catalog.json:1: skills[{idx}].slug '{slug}' must be kebab-case"
            )
            continue
        if slug in seen_slugs:
            errors.append(f"skills/catalog.json:1: duplicate skill slug '{slug}'")
            continue
        seen_slugs.add(slug)
        catalog_slugs.append(slug)

    workflows = catalog.get("workflows")
    workflow_slugs: set[str] = set()
    if not isinstance(workflows, list):
        errors.append("skills/catalog.json:1: 'workflows' must be a list")
    else:
        for idx, wf in enumerate(workflows):
            if not isinstance(wf, dict):
                errors.append(f"skills/catalog.json:1: workflows[{idx}] must be an object")
                continue
            for field in ("slug", "title", "description"):
                val = wf.get(field)
                if not isinstance(val, str) or not val.strip():
                    errors.append(
                        f"skills/catalog.json:1: workflows[{idx}].{field} must be a non-empty string"
                    )
            wf_slug = wf.get("slug")
            if isinstance(wf_slug, str) and wf_slug:
                workflow_slugs.add(wf_slug)
            steps = wf.get("steps")
            if not isinstance(steps, list) or not steps:
                errors.append(
                    f"skills/catalog.json:1: workflows[{idx}].steps must be a non-empty list"
                )
            else:
                for s_idx, step in enumerate(steps):
                    if not isinstance(step, dict):
                        errors.append(
                            f"skills/catalog.json:1: workflows[{idx}].steps[{s_idx}] must be an object"
                        )
                        continue
                    step_slug = step.get("skillSlug")
                    step_slash = step.get("slash")
                    if step_slug not in seen_slugs:
                        errors.append(
                            f"skills/catalog.json:1: workflow '{wf_slug}' references unknown skill '{step_slug}'"
                        )
                    elif step_slash != f"/{step_slug}":
                        errors.append(
                            f"skills/catalog.json:1: workflow '{wf_slug}' step slash '{step_slash}' must equal '/{step_slug}'"
                        )

    actual_dirs: set[str] = set()
    for child in sorted(skills_dir.iterdir()):
        if child.name in SKIP_FILE_NAMES or child.name in SKIP_DIR_NAMES:
            continue
        if child.name == "catalog.json" and child.is_file():
            continue
        if child.is_dir():
            actual_dirs.add(child.name)
        else:
            errors.append(
                f"skills/{child.name}:1: unexpected top-level file inside skills/"
            )

    missing_dirs = seen_slugs - actual_dirs
    extra_dirs = actual_dirs - seen_slugs
    for slug in sorted(missing_dirs):
        errors.append(f"skills/{slug}:1: skill in catalog.json has no matching directory")
    for slug in sorted(extra_dirs):
        errors.append(f"skills/{slug}:1: skill directory on disk is missing from catalog.json")

    for entry in skills_list:
        if not isinstance(entry, dict):
            continue
        slug = entry.get("slug")
        if not isinstance(slug, str) or slug not in seen_slugs:
            continue

        for field in REQUIRED_SKILL_STR_FIELDS:
            val = entry.get(field)
            if not isinstance(val, str) or not val.strip():
                errors.append(
                    f"skills/catalog.json:1: skill '{slug}' field '{field}' must be a non-empty string"
                )

        if entry.get("categoryId") not in category_ids:
            errors.append(
                f"skills/catalog.json:1: skill '{slug}' has unknown categoryId '{entry.get('categoryId')}'"
            )

        if entry.get("slashCommand") != f"/{slug}":
            errors.append(
                f"skills/catalog.json:1: skill '{slug}' slashCommand must be '/{slug}'"
            )

        for bool_field in ("needsFolder", "hasPythonScript"):
            if not isinstance(entry.get(bool_field), bool):
                errors.append(
                    f"skills/catalog.json:1: skill '{slug}' field '{bool_field}' must be a boolean"
                )

        for list_field in ("whatItDoes", "examplePrompts"):
            arr = entry.get(list_field)
            if (
                not isinstance(arr, list)
                or len(arr) < 3
                or any(not isinstance(x, str) or not x.strip() for x in arr)
            ):
                errors.append(
                    f"skills/catalog.json:1: skill '{slug}' field '{list_field}' must contain at least 3 non-empty strings"
                )

        pairs = entry.get("pairsWith")
        expected_min_pairs = 2 if len(seen_slugs) >= 3 else 1
        if (
            not isinstance(pairs, list)
            or not (expected_min_pairs <= len(pairs) <= 2)
            or len(set(pairs)) != len(pairs)
        ):
            errors.append(
                f"skills/catalog.json:1: skill '{slug}' pairsWith must contain {expected_min_pairs}..2 distinct slugs"
            )
        else:
            for paired_slug in pairs:
                if paired_slug == slug or paired_slug not in seen_slugs:
                    errors.append(
                        f"skills/catalog.json:1: skill '{slug}' pairsWith invalid slug '{paired_slug}'"
                    )

        if "workflowRef" not in entry:
            errors.append(
                f"skills/catalog.json:1: skill '{slug}' must include 'workflowRef' (object or null)"
            )
        else:
            wf_ref = entry["workflowRef"]
            if wf_ref is not None:
                if not isinstance(wf_ref, dict):
                    errors.append(
                        f"skills/catalog.json:1: skill '{slug}' workflowRef must be an object or null"
                    )
                else:
                    for wf_field in ("slug", "name", "stepLabel"):
                        v = wf_ref.get(wf_field)
                        if not isinstance(v, str) or not v.strip():
                            errors.append(
                                f"skills/catalog.json:1: skill '{slug}' workflowRef.{wf_field} must be a non-empty string"
                            )
                    if isinstance(wf_ref.get("slug"), str) and wf_ref["slug"] not in workflow_slugs:
                        errors.append(
                            f"skills/catalog.json:1: skill '{slug}' workflowRef.slug '{wf_ref['slug']}' not in workflows"
                        )

        comp = entry.get("comparison")
        if not isinstance(comp, dict):
            errors.append(
                f"skills/catalog.json:1: skill '{slug}' field 'comparison' must be an object"
            )
        else:
            for c_field in REQUIRED_COMPARISON_STR_FIELDS:
                v = comp.get(c_field)
                if not isinstance(v, str) or not v.strip():
                    errors.append(
                        f"skills/catalog.json:1: skill '{slug}' comparison.{c_field} must be a non-empty string"
                    )
            for c_list_field in ("beforeLines", "afterLines"):
                arr = comp.get(c_list_field)
                if (
                    not isinstance(arr, list)
                    or len(arr) < 2
                    or any(not isinstance(x, str) or not x.strip() for x in arr)
                ):
                    errors.append(
                        f"skills/catalog.json:1: skill '{slug}' comparison.{c_list_field} must contain at least 2 non-empty strings"
                    )

        skill_dir = skills_dir / slug
        if not skill_dir.is_dir():
            continue

        py_files = [
            p
            for p in skill_dir.rglob("*.py")
            if not any(part in SKIP_DIR_NAMES for part in p.relative_to(root).parts)
        ]
        if isinstance(entry.get("hasPythonScript"), bool):
            if bool(py_files) != entry["hasPythonScript"]:
                errors.append(
                    f"skills/{slug}:1: catalog hasPythonScript={entry['hasPythonScript']} does not match .py files on disk ({len(py_files)})"
                )

        for test_like in skill_dir.rglob("test_*.py"):
            rel_t = test_like.relative_to(root).as_posix()
            errors.append(
                f"{rel_t}:1: test files belong under top-level tests/, never inside skills/"
            )

        skill_md_path = skill_dir / "SKILL.md"
        rel_md = f"skills/{slug}/SKILL.md"
        if not skill_md_path.is_file():
            errors.append(f"{rel_md}:1: missing SKILL.md")
            continue

        try:
            md_text = skill_md_path.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            errors.append(f"{rel_md}:1: invalid UTF-8 ({exc})")
            continue

        lines = md_text.splitlines()
        if len(lines) == 0:
            errors.append(f"{rel_md}:1: SKILL.md is empty")
            continue
        if len(lines) > MAX_SKILL_LINES:
            errors.append(
                f"{rel_md}:{len(lines)}: SKILL.md exceeds {MAX_SKILL_LINES} lines ({len(lines)} lines)"
            )

        fm = parse_frontmatter(md_text, rel_md, errors)
        if fm is None:
            continue

        fm_name = fm.get("name")
        if fm_name != slug:
            errors.append(
                f"{rel_md}:2: frontmatter name '{fm_name}' must match directory slug '{slug}'"
            )

        fm_desc = fm.get("description")
        if not isinstance(fm_desc, str) or not fm_desc.strip():
            errors.append(f"{rel_md}:3: frontmatter description must be a non-empty string")
        elif len(fm_desc.strip()) < MIN_DESCRIPTION_CHARS:
            errors.append(
                f"{rel_md}:3: frontmatter description is too short ({len(fm_desc.strip())} chars)"
            )
        elif len(fm_desc.strip()) > MAX_DESCRIPTION_CHARS:
            errors.append(
                f"{rel_md}:3: frontmatter description exceeds concise {MAX_DESCRIPTION_CHARS}-char limit ({len(fm_desc.strip())} chars)"
            )

    scan_skills_for_network_usage(skills_dir, root, errors)
    return errors


def collect_scope_files(root: Path, scope: str) -> list[Path]:
    collected: list[Path] = []

    if scope == "phase2a":
        targets = [
            root / "LICENSE",
            root / "scripts",
            root / "skills",
            root / "tests",
        ]
        for target in targets:
            if target.is_file():
                collected.append(target)
            elif target.is_dir():
                for dirpath, dirnames, filenames in os.walk(target):
                    dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIR_NAMES)
                    for fname in sorted(filenames):
                        if fname in SKIP_FILE_NAMES:
                            continue
                        fpath = Path(dirpath) / fname
                        if fpath.suffix.lower() in BINARY_SUFFIXES:
                            continue
                        collected.append(fpath)
        return sorted(set(collected))

    if scope != "full":
        raise ValueError(f"Unsupported scope: {scope}")

    git_marker = root / ".git"
    if git_marker.exists():
        proc = subprocess.run(
            [
                "git",
                "-C",
                str(root),
                "ls-files",
                "--cached",
                "--others",
                "--exclude-standard",
                "-z",
            ],
            capture_output=True,
            check=False,
        )
        if proc.returncode == 0:
            raw_entries = [
                entry.decode("utf-8", errors="surrogateescape")
                for entry in proc.stdout.split(b"\x00")
                if entry
            ]
            for rel in sorted(set(raw_entries)):
                rel_parts = Path(rel).parts
                if any(part in SKIP_DIR_NAMES for part in rel_parts):
                    continue
                fpath = root / rel
                if not fpath.is_file() or fpath.name in SKIP_FILE_NAMES:
                    continue
                if fpath.suffix.lower() in BINARY_SUFFIXES:
                    continue
                collected.append(fpath)
            return collected

    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIR_NAMES)
        for fname in sorted(filenames):
            if fname in SKIP_FILE_NAMES:
                continue
            fpath = Path(dirpath) / fname
            if fpath.suffix.lower() in BINARY_SUFFIXES:
                continue
            collected.append(fpath)
    return sorted(set(collected))


def check_leaks(root: Path, scope: str) -> list[str]:
    violations: list[str] = []
    files = collect_scope_files(root, scope)
    extra_tokens = [
        tok.strip()
        for tok in os.environ.get("EXTRA_LEAK_TOKENS", "").split(",")
        if tok.strip()
    ]
    tokens = list(CASE_INSENSITIVE_LEAK_TOKENS) + extra_tokens

    for fpath in files:
        rel_path = fpath.relative_to(root).as_posix()
        try:
            text = fpath.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            violations.append(f"{rel_path}:1:invalid-utf8 ({exc})")
            continue

        for lineno, line in enumerate(text.splitlines(), start=1):
            if EM_DASH_CHAR in line and rel_path not in EM_DASH_ALLOWLIST_PATHS:
                violations.append(f"{rel_path}:{lineno}:{EM_DASH_CHAR}")

            for token in tokens:
                if token == ATTR_TOKEN:
                    if rel_path in ATTR_WORD_FILE_ALLOWLIST:
                        continue
                    sanitized = TAILWIND_VARIANT_RE.sub("", line)
                    sanitized = HTML_ATTR_RE.sub("", sanitized)
                    match = re.search(re.escape(token), sanitized, flags=re.IGNORECASE)
                    if match:
                        violations.append(f"{rel_path}:{lineno}:{match.group(0)}")
                else:
                    match = re.search(re.escape(token), line, flags=re.IGNORECASE)
                    if match:
                        violations.append(f"{rel_path}:{lineno}:{match.group(0)}")

    return violations


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate Catholic Creator Skills catalog, frontmatter, offline purity, and leak gates."
    )
    parser.add_argument(
        "--root",
        type=Path,
        default=DEFAULT_ROOT,
        help="Repository root directory to validate (defaults to repo root).",
    )
    parser.add_argument(
        "--check-leaks",
        action="store_true",
        help="Run case-insensitive private path, client, and em-dash leak scan.",
    )
    parser.add_argument(
        "--scope",
        choices=("phase2a", "full"),
        default="full",
        help="File scope for --check-leaks ('phase2a' or 'full').",
    )
    parser.add_argument(
        "--require-count",
        type=int,
        default=None,
        help="Optional exact number of skills required in skills/catalog.json.",
    )
    args = parser.parse_args(argv)

    root = args.root.resolve()
    errors = validate_structure(root, require_count=args.require_count)

    leak_violations: list[str] = []
    if args.check_leaks:
        leak_violations = check_leaks(root, args.scope)

    all_issues = errors + leak_violations
    if all_issues:
        for issue in all_issues:
            print(issue)
        return 1

    catalog = json.loads((root / "skills" / "catalog.json").read_text(encoding="utf-8"))
    skill_count = len(catalog.get("skills", []))
    cat_count = len(catalog.get("categories", []))
    wf_count = len(catalog.get("workflows", []))
    if args.check_leaks:
        scanned_count = len(collect_scope_files(root, args.scope))
        print(
            f"OK: {skill_count} skills, {cat_count} categories, {wf_count} workflows validated; "
            f"0 leaks across {scanned_count} files (scope={args.scope})."
        )
    else:
        print(
            f"OK: {skill_count} skills, {cat_count} categories, {wf_count} workflows validated; "
            f"0 network imports."
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
