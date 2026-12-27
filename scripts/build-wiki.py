#!/usr/bin/env python3
"""Generate GitHub Wiki Markdown pages from repository documentation."""

from __future__ import annotations

import argparse
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

WIKI_PAGES: list[tuple[str, str, str, str]] = [
    ("Product", "Product & Flows", "docs/product.md", "Product"),
    ("Architecture", "Architecture", "docs/architecture.md", "Product"),
    ("Storage-UX", "Storage UX", "docs/storage-ux.md", "Product"),
    ("Design-System", "Design System", "docs/design-system.md", "Product"),
    ("Deployment-and-Releases", "Deployment & Releases", "docs/deployment.md", "Operations"),
    ("Local-Discovery-Agent", "Local Discovery Agent", "apps/agent/packaging/README.md", "Operations"),
    ("DevContainer-Setup", "Dev Container Setup", "docs/devcontainers.md", "Operations"),
    ("Engineering-Standards", "Engineering Standards", "docs/engineering.md", "Governance"),
    ("Decisions-Register", "Decisions Register", "docs/decisions.md", "Governance"),
    ("Acceptance-Backlog", "Acceptance Backlog", "docs/backlog.md", "Governance"),
    ("Agent-Harness", "Agent Harness", "docs/agents.md", "Governance"),
]

SOURCE_TO_WIKI = {src: page for page, _, src, _ in WIKI_PAGES}


def strip_frontmatter(text: str) -> str:
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end != -1:
            return text[end + 5 :].lstrip("\n")
    return text


def rewrite_links(text: str, source_path: Path, repo: str) -> str:
    def replace(match: re.Match[str]) -> str:
        label = match.group(1)
        href = match.group(2).strip()
        if href.startswith(("http://", "https://", "mailto:", "#")):
            return match.group(0)
        anchor = ""
        raw_path = href
        if "#" in href:
            raw_path, anchor = href.split("#", 1)
            anchor = "#" + anchor
        if not raw_path:
            return match.group(0)
        resolved = (source_path.parent / raw_path).resolve()
        try:
            rel = resolved.relative_to(ROOT).as_posix()
        except ValueError:
            return match.group(0)
        if rel in SOURCE_TO_WIKI:
            return f"[{label}]({SOURCE_TO_WIKI[rel]}{anchor})"
        return f"[{label}](https://github.com/{repo}/blob/main/{rel}{anchor})"

    return re.sub(r"\[([^\]]+)\]\(([^)]+)\)", replace, text)


def build_home(repo: str) -> str:
    owner, name = repo.split("/", 1) if "/" in repo else (repo, repo)
    pages_url = f"https://{owner.lower()}.github.io/{name}/"
    repo_url = f"https://github.com/{repo}"
    rows = "\n".join(
        f"| [{title}]({page}) | `{group}` |" for page, title, _, group in WIKI_PAGES
    )
    return f"""# MovieRecord Wiki

Welcome to the **MovieRecord** wiki — the self-hosted media discovery, cataloging, normalization, and viewing platform.

- **Repository:** [{repo}]({repo_url})
- **Documentation Site (GitHub Pages):** [{pages_url}]({pages_url})
- **Releases & Downloads:** [Latest Releases]({repo_url}/releases)

## System Architecture

```mermaid
flowchart LR
  User["Browser (Manager + Viewer)"] -->|HTTPS / OIDC PKCE| Nginx["NGINX Proxy"]
  Nginx --> SPA["Angular 22 + PrimeNG v22\\nTailwind CSS v4"]
  Nginx --> API["Spring Boot 4.2.1\\nSpring Modulith 2.2.0"]
  Nginx --> KC["Keycloak 26.4.7 (RS256)"]
  API --> PG["PostgreSQL 17\\nFlyway V1–V11"]
  Agent["Local Discovery Agent\\nJava 25 + Javalin (4820)"] -->|Outbound HTTPS| API
```

## Quick Start

```bash
# Linux / macOS / WSL2
bash scripts/install-local.sh up

# Windows PowerShell
.\\scripts\\install-local.ps1 -Action up -Port 4200
```

## Wiki Index

| Page | Area |
| --- | --- |
{rows}
"""


def build_sidebar() -> str:
    groups: dict[str, list[tuple[str, str]]] = {}
    for page, title, _, group in WIKI_PAGES:
        groups.setdefault(group, []).append((page, title))

    lines = ["### [Home](Home)", ""]
    for group_name, entries in groups.items():
        lines.append(f"### {group_name}")
        for page, title in entries:
            lines.append(f"- [{title}]({page})")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def build_footer(repo: str) -> str:
    owner, name = repo.split("/", 1) if "/" in repo else (repo, repo)
    pages_url = f"https://{owner.lower()}.github.io/{name}/"
    repo_url = f"https://github.com/{repo}"
    return (
        f"MovieRecord Wiki (auto-synced from `docs/` via GitHub Actions) · "
        f"[Repository]({repo_url}) · "
        f"[Pages]({pages_url}) · "
        f"[Releases]({repo_url}/releases)\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Build MovieRecord GitHub Wiki Markdown")
    parser.add_argument("--out-dir", default="dist/wiki", help="Output directory")
    parser.add_argument("--repo", default="kalfilla/MovieRecord", help="GitHub owner/repo")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    (out_dir / "Home.md").write_text(build_home(args.repo), encoding="utf-8")
    (out_dir / "_Sidebar.md").write_text(build_sidebar(), encoding="utf-8")
    (out_dir / "_Footer.md").write_text(build_footer(args.repo), encoding="utf-8")

    for page, _, src_rel, _ in WIKI_PAGES:
        src = ROOT / src_rel
        if not src.is_file():
            raise FileNotFoundError(f"Missing wiki source: {src}")
        content = strip_frontmatter(src.read_text(encoding="utf-8"))
        content = rewrite_links(content, src, args.repo)
        (out_dir / f"{page}.md").write_text(content, encoding="utf-8")

    print(f"Built GitHub Wiki in {out_dir} ({len(WIKI_PAGES)} content pages + Home/_Sidebar/_Footer).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
