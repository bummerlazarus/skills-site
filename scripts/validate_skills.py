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
    "asyncio",
    "ftplib",
    "http",
    "http.client",
    "httpx",
    "importlib",
    "imaplib",
    "multiprocessing",
    "multiprocessing.connection",
    "nntplib",
    "playwright",
    "poplib",
    "pty",
    "requests",
    "smtplib",
    "socket",
    "ssl",
    "subprocess",
    "telnetlib",
    "urllib",
    "urllib3",
    "webbrowser",
    "websocket",
    "websockets",
    "xmlrpc",
}

BANNED_DYNAMIC_EXEC_NAMES = {"eval", "exec"}
BANNED_OS_CALL_ATTRS = {
    "execl",
    "execle",
    "execlp",
    "execlpe",
    "execv",
    "execve",
    "execvp",
    "execvpe",
    "popen",
    "spawnl",
    "spawnle",
    "spawnlp",
    "spawnlpe",
    "spawnv",
    "spawnve",
    "spawnvp",
    "spawnvpe",
    "system",
}

PROMPT_DELIMITER_LINE_RE = re.compile(
    r"^={3,}\s*(?:FILE|END\s+FILE)\b", re.IGNORECASE | re.MULTILINE
)

NETWORK_TEXT_PATTERNS = [
    re.compile(
        r"(?:^|;)\s*(?:import|from)\s+"
        r"(?:urllib|urllib3|requests|http(?:\.client)?|socket|playwright|httpx|aiohttp|subprocess|importlib|pty|ssl|webbrowser)\b"
    ),
    re.compile(
        r"\b(?:urllib\.request|urllib\.parse|http\.client|playwright\.sync_api|playwright\.async_api|importlib\.import_module)\b"
    ),
    re.compile(
        r"\b(?:requests|httpx)\s*\.\s*(?:get|post|put|delete|patch|head|request|Session)\s*\("
    ),
    re.compile(
        r"\bsocket\s*\.\s*(?:socket|create_connection|getaddrinfo)\s*\("
    ),
    re.compile(
        r"""(?:require|import)\s*\(?\s*['"](?:node:http|node:https|node:net|node:child_process|child_process|playwright|axios|node-fetch)['"]"""
    ),
    re.compile(
        r"\b(?:fetch\s*\(|XMLHttpRequest\b|WebSocket\b|EventSource\b|navigator\.sendBeacon\b)"
    ),
    re.compile(
        r"\b(?:curl|wget|Invoke-WebRequest|iwr)\b", re.IGNORECASE
    ),
    re.compile(
        r"\bpowershell\b.*(?:-c\b|-command\b|\biex\b|\birm\b)", re.IGNORECASE
    ),
    re.compile(
        r"\b(?:WebFetch|WebSearch|" + "fire" + r"crawl)\b", re.IGNORECASE
    ),
    re.compile(
        r"\b(?:mc" + r"p__[A-Za-z0-9_-]+|catholiccross" + r"reference|bolls\." + r"life)\b",
        re.IGNORECASE,
    ),
]

# Assembled from fragments so this validator script never self-matches during generic path scans.
CASE_INSENSITIVE_LEAK_TOKENS: tuple[str, ...] = tuple(
    a + b
    for a, b in (
        ("/Us", "ers/"),
        ("C:\\Us", "ers\\"),
        ("/pri", "vate/"),
        ("/tm", "p/"),
        ("place", "holder"),
    )
)

