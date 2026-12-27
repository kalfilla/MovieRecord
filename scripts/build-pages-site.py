#!/usr/bin/env python3
"""Generate a self-contained Starfield-themed static site for GitHub Pages."""

from __future__ import annotations

import argparse
import html
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

DOC_PAGES: list[tuple[str, str, str, str]] = [
    ("product", "Product & Flows", "docs/product.md", "Scope, delivery focus, Manager workflows, collections, and viewer."),
    ("architecture", "Architecture", "docs/architecture.md", "Spring Modulith modules, Angular 22 SPA, Local Agent, and deployment topology."),
    ("deployment", "Deployment & Releases", "docs/deployment.md", "Local Docker install, release bundles, GHCR images, TLS, and DB backup/restore."),
    ("design-system", "Design System", "docs/design-system.md", "Starfield tokens, typography, 9 themes, density scale, and Glitch Logo spec."),
    ("engineering", "Engineering Standards", "docs/engineering.md", "Formatters, Spring Modulith layering, JDBC/Flyway, and code conventions."),
    ("decisions", "Decisions Register", "docs/decisions.md", "Architectural decisions, rationale, and reconciled history."),
    ("backlog", "Acceptance Backlog", "docs/backlog.md", "Completed v1.0 scope and remaining post-v1.0 items."),
    ("devcontainers", "Dev Container Setup", "docs/devcontainers.md", "Local VS Code workspace, PostgreSQL, Keycloak, and CA trust."),
    ("agents", "Agent Harness", "docs/agents.md", "Specialist subagent roles, ownership rules, and workflows."),
    ("storage-ux", "Storage UX", "docs/storage-ux.md", "Discovery, scanning, safe moves, and normalization pipeline UX."),
    ("local-agent", "Local Discovery Agent", "apps/agent/packaging/README.md", "Dual-UI agent packaging, CLI flags, Windows/Linux installers, and security."),
]

SOURCE_TO_SLUG = {src: slug for slug, _, src, _ in DOC_PAGES}


def strip_frontmatter(text: str) -> str:
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end != -1:
            return text[end + 5 :].lstrip("\n")
    return text


def rewrite_href(href: str, source_path: Path, in_docs_subdir: bool) -> str:
    if href.startswith(("http://", "https://", "mailto:", "#")):
        return href
    anchor = ""
    raw_path = href
    if "#" in href:
        raw_path, anchor = href.split("#", 1)
        anchor = "#" + anchor
    if not raw_path.endswith(".md"):
        return href
    resolved = (source_path.parent / raw_path).resolve()
    try:
        rel = resolved.relative_to(ROOT).as_posix()
    except ValueError:
        return href
    if rel in SOURCE_TO_SLUG:
        prefix = "" if in_docs_subdir else "docs/"
        return f"{prefix}{SOURCE_TO_SLUG[rel]}.html{anchor}"
    return href


def render_inline(text: str, source_path: Path, in_docs_subdir: bool) -> str:
    # Escape HTML first, then apply inline markdown rules safely.
    escaped = html.escape(text, quote=False)

    # Inline code spans protected with placeholders
    code_spans: list[str] = []

    def save_code(match: re.Match[str]) -> str:
        idx = len(code_spans)
        code_spans.append(f"<code>{match.group(1)}</code>")
        return f"\x00CODE{idx}\x00"

    escaped = re.sub(r"`([^`]+)`", save_code, escaped)

    # Links [label](url)
    def replace_link(match: re.Match[str]) -> str:
        label = match.group(1)
        raw_url = html.unescape(match.group(2)).strip()
        if raw_url.lower().startswith(("javascript:", "data:", "vbscript:")):
            return label
        target = rewrite_href(raw_url, source_path, in_docs_subdir)
        safe_url = html.escape(target, quote=True)
        extra = ' target="_blank" rel="noopener noreferrer"' if target.startswith(("http://", "https://")) else ""
        return f'<a href="{safe_url}"{extra}>{label}</a>'

    escaped = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", replace_link, escaped)
    escaped = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"\*([^*\n]+)\*", r"<em>\1</em>", escaped)

    for idx, span in enumerate(code_spans):
        escaped = escaped.replace(f"\x00CODE{idx}\x00", span)
    return escaped


def is_table_separator(line: str) -> bool:
    stripped = line.strip()
    if "|" not in stripped:
        return False
    cells = [c.strip() for c in stripped.strip("|").split("|")]
    return all(bool(re.match(r"^:?-{3,}:?$", c)) for c in cells if c != "")


