#!/usr/bin/env python3
"""Offline structural checks for MovieRecord's native Codex agent definitions.

Run from anywhere with Python 3.11+, no third-party packages required.
This is not a Codex runtime/schema validator and does not run subagents.
"""
from pathlib import Path
import sys
import tomllib

ROOT = Path(__file__).resolve().parents[1]
AGENTS = {
    "architect", "analyst", "backend", "web", "devops", "reviewer",
}
REQUIRED = {"name", "description", "developer_instructions"}
INHERITED = {"sandbox_mode", "approval_policy", "model_provider", "mcp_servers"}
PATHS = [
    "AGENTS.md", "apps/backend/AGENTS.md", "apps/web/AGENTS.md",
    "apps/android-tv/AGENTS.md", ".codex/docs/agent-workflow.md",
    ".codex/docs/codex-setup.md", ".codex/docs/architecture-governance.md",
    "docs/README.md", "docs/architecture/README.md",
    "docs/adr/template.md", "docs/requirements/template.md",
    "docs/security/review-template.md", "docs/deployment/release-checklist.md",
]
errors = []
warnings = []
def load(path):
    try:
        with path.open("rb") as stream:
            return tomllib.load(stream)
    except (OSError, tomllib.TOMLDecodeError) as exc:
        errors.append(f"{path.relative_to(ROOT)}: {exc}")
        return {}

def main():
    config = load(ROOT / ".codex/config.toml")
    agents = config.get("agents", {})
    if not isinstance(agents, dict):
        errors.append("[agents] must be a table")
        agents = {}
    if agents.get("enabled") is not True:
        errors.append("[agents].enabled must be true for delegation")
    limit = agents.get("max_concurrent_threads_per_session", agents.get("max_threads"))
    if type(limit) is not int or limit < 1:
        errors.append("Configure a positive integer thread budget")
    found = {}
    for path in sorted((ROOT / ".codex/agents").glob("*.toml")):
        data = load(path)
        for key in REQUIRED:
            if not isinstance(data.get(key), str) or not data[key].strip():
                errors.append(f"{path.name}: missing/non-string {key}")
        name = data.get("name")
        if not isinstance(name, str) or not name.strip():
            continue
        if name in found:
            errors.append(f"Duplicate agent name: {name}")
        found[name] = path
        if path.stem != name:
            warnings.append(f"{path.name}: filename differs from name={name}")
        for key in sorted(INHERITED & data.keys()):
            warnings.append(f"{path.name}: {key} cannot override parent permissions/config")
    for name in sorted(AGENTS - found.keys()):
        errors.append(f"Missing required MovieRecord role: {name}")
    for name in sorted(found.keys() - AGENTS):
        errors.append(f"Unexpected MovieRecord role: {name}")
    for path in PATHS:
        if not (ROOT / path).is_file():
            errors.append(f"Missing expected package path: {path}")
    for path in ("docs/decisions.md", "docs/register.md", "docs/engineering.md", "docs/backlog.md", "docs/runtime.md", "docs/tv.md", "docs/providers.md", "docs/paging.md"):
        if not (ROOT / path).is_file():
            warnings.append(f"Existing repository reference not found: {path} (expected on installed project, not overlay)")
    for message in warnings:
        print("WARN:", message)
    for message in errors:
        print("FAIL:", message)
    print(f"Roles found: {len(found)} | Thread budget: {limit} | Errors: {len(errors)} | Warnings: {len(warnings)}")
    if not errors:
        print("PASS: TOML parsing and package structural checks. Native Codex activation not tested.")
    return int(bool(errors))

if __name__ == "__main__":
    sys.exit(main())
