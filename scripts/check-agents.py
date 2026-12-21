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
EXPECTED_AGENTS = {
    "architect",
    "analyst",
    "backend",
    "frontend",
    "devops",
    "reviewer",
}
REQUIRED_FRONTMATTER_KEYS = {"name", "description", "subagent", "mainAgent", "tools"}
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
    for raw_line in match.group(1).splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or ":" not in line:
            continue
        key, value = line.split(":", 1)
        key = key.strip()
        value = value.strip()
        if value in {"true", "false"}:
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

    for rel in REQUIRED_PATHS:
        if not (ROOT / rel).is_file():
            errors.append(f"Missing expected path: {rel}")

    for message in warnings:
        print("WARN:", message)
    for message in errors:
        print("FAIL:", message)
    print(f"Roles found: {len(found)} | Errors: {len(errors)} | Warnings: {len(warnings)}")
    if not errors:
        print("PASS: .agents plugin, role definitions, AGENTS.md and consolidated docs checks.")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