def split_table_row(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def markdown_to_html(md_text: str, source_path: Path, in_docs_subdir: bool = True) -> str:
    lines = strip_frontmatter(md_text).splitlines()
    out: list[str] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # Fenced code blocks (including mermaid)
        if stripped.startswith("```"):
            lang = stripped[3:].strip().lower()
            code_lines: list[str] = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            i += 1  # skip closing fence
            code_body = html.escape("\n".join(code_lines), quote=False)
            if lang == "mermaid":
                out.append(f'<pre class="mermaid">{code_body}</pre>')
            else:
                cls = f' class="language-{html.escape(lang, quote=True)}"' if lang else ""
                out.append(f"<pre><code{cls}>{code_body}</code></pre>")
            continue

        # Headings
        heading_match = re.match(r"^(#{1,6})\s+(.*)$", line)
        if heading_match:
            level = len(heading_match.group(1))
            content = heading_match.group(2).strip()
            slug = re.sub(r"[^a-z0-9]+", "-", content.lower()).strip("-") or f"section-{i}"
            rendered = render_inline(content, source_path, in_docs_subdir)
            out.append(f'<h{level} id="{html.escape(slug, quote=True)}">{rendered}</h{level}>')
            i += 1
            continue

        # Horizontal rule
        if re.match(r"^([-*_])\1{2,}\s*$", stripped):
            out.append("<hr />")
            i += 1
            continue

        # Blockquote / GitHub alert
        if stripped.startswith(">"):
            quote_lines: list[str] = []
            while i < n and lines[i].strip().startswith(">"):
                quote_lines.append(re.sub(r"^\s*>\s?", "", lines[i]))
                i += 1
            first = quote_lines[0].strip() if quote_lines else ""
            alert_match = re.match(r"^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$", first)
            if alert_match:
                kind = alert_match.group(1).lower()
                body_html = markdown_to_html("\n".join(quote_lines[1:]), source_path, in_docs_subdir)
                out.append(f'<div class="callout callout-{kind}"><strong>{kind.upper()}</strong>{body_html}</div>')
            else:
                body_html = markdown_to_html("\n".join(quote_lines), source_path, in_docs_subdir)
                out.append(f"<blockquote>{body_html}</blockquote>")
            continue

        # Tables
        if "|" in stripped and i + 1 < n and is_table_separator(lines[i + 1]):
            headers = split_table_row(line)
            i += 2
            rows: list[list[str]] = []
            while i < n and "|" in lines[i].strip() and lines[i].strip():
                rows.append(split_table_row(lines[i]))
                i += 1
            out.append('<div class="table-wrap"><table><thead><tr>')
            for h_cell in headers:
                out.append(f"<th>{render_inline(h_cell, source_path, in_docs_subdir)}</th>")
            out.append("</tr></thead><tbody>")
            for row in rows:
                out.append("<tr>")
                for col_idx in range(len(headers)):
                    cell = row[col_idx] if col_idx < len(row) else ""
                    out.append(f"<td>{render_inline(cell, source_path, in_docs_subdir)}</td>")
                out.append("</tr>")
            out.append("</tbody></table></div>")
            continue

        # Lists (unordered / ordered / task lists)
        ul_match = re.match(r"^\s*[-*+]\s+(.*)$", line)
        ol_match = re.match(r"^\s*\d+\.\s+(.*)$", line)
        if ul_match or ol_match:
            tag = "ul" if ul_match else "ol"
            pattern = r"^\s*[-*+]\s+(.*)$" if ul_match else r"^\s*\d+\.\s+(.*)$"
            out.append(f"<{tag}>")
            while i < n:
                m = re.match(pattern, lines[i])
                if not m:
                    break
                item = m.group(1)
                task_match = re.match(r"^\[([ xX])\]\s+(.*)$", item)
                if task_match:
                    checked = "checked " if task_match.group(1).lower() == "x" else ""
                    label = render_inline(task_match.group(2), source_path, in_docs_subdir)
                    out.append(f'<li class="task"><input type="checkbox" disabled {checked}/> {label}</li>')
                else:
                    out.append(f"<li>{render_inline(item, source_path, in_docs_subdir)}</li>")
                i += 1
            out.append(f"</{tag}>")
            continue

        # Paragraph
        para_lines: list[str] = []
        while (
            i < n
            and lines[i].strip()
            and not lines[i].strip().startswith(("```", "#", ">"))
            and not re.match(r"^([-*_])\1{2,}\s*$", lines[i].strip())
            and not re.match(r"^\s*[-*+]\s+", lines[i])
            and not re.match(r"^\s*\d+\.\s+", lines[i])
            and not ("|" in lines[i].strip() and i + 1 < n and is_table_separator(lines[i + 1]))
        ):
            para_lines.append(lines[i].strip())
            i += 1
        out.append(f"<p>{render_inline(' '.join(para_lines), source_path, in_docs_subdir)}</p>")

    return "\n".join(out)


STYLES = """
:root {
  --bg: #080d14;
  --surface: #0f1724;
  --surface-raised: #162235;
  --border: #22324a;
  --text: #e6edf7;
  --muted: #93a4bd;
  --accent: #00d4aa;
  --accent-2: #5aa9ff;
  --warn: #f5b942;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; line-height: 1.6; }
a { color: var(--accent-2); text-decoration: none; }
a:hover { text-decoration: underline; }
.topbar { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .8rem 1.5rem; background: rgba(8,13,20,.92); border-bottom: 1px solid var(--border); backdrop-filter: blur(8px); }
.brand { display: inline-flex; align-items: center; gap: .75rem; color: var(--text); font-weight: 700; letter-spacing: .04em; }
.brand img { height: 28px; width: auto; }
.nav-links { display: flex; flex-wrap: wrap; gap: 1rem; font-size: .9rem; }
.hero { max-width: 1120px; margin: 0 auto; padding: 3.5rem 1.5rem 2rem; text-align: center; }
.hero img.logo { max-width: 420px; width: 100%; height: auto; margin-bottom: 1rem; }
.hero p.lead { max-width: 720px; margin: 0 auto 1.75rem; color: var(--muted); font-size: 1.12rem; }
.cta-row { display: flex; flex-wrap: wrap; justify-content: center; gap: .75rem; margin-bottom: 2.25rem; }
.btn { display: inline-flex; align-items: center; gap: .4rem; padding: .65rem 1.15rem; border-radius: 8px; font-weight: 600; font-size: .95rem; border: 1px solid var(--border); background: var(--surface); color: var(--text); }
.btn.primary { background: var(--accent); color: #051311; border-color: var(--accent); }
.btn:hover { text-decoration: none; filter: brightness(1.08); }
.shot { max-width: 980px; margin: 0 auto 2.5rem; border-radius: 12px; overflow: hidden; border: 1px solid var(--border); box-shadow: 0 24px 60px rgba(0,0,0,.45); }
.shot img { display: block; width: 100%; height: auto; }
.section { max-width: 1120px; margin: 0 auto; padding: 1.5rem 1.5rem 2.5rem; }
.section h2 { font-size: 1.45rem; margin: 0 0 1rem; border-bottom: 1px solid var(--border); padding-bottom: .5rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
.card { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 1.15rem; display: flex; flex-direction: column; gap: .4rem; }
.card h3 { margin: 0; font-size: 1.02rem; color: var(--accent); }
.card p { margin: 0; color: var(--muted); font-size: .92rem; }
.layout { display: grid; grid-template-columns: 260px minmax(0, 1fr); max-width: 1320px; margin: 0 auto; min-height: calc(100vh - 58px); }
.sidebar { border-right: 1px solid var(--border); padding: 1.25rem 1rem; background: var(--surface); }
.sidebar h4 { margin: 0 0 .6rem; font-size: .78rem; text-transform: uppercase; letter-spacing: .08em; color: var(--muted); }
.sidebar a { display: block; padding: .38rem .6rem; border-radius: 6px; color: var(--text); font-size: .9rem; margin-bottom: .15rem; }
.sidebar a.active, .sidebar a:hover { background: var(--surface-raised); color: var(--accent); text-decoration: none; }
.content { padding: 2rem 2.25rem; min-width: 0; }
.content h1, .content h2, .content h3 { margin-top: 1.6em; line-height: 1.3; }
.content h1:first-child { margin-top: 0; }
.content pre { background: #0a1019; border: 1px solid var(--border); border-radius: 8px; padding: 1rem; overflow-x: auto; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: .86rem; }
.content code { background: #132033; padding: .12rem .35rem; border-radius: 4px; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: .88em; }
.content pre code { background: transparent; padding: 0; }
.table-wrap { overflow-x: auto; margin: 1rem 0; }
table { width: 100%; border-collapse: collapse; font-size: .9rem; }
th, td { border: 1px solid var(--border); padding: .5rem .65rem; text-align: left; vertical-align: top; }
th { background: var(--surface-raised); }
blockquote { margin: 1rem 0; padding: .6rem 1rem; border-left: 3px solid var(--accent-2); background: var(--surface); border-radius: 0 8px 8px 0; }
.callout { margin: 1rem 0; padding: .75rem 1rem; border-left: 3px solid var(--accent); background: var(--surface); border-radius: 0 8px 8px 0; }
.callout-warning, .callout-caution { border-left-color: var(--warn); }
li.task { list-style: none; margin-left: -1.1rem; }
footer { border-top: 1px solid var(--border); text-align: center; padding: 1.5rem; color: var(--muted); font-size: .85rem; }
@media (max-width: 860px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { border-right: none; border-bottom: 1px solid var(--border); }
  .content { padding: 1.25rem; }
}
"""


def build_topbar(repo: str, root_prefix: str) -> str:
    repo_url = f"https://github.com/{repo}"
    return f"""
<header class="topbar">
  <a class="brand" href="{root_prefix}index.html">
    <img src="{root_prefix}assets/movierecord.svg" alt="MovieRecord" />
  </a>
  <nav class="nav-links">
    <a href="{root_prefix}index.html">Home</a>
    <a href="{root_prefix}docs/deployment.html">Deployment</a>
    <a href="{root_prefix}docs/architecture.html">Architecture</a>
    <a href="{repo_url}/wiki" target="_blank" rel="noopener noreferrer">Wiki</a>
    <a href="{repo_url}/releases" target="_blank" rel="noopener noreferrer">Releases</a>
    <a href="{repo_url}" target="_blank" rel="noopener noreferrer">GitHub</a>
  </nav>
</header>
"""


def build_index(repo: str) -> str:
    repo_url = f"https://github.com/{repo}"
    repo_lower = repo.lower()
    cards_html = "\n".join(
        f'<a class="card" href="docs/{slug}.html"><h3>{html.escape(title)}</h3><p>{html.escape(desc)}</p></a>'
        for slug, title, _, desc in DOC_PAGES
    )
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>MovieRecord — Self-Hosted Media Discovery & Catalog Manager</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg" />
  <style>{STYLES}</style>
</head>
<body>
  {build_topbar(repo, "")}
  <main>
    <section class="hero">
      <img class="logo" src="assets/movierecord.svg" alt="MovieRecord" />
      <p class="lead">
        Discover, catalog, normalize, and browse your personal media libraries with a modular
        <strong>Spring Modulith</strong> backend, <strong>Angular 22 + PrimeNG v22</strong> Manager SPA,
        <strong>Keycloak OIDC</strong> security, and an outbound-only <strong>Local Discovery Agent</strong>.
      </p>
      <div class="cta-row">
        <a class="btn primary" href="docs/deployment.html">Get Started (Docker)</a>
        <a class="btn" href="{repo_url}/releases" target="_blank" rel="noopener noreferrer">Download Releases</a>
        <a class="btn" href="{repo_url}/wiki" target="_blank" rel="noopener noreferrer">Read the Wiki</a>
        <a class="btn" href="{repo_url}" target="_blank" rel="noopener noreferrer">View Source</a>
      </div>
      <div class="shot">
        <img src="assets/manager-prototype.webp" alt="MovieRecord Manager UI preview" />
      </div>
    </section>

    <section class="section">
      <h2>Quick Install (100% Free &amp; Self-Hosted)</h2>
      <div class="grid">
        <div class="card">
          <h3>Linux / macOS / WSL2</h3>
          <pre><code>bash scripts/install-local.sh up</code></pre>
          <p>Generates random secrets in <code>deploy/.env.prod</code> (<code>chmod 600</code>) and starts PostgreSQL 17, Keycloak 26, Backend, and NGINX.</p>
        </div>
        <div class="card">
          <h3>Windows PowerShell</h3>
          <pre><code>.\\scripts\\install-local.ps1 -Action up -Port 4200</code></pre>
          <p>Same all-in-one Docker Compose stack on Windows with zero cloud costs and zero Docker socket exposure.</p>
        </div>
        <div class="card">
          <h3>Container Images (GHCR)</h3>
          <pre><code>docker pull ghcr.io/{html.escape(repo_lower)}/backend:latest
docker pull ghcr.io/{html.escape(repo_lower)}/web:latest</code></pre>
          <p>Published automatically on every version tag (<code>v*</code>) via GitHub Actions.</p>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>Key Capabilities</h2>
      <div class="grid">
        <div class="card"><h3>Manager SPA + Online Viewer</h3><p>Angular 22.3, PrimeNG v22, Tailwind CSS v4, 9 Starfield themes + system, trilingual UI (en/es/ca), and HTTP Range media streaming.</p></div>
        <div class="card"><h3>Local Discovery Agent</h3><p>Java 25 dual-UI client (Javalin loopback SPA on <code>127.0.0.1:4820</code> + Swing/FlatLaf), outbound-only pairing, POSIX <code>0600</code> config, and <code>realpath</code> symlink protection.</p></div>
        <div class="card"><h3>Spring Modulith Backend</h3><p>Java 25, Spring Boot 4.2.1, Spring Modulith 2.2.0, PostgreSQL 17 JDBC + Flyway V1–V11, RFC 9457 ProblemDetail, and circuit breakers.</p></div>
        <div class="card"><h3>Zero-Trust Security</h3><p>Keycloak 26.4.7 OIDC + PKCE, RS256 stateless JWT, fail-closed 401/403 AuthZ, PIN brute-force lockout, and automated repo hygiene CI.</p></div>
      </div>
    </section>

    <section class="section">
      <h2>Documentation</h2>
      <div class="grid">
        {cards_html}
      </div>
    </section>
  </main>
  <footer>
    MovieRecord · Self-hosted media manager · Built with GitHub Pages &amp; GitHub Actions ·
    <a href="{repo_url}" target="_blank" rel="noopener noreferrer">{html.escape(repo)}</a>
  </footer>
</body>
</html>
"""


def build_doc_page(repo: str, active_slug: str, title: str, body_html: str) -> str:
    sidebar_links = "\n".join(
        f'<a href="{slug}.html" class="{"active" if slug == active_slug else ""}">{html.escape(label)}</a>'
        for slug, label, _, _ in DOC_PAGES
    )
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{html.escape(title)} — MovieRecord Docs</title>
  <link rel="icon" type="image/svg+xml" href="../assets/favicon.svg" />
  <style>{STYLES}</style>
</head>
<body>
  {build_topbar(repo, "../")}
  <div class="layout">
    <aside class="sidebar">
      <h4>Documentation</h4>
      {sidebar_links}
    </aside>
    <article class="content">
      {body_html}
    </article>
  </div>
  <footer>
    MovieRecord Documentation · <a href="../index.html">Back to overview</a> ·
    <a href="https://github.com/{html.escape(repo)}" target="_blank" rel="noopener noreferrer">GitHub</a>
  </footer>
</body>
</html>
"""


def main() -> int:
    parser = argparse.ArgumentParser(description="Build MovieRecord GitHub Pages site")
    parser.add_argument("--out-dir", default="dist/pages", help="Output directory")
    parser.add_argument("--repo", default="kalfilla/MovieRecord", help="GitHub owner/repo")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    if out_dir.exists():
        shutil.rmtree(out_dir)
    (out_dir / "assets").mkdir(parents=True, exist_ok=True)
    (out_dir / "docs").mkdir(parents=True, exist_ok=True)

    (out_dir / ".nojekyll").write_text("", encoding="utf-8")

    for src_rel in ("brand/movierecord.svg", "brand/favicon.svg", "docs/assets/manager-prototype.webp"):
        src = ROOT / src_rel
        if src.is_file():
            shutil.copy2(src, out_dir / "assets" / src.name)

    (out_dir / "index.html").write_text(build_index(args.repo), encoding="utf-8")

    for slug, title, src_rel, _ in DOC_PAGES:
        src = ROOT / src_rel
        if not src.is_file():
            raise FileNotFoundError(f"Missing documentation source: {src}")
        md = src.read_text(encoding="utf-8")
        body_html = markdown_to_html(md, src, in_docs_subdir=True)
        (out_dir / "docs" / f"{slug}.html").write_text(
            build_doc_page(args.repo, slug, title, body_html),
            encoding="utf-8",
        )

    print(f"Built GitHub Pages site in {out_dir} ({len(DOC_PAGES)} doc pages).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
