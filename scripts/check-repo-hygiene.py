#!/usr/bin/env python3
"""Automated repository hygiene and security policy gate for MovieRecord."""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

FORBIDDEN_FILES = {
    "tests/mockdata-filesystem.json",
    "deploy/.env.prod",
    ".env.prod",
}

FORBIDDEN_NAME_RE = re.compile(r"kalserver", re.IGNORECASE)
PRIMEUI_LICENSE_RE = re.compile(r"MR_PRIMEUI_LICENSE\s*=\s*(?!\s*$|\$\{|CHANGE_ME)([^\s#\"']+)")
UNSAFE_DOM_RE = re.compile(r"(\bbypassSecurityTrustHtml\s*\(|\.innerHTML\s*=)")


def tracked_files() -> list[str]:
    result = subprocess.run(
        ["git", "ls-files"],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
    )
    return [line.strip() for line in result.stdout.splitlines() if line.strip()]


def main() -> int:
    errors: list[str] = []
    files = tracked_files()

    for rel in files:
        if rel in FORBIDDEN_FILES:
            errors.append(f"Forbidden tracked file: {rel}")
            continue
        if rel == "scripts/check-repo-hygiene.py":
            continue

        path = ROOT / rel
        if not path.is_file():
            continue

        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue

        if FORBIDDEN_NAME_RE.search(content):
            errors.append(f"Forbidden legacy host reference found in: {rel}")

        if rel.endswith((".env", ".env.example", ".env.prod.example", ".yaml", ".yml")):
            for match in PRIMEUI_LICENSE_RE.finditer(content):
                errors.append(
                    f"Potential non-empty MR_PRIMEUI_LICENSE value in {rel}: {match.group(0)[:24]}..."
                )

        if rel.startswith("apps/web/src/manager/") and rel.endswith((".ts", ".html")):
            if not rel.endswith(".spec.ts") and UNSAFE_DOM_RE.search(content):
                errors.append(f"Unsafe DOM/XSS sink detected in: {rel}")

    if errors:
        print("Repository hygiene check FAILED:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"Repository hygiene check PASSED ({len(files)} tracked files scanned).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