# Secret detectors always emit a redacted rule label rather than printing the matched value.
SECRET_LEAK_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("supabase-host", re.compile(r"[a-z0-9-]+\.supa" + r"base\.co", re.IGNORECASE)),
    ("openrouter-key", re.compile(r"sk-or-" + r"v1-[A-Za-z0-9_-]*", re.IGNORECASE)),
    ("anthropic-key", re.compile(r"sk-" + r"ant-[A-Za-z0-9_-]*", re.IGNORECASE)),
    ("openai-key", re.compile(r"sk-" + r"proj-[A-Za-z0-9_-]*", re.IGNORECASE)),
    ("github-pat", re.compile(r"\bgh" + r"p_[A-Za-z0-9_]*")),
    ("github-oauth", re.compile(r"\bgh" + r"o_[A-Za-z0-9_]*")),
    ("supabase-pat", re.compile(r"\bsb" + r"p_[A-Za-z0-9_]*")),
    ("private-key-header", re.compile(r"-----BE" + r"GIN [A-Z0-9 ]*-----")),
    ("aws-access-key", re.compile(r"\b" + "AK" + r"IA[0-9A-Z]{16}\b")),
)

TOP_LEVEL_SKILLS_ALLOWLIST = {"catalog.json", "CONTEXT.md"}
ALLOWED_SKILL_TEXT_EXTENSIONS = {".md", ".txt", ".json", ".py"}
ALLOWED_SKILL_FILENAMES = {"LICENSE"}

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

SKILL_SKIP_DIR_NAMES = {"__pycache__"}
FORBIDDEN_SKILL_DIR_NAMES = {
    ".git",
    ".next",
    ".vercel",
    ".worktrees",
    "node_modules",
    "out",
    "tests",
}

SKIP_FILE_NAMES = {
    ".DS_Store",
    ".git",
}

SKILL_SKIP_FILE_NAMES = {".DS_Store"}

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


def has_symlink_component(root: Path, target: Path) -> bool:
    if root.is_symlink():
        return True
    try:
        rel = target.relative_to(root)
    except ValueError:
        return True

    cursor = root
    for part in rel.parts:
        cursor = cursor / part
        if cursor.is_symlink():
            return True

    try:
        real_root = root.resolve(strict=True)
        real_target = target.resolve(strict=False)
        real_target.relative_to(real_root)
    except (OSError, ValueError):
        return True
    return False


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

    os_aliases: set[str] = set()
    importlib_aliases: set[str] = set()
    banned_callables: set[str] = set()
    forbidden_attrs = BANNED_OS_CALL_ATTRS | {"__import__", "import_module"}

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                mod = alias.name
                top = mod.split(".")[0]
                local_name = alias.asname or mod.split(".")[-1]
                if mod == "os" or top == "os":
                    if mod == "os":
                        os_aliases.add(alias.asname or "os")
                if mod == "importlib" or top == "importlib":
                    if mod == "importlib":
                        importlib_aliases.add(alias.asname or "importlib")
                if mod in BANNED_NETWORK_MODULES or top in BANNED_NETWORK_MODULES:
                    errors.append(
                        f"{rel_path}:{node.lineno}: forbidden network import '{mod}'"
                    )
                    if alias.name.endswith("import_module"):
                        banned_callables.add(local_name)
        elif isinstance(node, ast.ImportFrom):
            mod = node.module or ""
            top = mod.split(".")[0] if mod else ""
            if top in ("os", "importlib") and any(a.name == "*" for a in node.names):
                errors.append(
                    f"{rel_path}:{node.lineno}: forbidden wildcard import 'from {mod} import *'"
                )
            if mod in BANNED_NETWORK_MODULES or top in BANNED_NETWORK_MODULES:
                errors.append(
                    f"{rel_path}:{node.lineno}: forbidden network import 'from {mod}'"
                )
            for alias in node.names:
                combined = f"{mod}.{alias.name}" if mod else alias.name
                local_name = alias.asname or alias.name
                if top == "os" and alias.name in BANNED_OS_CALL_ATTRS:
                    errors.append(
                        f"{rel_path}:{node.lineno}: forbidden os shell import '{combined}'"
                    )
                    banned_callables.add(local_name)
                if top == "importlib" and alias.name == "import_module":
                    banned_callables.add(local_name)
                if combined in BANNED_NETWORK_MODULES or alias.name in BANNED_NETWORK_MODULES:
                    errors.append(
                        f"{rel_path}:{node.lineno}: forbidden network import '{combined}'"
                    )

    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name):
                if node.func.id in BANNED_DYNAMIC_EXEC_NAMES:
                    errors.append(
                        f"{rel_path}:{node.lineno}: forbidden dynamic execution '{node.func.id}()'"
                    )
                elif node.func.id in banned_callables:
                    errors.append(
                        f"{rel_path}:{node.lineno}: forbidden aliased execution call '{node.func.id}()'"
                    )
                elif node.func.id == "__import__":
                    if (
                        node.args
                        and isinstance(node.args[0], ast.Constant)
                        and isinstance(node.args[0].value, str)
                    ):
                        mod = node.args[0].value
                        if mod in BANNED_NETWORK_MODULES or mod.split(".")[0] in BANNED_NETWORK_MODULES:
                            errors.append(
                                f"{rel_path}:{node.lineno}: forbidden dynamic network import '{mod}'"
                            )
                    else:
                        errors.append(
                            f"{rel_path}:{node.lineno}: forbidden non-constant __import__() call"
                        )
                elif node.func.id == "getattr" and len(node.args) >= 2:
                    attr_arg = node.args[1]
                    if isinstance(attr_arg, ast.Constant) and attr_arg.value in forbidden_attrs:
                        errors.append(
                            f"{rel_path}:{node.lineno}: forbidden dynamic getattr '{attr_arg.value}'"
                        )
            elif isinstance(node.func, ast.Attribute):
                if isinstance(node.func.value, ast.Name):
                    obj_name = node.func.value.id
                    attr_name = node.func.attr
                    if obj_name in os_aliases and attr_name in BANNED_OS_CALL_ATTRS:
                        errors.append(
                            f"{rel_path}:{node.lineno}: forbidden os shell execution '{obj_name}.{attr_name}()'"
                        )
                    elif obj_name in importlib_aliases and attr_name == "import_module":
                        errors.append(
                            f"{rel_path}:{node.lineno}: forbidden dynamic import '{obj_name}.import_module()'"
                        )


