#!/usr/bin/env python3
"""Offline structural checks for MovieRecord's generic agent harness and docs.

Run from anywhere with Python 3.11+, no third-party packages required.
"""
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PLUGIN_DIR = ROOT / ".agents/plugins/movierecord"
AGENTS_DIR = PLUGIN_DIR / "agents"
SKILLS_DIR = ROOT / ".agents/skills"
EXPECTED_AGENTS = {
    "architect",
    "analyst",
    "backend",
    "frontend",
    "devops",
    "reviewer",
}
EXPECTED_SKILLS = {
    "movierecord-design-system",
    "movierecord-spring-modulith",
    "movierecord-angular-manager",
    "movierecord-media-safety",
    "movierecord-quality-gate",
    "movierecord-devcontainer-ops",
    "movierecord-prototype-studio",
    "systematic-debugging",
    "tdd-and-testing",
    "security-code-review",
    "postgresql-jdbc-flyway",
    "keycloak-oidc-security",
    "openapi-contract-sync",
}
REQUIRED_FRONTMATTER_KEYS = {"name", "description", "subagent", "mainAgent", "tools"}
REQUIRED_SKILL_FRONTMATTER_KEYS = {"name", "description"}
SKILL_NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
READ_ONLY_TOOLS = {"read_file", "search_web"}
REQUIRED_PATHS = [
    "AGENTS.md",
    "apps/backend/AGENTS.md",
    "apps/web/AGENTS.md",
    "apps/android-tv/AGENTS.md",
    ".devcontainer/AGENTS.md",
    "docs/README.md",
    "docs/product.md",
    "docs/architecture.md",
    "docs/engineering.md",
    "docs/decisions.md",
    "docs/backlog.md",
    "docs/devcontainers.md",
    "docs/agents.md",
    "docs/design-system.md",
]

errors: list[str] = []
warnings: list[str] = []


def parse_frontmatter(path: Path) -> dict[str, object]:
    text = path.read_text(encoding="utf-8")
    match = re.match(r"^---\n(.*?)\n---\n", text, re.DOTALL)
    if not match:
        errors.append(f"{path.relative_to(ROOT)}: missing YAML frontmatter")
        return {}
    data: dict[str, object] = {}
    lines = match.group(1).splitlines()
    idx = 0
    while idx < len(lines):
        raw_line = lines[idx]
        idx += 1
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#") or ":" not in raw_line:
            continue
        key, value = raw_line.split(":", 1)
        key = key.strip()
        value = value.strip()
        if value in {">", ">-", "|", "|-"}:
            block_lines: list[str] = []
            while idx < len(lines):
                next_line = lines[idx]
                if not next_line.strip():
                    block_lines.append("")
                    idx += 1
                    continue
                if next_line.startswith((" ", "\t")):
                    block_lines.append(next_line.strip())
                    idx += 1
                    continue
                break
            joiner = " " if value.startswith(">") else "\n"
            data[key] = joiner.join(part for part in block_lines if part).strip()
        elif value in {"true", "false"}:
            data[key] = value == "true"
        elif value.startswith("[") and value.endswith("]"):
            items = [item.strip().strip("'\"") for item in value[1:-1].split(",") if item.strip()]
            data[key] = items
        else:
            data[key] = value.strip("'\"")
    return data


def main() -> int:
    manifest_path = PLUGIN_DIR / "plugin.json"
    if not manifest_path.is_file():
        errors.append("Missing .agents/plugins/movierecord/plugin.json")
    else:
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            if not isinstance(manifest.get("name"), str) or not manifest["name"].strip():
                errors.append("plugin.json: missing non-empty 'name'")
        except (OSError, json.JSONDecodeError) as exc:
            errors.append(f"plugin.json: {exc}")

    if (ROOT / ".codex").exists():
        errors.append("Legacy .codex directory still exists")

    found: dict[str, Path] = {}
    if not AGENTS_DIR.is_dir():
        errors.append("Missing .agents/plugins/movierecord/agents directory")
    else:
        for path in sorted(AGENTS_DIR.glob("*.md")):
            data = parse_frontmatter(path)
            missing = REQUIRED_FRONTMATTER_KEYS - data.keys()
            if missing:
                errors.append(f"{path.name}: missing frontmatter keys {sorted(missing)}")
                continue
            name = data.get("name")
            if not isinstance(name, str) or not name.strip():
                errors.append(f"{path.name}: invalid name")
                continue
            if path.stem != name:
                errors.append(f"{path.name}: filename differs from name={name}")
            if data.get("subagent") is not True:
                errors.append(f"{path.name}: subagent must be true")
            if data.get("mainAgent") is not False:
                errors.append(f"{path.name}: mainAgent must be false")
            tools = data.get("tools")
            if not isinstance(tools, list) or not tools:
                errors.append(f"{path.name}: tools must be a non-empty list")
            elif name == "reviewer" and not set(tools).issubset(READ_ONLY_TOOLS):
                errors.append(f"{path.name}: reviewer must remain read-only, got {tools}")
            if name in found:
                errors.append(f"Duplicate agent name: {name}")
            found[name] = path

    for name in sorted(EXPECTED_AGENTS - found.keys()):
        errors.append(f"Missing required MovieRecord role: {name}")
    for name in sorted(found.keys() - EXPECTED_AGENTS):
        errors.append(f"Unexpected MovieRecord role: {name}")

    found_skills: dict[str, Path] = {}
    if not SKILLS_DIR.is_dir():
        errors.append("Missing .agents/skills directory")
    else:
        for skill_dir in sorted(p for p in SKILLS_DIR.iterdir() if p.is_dir()):
            skill_file = skill_dir / "SKILL.md"
            if not skill_file.is_file():
                errors.append(f"{skill_dir.relative_to(ROOT)}: missing SKILL.md")
                continue
            data = parse_frontmatter(skill_file)
            missing = REQUIRED_SKILL_FRONTMATTER_KEYS - data.keys()
            if missing:
                errors.append(
                    f"{skill_file.relative_to(ROOT)}: missing frontmatter keys {sorted(missing)}"
                )
                continue
            name = data.get("name")
            description = data.get("description")
            if not isinstance(name, str) or not SKILL_NAME_RE.match(name):
                errors.append(
                    f"{skill_file.relative_to(ROOT)}: invalid lowercase-hyphenated name={name!r}"
                )
                continue
            if skill_dir.name != name:
                errors.append(
                    f"{skill_file.relative_to(ROOT)}: directory '{skill_dir.name}' differs from name='{name}'"
                )
            if not isinstance(description, str) or len(description.strip()) < 20:
                errors.append(
                    f"{skill_file.relative_to(ROOT)}: description must be a non-empty string (>= 20 chars)"
                )
            if name in found_skills:
                errors.append(f"Duplicate skill name: {name}")
            found_skills[name] = skill_file

    for name in sorted(EXPECTED_SKILLS - found_skills.keys()):
        errors.append(f"Missing required MovieRecord skill: {name}")

    for rel in REQUIRED_PATHS:
        if not (ROOT / rel).is_file():
            errors.append(f"Missing expected path: {rel}")

    for message in warnings:
        print("WARN:", message)
    for message in errors:
        print("FAIL:", message)
    print(
        f"Roles found: {len(found)} | Skills found: {len(found_skills)}"
        f" | Errors: {len(errors)} | Warnings: {len(warnings)}"
    )
    if not errors:
        print("PASS: .agents plugin, role definitions, skills, AGENTS.md and consolidated docs checks.")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