def scan_skills_for_network_usage(skills_dir: Path, root: Path, errors: list[str]) -> None:
    if has_symlink_component(root, skills_dir):
        errors.append("skills:1: symlink not permitted for skills/ directory")
        return

    for top_entry in sorted(skills_dir.iterdir()):
        if has_symlink_component(root, top_entry):
            rel_entry = top_entry.relative_to(root).as_posix()
            errors.append(f"{rel_entry}:1: symlink not permitted inside skills/")

    for dirpath, dirnames, filenames in os.walk(skills_dir):
        dir_p = Path(dirpath)
        if has_symlink_component(root, dir_p):
            rel_d = dir_p.relative_to(root).as_posix()
            errors.append(f"{rel_d}:1: symlink directory not permitted inside skills/")
            dirnames[:] = []
            continue

        rel_dir_parts = dir_p.relative_to(skills_dir).parts
        if any(part in SKILL_SKIP_DIR_NAMES for part in rel_dir_parts):
            dirnames[:] = []
            continue

        kept_dirs: list[str] = []
        for dname in sorted(dirnames):
            dpath = dir_p / dname
            rel_d = dpath.relative_to(root).as_posix()
            if has_symlink_component(root, dpath):
                errors.append(f"{rel_d}:1: symlink directory not permitted inside skills/")
                continue
            if dname in SKILL_SKIP_DIR_NAMES:
                continue
            if dname in FORBIDDEN_SKILL_DIR_NAMES or dname.startswith("."):
                errors.append(f"{rel_d}:1: forbidden directory '{dname}' inside skills/")
                continue
            kept_dirs.append(dname)
        dirnames[:] = kept_dirs

        for fname in sorted(filenames):
            if fname in SKILL_SKIP_FILE_NAMES:
                continue
            path = dir_p / fname
            rel_path = path.relative_to(root).as_posix()
            if has_symlink_component(root, path):
                errors.append(f"{rel_path}:1: symlink file not permitted inside skills/")
                continue
            if not path.is_file():
                continue

            suffix = path.suffix.lower()
            is_top_level_allowed = dir_p == skills_dir and fname in TOP_LEVEL_SKILLS_ALLOWLIST
            if not is_top_level_allowed:
                if fname not in ALLOWED_SKILL_FILENAMES and suffix not in ALLOWED_SKILL_TEXT_EXTENSIONS:
                    errors.append(
                        f"{rel_path}:1: unsupported file type inside skill bundle (allowed: .md, .txt, .json, .py, LICENSE)"
                    )
                    continue
                if "scripts" in path.relative_to(skills_dir).parts[1:-1] and suffix != ".py":
                    errors.append(
                        f"{rel_path}:1: only .py files are permitted inside skill scripts/ directories"
                    )
                    continue

            if suffix == ".py":
                check_python_ast_imports(path, rel_path, errors)

            try:
                text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
            except UnicodeDecodeError as exc:
                errors.append(f"{rel_path}:1: non-UTF-8 file inside skills/ ({exc})")
                continue

            for lineno, line in enumerate(text.splitlines(), start=1):
                if PROMPT_DELIMITER_LINE_RE.match(line):
                    errors.append(
                        f"{rel_path}:{lineno}: forbidden prompt delimiter sequence inside skills/"
                    )
                for pattern in NETWORK_TEXT_PATTERNS:
                    match = pattern.search(line)
                    if match:
                        errors.append(
                            f"{rel_path}:{lineno}: forbidden network or web-tool usage '{match.group(0).strip()}'"
                        )


def validate_structure(root: Path, require_count: int | None = None) -> list[str]:
    errors: list[str] = []

    if root.is_symlink():
        errors.append(".:1: repository root must not be a symlink")
        return errors

    license_path = root / "LICENSE"
    if has_symlink_component(root, license_path):
        errors.append("LICENSE:1: symlink not permitted for LICENSE")
    elif not license_path.is_file():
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
    if has_symlink_component(root, skills_dir):
        errors.append("skills:1: symlink not permitted for skills/ directory")
        return errors
    if not skills_dir.is_dir():
        errors.append("skills:1: missing skills/ directory")
        return errors
    if has_symlink_component(root, catalog_path):
        errors.append("skills/catalog.json:1: symlink not permitted for skills/catalog.json")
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
        if child.is_symlink():
            continue
        if child.name in SKILL_SKIP_FILE_NAMES or child.name in SKILL_SKIP_DIR_NAMES:
            continue
        if child.name in TOP_LEVEL_SKILLS_ALLOWLIST and child.is_file():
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

        if entry.get("glyphId") != slug:
            errors.append(
                f"skills/catalog.json:1: skill '{slug}' glyphId must equal '{slug}'"
            )

        expected_cmd = f"npx skills@1.9.0 add bummerlazarus/skills-site --skill {slug}"
        if entry.get("installCommand") != expected_cmd:
            errors.append(
                f"skills/catalog.json:1: skill '{slug}' installCommand must equal '{expected_cmd}'"
            )

        for meta_field in ("author", "updatedAt"):
            m_val = entry.get(meta_field)
            if not isinstance(m_val, str) or not m_val.strip():
                errors.append(
                    f"skills/catalog.json:1: skill '{slug}' field '{meta_field}' must be a non-empty string"
                )

        credit_links = entry.get("creditLinks")
        if credit_links is not None:
            if not isinstance(credit_links, list) or not credit_links:
                errors.append(
                    f"skills/catalog.json:1: skill '{slug}' field 'creditLinks' must be a non-empty list when present"
                )
            else:
                for link in credit_links:
                    if (
                        not isinstance(link, dict)
                        or set(link) != {"label", "url"}
                        or not isinstance(link.get("label"), str)
                        or not link["label"].strip()
                        or re.search(r"[\[\]\n]", link["label"])
                        or not isinstance(link.get("url"), str)
                        or not re.fullmatch(r"https://[A-Za-z0-9.-]+(?:/[^\s\"'<>()\[\]`]*)?", link["url"])
                    ):
                        errors.append(
                            f"skills/catalog.json:1: skill '{slug}' creditLinks entries need exactly a non-empty 'label' and an https 'url'"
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
        if has_symlink_component(root, skill_dir) or not skill_dir.is_dir():
            continue

        py_files = [
            p
            for p in skill_dir.rglob("*.py")
            if not has_symlink_component(root, p)
            and not any(part in SKILL_SKIP_DIR_NAMES for part in p.relative_to(skills_dir).parts)
        ]
        if isinstance(entry.get("hasPythonScript"), bool):
            if bool(py_files) != entry["hasPythonScript"]:
                errors.append(
                    f"skills/{slug}:1: catalog hasPythonScript={entry['hasPythonScript']} does not match .py files on disk ({len(py_files)})"
                )

        for test_like in skill_dir.rglob("test_*.py"):
            if has_symlink_component(root, test_like):
                continue
            if any(part in SKILL_SKIP_DIR_NAMES for part in test_like.relative_to(skills_dir).parts):
                continue
            rel_t = test_like.relative_to(root).as_posix()
            errors.append(
                f"{rel_t}:1: test files belong under top-level tests/, never inside skills/"
            )

        skill_md_path = skill_dir / "SKILL.md"
        rel_md = f"skills/{slug}/SKILL.md"
        if has_symlink_component(root, skill_md_path):
            errors.append(f"{rel_md}:1: symlink not permitted for SKILL.md")
            continue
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

    hero_prompts = catalog.get("heroStreamPrompts")
    if not isinstance(hero_prompts, list) or not hero_prompts:
        errors.append("skills/catalog.json:1: 'heroStreamPrompts' must be a non-empty list")
    else:
        for h_idx, hp in enumerate(hero_prompts):
            if not isinstance(hp, dict):
                errors.append(f"skills/catalog.json:1: heroStreamPrompts[{h_idx}] must be an object")
                continue
            hp_prompt = hp.get("prompt")
            hp_slug = hp.get("slug")
            hp_slash = hp.get("slash")
            if not isinstance(hp_prompt, str) or not hp_prompt.strip():
                errors.append(f"skills/catalog.json:1: heroStreamPrompts[{h_idx}].prompt must be a non-empty string")
            if hp_slug not in seen_slugs:
                errors.append(f"skills/catalog.json:1: heroStreamPrompts[{h_idx}].slug '{hp_slug}' not in skills")
            elif hp_slash != f"/{hp_slug}":
                errors.append(
                    f"skills/catalog.json:1: heroStreamPrompts[{h_idx}].slash '{hp_slash}' must equal '/{hp_slug}'"
                )

    scan_skills_for_network_usage(skills_dir, root, errors)
    return errors


def _extract_ts_section(ts_text: str, marker: str, end_marker: str) -> str:
    start = ts_text.find(marker)
    if start == -1:
        return ""
    end = ts_text.find(end_marker, start + len(marker))
    if end == -1:
        return ts_text[start:]
    return ts_text[start:end]


def check_ui_parity(root: Path) -> list[str]:
    errors: list[str] = []
    catalog_path = root / "skills" / "catalog.json"
    skills_ts_path = root / "src" / "data" / "skills.ts"
    glyph_tsx_path = root / "src" / "components" / "SkillGlyph.tsx"

    for label, path in (
        ("skills/catalog.json", catalog_path),
        ("src/data/skills.ts", skills_ts_path),
        ("src/components/SkillGlyph.tsx", glyph_tsx_path),
    ):
        if has_symlink_component(root, path):
            return [f"{label}:1: symlink not permitted for UI parity file"]
        if not path.is_file():
            return [f"{label}:1: missing {label} for UI parity check"]

    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    ts_text = skills_ts_path.read_text(encoding="utf-8")
    glyph_tsx_text = glyph_tsx_path.read_text(encoding="utf-8")

    if not re.search(
        r'import\s+\w+\s+from\s+["\']\.\./\.\./skills/catalog\.json["\']',
        ts_text,
    ):
        errors.append(
            "src/data/skills.ts:1: must import '../../skills/catalog.json' as single source of truth"
        )

    glyph_block = _extract_ts_section(ts_text, "export type GlyphId =", ";")
    ts_glyphs = re.findall(r'"([a-z0-9-]+)"', glyph_block)
    tsx_glyph_cases = re.findall(r'case\s+"([a-z0-9-]+)"\s*:', glyph_tsx_text)

    json_skill_slugs = [s["slug"] for s in catalog.get("skills", [])]
    json_glyph_ids = [s["glyphId"] for s in catalog.get("skills", [])]

    if ts_glyphs != json_skill_slugs:
        errors.append(
            f"src/data/skills.ts:1: GlyphId {ts_glyphs} does not match catalog skills {json_skill_slugs}"
        )
    if set(tsx_glyph_cases) != set(json_glyph_ids) or len(tsx_glyph_cases) != len(json_glyph_ids):
        errors.append(
            f"src/components/SkillGlyph.tsx:1: switch cases {tsx_glyph_cases} do not match catalog glyphIds {json_glyph_ids}"
        )
    return errors


def _load_external_denylist(
    denylist_path: Path | None,
) -> tuple[list[str], list[re.Pattern[str]]]:
    raw_path = denylist_path
    if raw_path is None:
        env_val = os.environ.get("SKILLS_LEAK_DENYLIST", "").strip()
        if env_val:
            raw_path = Path(env_val)
    if raw_path is None:
        return [], []
    if ".." in raw_path.parts:
        raise ValueError(f"Denylist path must not contain '..' traversal segments: {raw_path}")
    abs_raw = Path(os.path.abspath(os.fspath(raw_path)))
    darwin_os_symlinks = (
        {Path("/var"), Path("/tmp"), Path("/etc")}
        if sys.platform == "darwin"
        else set()
    )
    cursor = Path(abs_raw.anchor) if abs_raw.anchor else Path(".")
    for part in abs_raw.parts[1:] if abs_raw.anchor else abs_raw.parts:
        cursor = cursor / part
        if cursor in darwin_os_symlinks:
            continue
        if cursor.is_symlink():
            raise ValueError(f"Denylist path or parent must not be a symlink: {raw_path}")
    resolved = raw_path.resolve(strict=True)
    if not resolved.is_file():
        raise ValueError(f"Denylist file not found: {raw_path}")

    data = json.loads(resolved.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"Denylist JSON must be an object: {raw_path}")

    raw_subs = data.get("substrings", [])
    raw_wb = data.get("word_bounded", [])
    if not isinstance(raw_subs, list) or any(
        not isinstance(item, str) or not item.strip() for item in raw_subs
    ):
        raise ValueError(f"Denylist 'substrings' must be a list of non-empty strings: {raw_path}")
    if not isinstance(raw_wb, list) or any(
        not isinstance(item, str) or not item.strip() for item in raw_wb
    ):
        raise ValueError(f"Denylist 'word_bounded' must be a list of non-empty strings: {raw_path}")

    wb_patterns = [
        re.compile(r"\b" + re.escape(term) + r"\b", re.IGNORECASE)
        for term in raw_wb
    ]
    return list(raw_subs), wb_patterns


def _collect_skills_tree(root: Path) -> list[Path]:
    skills_dir = root / "skills"
    if skills_dir.is_symlink():
        return [skills_dir]
    if not skills_dir.is_dir():
        return []

    collected: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(skills_dir):
        kept_dirs: list[str] = []
        for d in sorted(dirnames):
            dp = Path(dirpath) / d
            if dp.is_symlink():
                collected.append(dp)
                continue
            if d in SKILL_SKIP_DIR_NAMES:
                continue
            kept_dirs.append(d)
        dirnames[:] = kept_dirs
        for fname in sorted(filenames):
            if fname in SKILL_SKIP_FILE_NAMES:
                continue
            fpath = Path(dirpath) / fname
            if not fpath.is_symlink() and fpath.suffix.lower() in BINARY_SUFFIXES:
                continue
            collected.append(fpath)
    return collected


def collect_scope_files(root: Path, scope: str) -> list[Path]:
    collected: list[Path] = []

    if scope == "phase2a":
        for target in (root / "LICENSE", root / "scripts", root / "tests"):
            if target.is_symlink() or target.is_file():
                collected.append(target)
            elif target.is_dir():
                for dirpath, dirnames, filenames in os.walk(target):
                    kept_dirs: list[str] = []
                    for d in sorted(dirnames):
                        dp = Path(dirpath) / d
                        if dp.is_symlink():
                            collected.append(dp)
                            continue
                        if d in SKIP_DIR_NAMES:
                            continue
                        kept_dirs.append(d)
                    dirnames[:] = kept_dirs
                    for fname in sorted(filenames):
                        if fname in SKIP_FILE_NAMES:
                            continue
                        fpath = Path(dirpath) / fname
                        if not fpath.is_symlink() and fpath.suffix.lower() in BINARY_SUFFIXES:
                            continue
                        collected.append(fpath)
        collected.extend(_collect_skills_tree(root))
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
                in_skills = bool(rel_parts and rel_parts[0] == "skills")
                dir_skip = SKILL_SKIP_DIR_NAMES if in_skills else SKIP_DIR_NAMES
                file_skip = SKILL_SKIP_FILE_NAMES if in_skills else SKIP_FILE_NAMES
                if any(part in dir_skip for part in rel_parts[:-1]):
                    continue
                fpath = root / rel
                if fpath.name in file_skip:
                    continue
                if not fpath.is_symlink() and not fpath.is_file():
                    continue
                if not fpath.is_symlink() and fpath.suffix.lower() in BINARY_SUFFIXES:
                    continue
                collected.append(fpath)
            # Always walk skills/ directly so nested git worktrees/subrepos cannot hide files from git ls-files
            collected.extend(_collect_skills_tree(root))
            return sorted(set(collected))

    for dirpath, dirnames, filenames in os.walk(root):
        dir_p = Path(dirpath)
        rel_dir_parts = dir_p.relative_to(root).parts
        in_skills = bool(rel_dir_parts and rel_dir_parts[0] == "skills")
        dir_skip = SKILL_SKIP_DIR_NAMES if in_skills else SKIP_DIR_NAMES
        file_skip = SKILL_SKIP_FILE_NAMES if in_skills else SKIP_FILE_NAMES
        kept_dirs = []
        for d in sorted(dirnames):
            dp = dir_p / d
            if dp.is_symlink():
                collected.append(dp)
                continue
            if d in dir_skip:
                continue
            kept_dirs.append(d)
        dirnames[:] = kept_dirs
        for fname in sorted(filenames):
            if fname in file_skip:
                continue
            fpath = dir_p / fname
            if not fpath.is_symlink() and fpath.suffix.lower() in BINARY_SUFFIXES:
                continue
            collected.append(fpath)
    return sorted(set(collected))


def _redact_display_path(
    rel_path: str,
    extra_substrings: list[str],
    denylist_wb_patterns: list[re.Pattern[str]],
    extra_tokens: list[str],
) -> str:
    redacted = rel_path
    for priv_sub in (*extra_substrings, *extra_tokens):
        redacted = re.sub(re.escape(priv_sub), "<redacted>", redacted, flags=re.IGNORECASE)
    for wb_pat in denylist_wb_patterns:
        redacted = wb_pat.sub("<redacted>", redacted)
    for _, secret_pat in SECRET_LEAK_PATTERNS:
        redacted = secret_pat.sub("<redacted>", redacted)
    return redacted


def check_leaks(
    root: Path,
    scope: str,
    denylist_path: Path | None = None,
) -> list[str]:
    violations: list[str] = []
    if root.is_symlink():
        return [".:1:symlink-not-permitted"]

    extra_substrings, denylist_wb_patterns = _load_external_denylist(denylist_path)
    files = collect_scope_files(root, scope)
    extra_tokens = [
        tok.strip()
        for tok in os.environ.get("EXTRA_LEAK_TOKENS", "").split(",")
        if tok.strip()
    ]

    for fpath in files:
        rel_path = fpath.relative_to(root).as_posix()
        display_path = _redact_display_path(
            rel_path, extra_substrings, denylist_wb_patterns, extra_tokens
        )
        if has_symlink_component(root, fpath):
            violations.append(f"{display_path}:1:symlink-not-permitted")
            continue
        if not fpath.is_file():
            continue
        try:
            text = fpath.read_text(encoding="utf-8")
        except UnicodeDecodeError as exc:
            violations.append(f"{display_path}:1:invalid-utf8 ({exc})")
            continue

        for lineno, line in enumerate(text.splitlines(), start=1):
            if EM_DASH_CHAR in line and rel_path not in EM_DASH_ALLOWLIST_PATHS:
                violations.append(f"{display_path}:{lineno}:{EM_DASH_CHAR}")

            for token in CASE_INSENSITIVE_LEAK_TOKENS:
                if token == ATTR_TOKEN:
                    if rel_path in ATTR_WORD_FILE_ALLOWLIST:
                        continue
                    sanitized = TAILWIND_VARIANT_RE.sub("", line)
                    sanitized = HTML_ATTR_RE.sub("", sanitized)
                    match = re.search(re.escape(token), sanitized, flags=re.IGNORECASE)
                    if match:
                        violations.append(f"{display_path}:{lineno}:{match.group(0)}")
                else:
                    match = re.search(re.escape(token), line, flags=re.IGNORECASE)
                    if match:
                        violations.append(f"{display_path}:{lineno}:{match.group(0)}")

            for idx, priv_sub in enumerate(extra_substrings, start=1):
                if re.search(re.escape(priv_sub), line, flags=re.IGNORECASE):
                    violations.append(f"{display_path}:{lineno}:redacted-denylist(substring#{idx})")

            for idx, wb_pat in enumerate(denylist_wb_patterns, start=1):
                if wb_pat.search(line):
                    violations.append(f"{display_path}:{lineno}:redacted-denylist(word-bounded#{idx})")

            for idx, env_tok in enumerate(extra_tokens, start=1):
                if re.search(re.escape(env_tok), line, flags=re.IGNORECASE):
                    violations.append(f"{display_path}:{lineno}:redacted-env-token(extra#{idx})")

            for secret_label, secret_pat in SECRET_LEAK_PATTERNS:
                if secret_pat.search(line):
                    violations.append(f"{display_path}:{lineno}:redacted-secret({secret_label})")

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
        "--denylist",
        type=Path,
        default=None,
        help="Optional path to an external JSON denylist ({substrings, word_bounded}) kept outside public VCS.",
    )
    parser.add_argument(
        "--check-ui-parity",
        action="store_true",
        help="Verify 1:1 parity between skills/catalog.json, src/data/skills.ts, and src/components/SkillGlyph.tsx.",
    )
    parser.add_argument(
        "--require-count",
        type=int,
        default=None,
        help="Optional exact number of skills required in skills/catalog.json.",
    )
    args = parser.parse_args(argv)

    if args.root.is_symlink():
        print(".:1: repository root must not be a symlink")
        return 1

    try:
        extra_substrings, denylist_wb_patterns = _load_external_denylist(args.denylist)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(f"denylist:1: {exc}")
        return 1

    extra_tokens = [
        tok.strip()
        for tok in os.environ.get("EXTRA_LEAK_TOKENS", "").split(",")
        if tok.strip()
    ]

    root = args.root.resolve()
    errors = validate_structure(root, require_count=args.require_count)

    if args.check_ui_parity:
        errors.extend(check_ui_parity(root))

    leak_violations: list[str] = []
    if args.check_leaks:
        leak_violations = check_leaks(root, args.scope, denylist_path=args.denylist)

    all_issues = errors + leak_violations
    if all_issues:
        for issue in all_issues:
            print(
                _redact_display_path(
                    issue, extra_substrings, denylist_wb_patterns, extra_tokens
                )
            )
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
