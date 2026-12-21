#!/usr/bin/env node
/**
 * Zero-dependency loopback static file server with directory browsing for MovieRecord prototypes.
 * Mirrors the NGINX /prototypes/ routes configured on port 4200 (.devcontainer/nginx/nginx-dev.conf).
 *
 * Usage:
 *   node scripts/serve-prototypes.mjs
 *   PORT=4305 node scripts/serve-prototypes.mjs
 */
import http from 'node:http';
import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROTOTYPES_DIR = path.join(ROOT, 'prototypes');
const BRAND_DIR = path.join(ROOT, 'brand');
const HOST = '127.0.0.1';
const rawPort = process.env.PORT ?? '4205';
const PORT = Number(rawPort);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error(`Invalid PORT value: ${rawPort}`);
  process.exit(1);
}
const ALLOWED_HOST = new RegExp(`^(?:127\\.0\\.0\\.1|localhost):${PORT}$`, 'i');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function safeResolve(baseDir, relativeUrlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(relativeUrlPath);
  } catch {
    return null;
  }
  if (decoded.includes('\0') || decoded.includes('\\')) {
    return null;
  }
  if (decoded.split('/').includes('..')) {
    return null;
  }
  const normalized = path.posix.normalize('/' + decoded);
  const candidate = path.resolve(baseDir, '.' + normalized);
  if (candidate !== baseDir && !candidate.startsWith(baseDir + path.sep)) {
    return null;
  }
  return candidate;
}

async function verifyRealContainment(baseDir, candidate) {
  const realBase = await fs.realpath(baseDir);
  const realTarget = await fs.realpath(candidate);
  if (realTarget !== realBase && !realTarget.startsWith(realBase + path.sep)) {
    return null;
  }
  return realTarget;
}

function renderDirectory(urlPath, entries) {
  const safeTitle = escapeHtml(urlPath);
  const parentHref =
    urlPath === '/' ? null : escapeHtml(path.posix.dirname(urlPath.replace(/\/$/, '')) || '/');
  const rows = entries
    .sort((a, b) => Number(b.isDir) - Number(a.isDir) || a.name.localeCompare(b.name))
    .map((entry) => {
      const href = escapeHtml(
        path.posix.join(urlPath, encodeURIComponent(entry.name)) + (entry.isDir ? '/' : ''),
      );
      const label = escapeHtml(entry.name + (entry.isDir ? '/' : ''));
      const size = entry.isDir ? '—' : formatSize(entry.size);
      const mtime = entry.mtime.toISOString().replace('T', ' ').slice(0, 19);
      return `<tr><td><a href="${href}">${label}</a></td><td class="num">${size}</td><td>${mtime}</td></tr>`;
    })
    .join('\n');

  const brandLink =
    urlPath === '/prototypes/'
      ? `<tr><td><a href="/prototypes/brand/">brand/</a></td><td class="num">—</td><td>Mounted read-only</td></tr>`
      : '';
  const parentLink =
    parentHref && urlPath !== '/prototypes/'
      ? `<tr><td><a href="${parentHref.endsWith('/') ? parentHref : parentHref + '/'}">../</a></td><td class="num">—</td><td>Parent directory</td></tr>`
      : '';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Index of ${safeTitle} · MovieRecord Prototypes</title>
    <style>
      :root { color-scheme: dark; font-family: 'Cascadia Code', ui-monospace, monospace; background: #0a0e0f; color: #e8f4f8; }
      body { margin: 0; padding: 2rem; max-width: 960px; margin-inline: auto; }
      h1 { color: #00ff88; font-size: 1.25rem; border-bottom: 1px solid #1e2d2f; padding-bottom: 0.75rem; }
      table { width: 100%; border-collapse: collapse; margin-top: 1rem; font-size: 0.9rem; }
      th, td { text-align: left; padding: 0.55rem 0.75rem; border-bottom: 1px solid #1e2d2f; }
      th { color: #8faeb8; font-weight: 600; }
      td.num { text-align: right; font-variant-numeric: tabular-nums; color: #8faeb8; }
      a { color: #00d4ff; text-decoration: none; }
      a:hover, a:focus-visible { color: #00ff88; text-decoration: underline; }
      .meta { margin-top: 1.5rem; font-size: 0.8rem; color: #8faeb8; }
    </style>
  </head>
  <body>
    <h1>Index of ${safeTitle}</h1>
    <table>
      <thead><tr><th>Name</th><th style="text-align:right">Size</th><th>Modified (UTC)</th></tr></thead>
      <tbody>
        ${parentLink}
        ${brandLink}
        ${rows}
      </tbody>
    </table>
    <p class="meta">MovieRecord local prototypes server (127.0.0.1:${PORT}) · Mirrors .devcontainer/nginx/nginx-dev.conf</p>
  </body>
</html>`;
}

async function handleRequest(req, res) {
  const hostHeader = req.headers.host || '';
  if (!ALLOWED_HOST.test(hostHeader)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const rawRequestTarget = (req.url || '/').split('?')[0].split('#')[0];
  let decodedRaw;
  try {
    decodedRaw = decodeURIComponent(rawRequestTarget);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }
  if (
    decodedRaw.split('/').includes('..') ||
    decodedRaw.includes('\\') ||
    decodedRaw.includes('\0')
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  if (rawRequestTarget === '/' || rawRequestTarget === '/prototypes') {
    res.writeHead(301, { Location: '/prototypes/' });
    res.end();
    return;
  }

  const isBrand =
    rawRequestTarget === '/prototypes/brand' || rawRequestTarget.startsWith('/prototypes/brand/');
  const isPrototype = rawRequestTarget.startsWith('/prototypes/');
  if (!isBrand && !isPrototype) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found — browse /prototypes/');
    return;
  }

  const baseDir = isBrand ? BRAND_DIR : PROTOTYPES_DIR;
  const subPath = isBrand
    ? rawRequestTarget.slice('/prototypes/brand'.length) || '/'
    : rawRequestTarget.slice('/prototypes'.length) || '/';
  const candidate = safeResolve(baseDir, subPath);
  if (!candidate) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let realTarget;
  let stats;
  try {
    realTarget = await verifyRealContainment(baseDir, candidate);
    if (!realTarget) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }
    stats = await fs.stat(realTarget);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  if (stats.isDirectory()) {
    if (!rawRequestTarget.endsWith('/')) {
      res.writeHead(301, { Location: `${rawRequestTarget}/` });
      res.end();
      return;
    }
    const dirents = await fs.readdir(realTarget, { withFileTypes: true });
    const entries = (
      await Promise.all(
        dirents
          .filter((d) => !d.name.startsWith('.'))
          .map(async (dirent) => {
            const itemPath = path.join(realTarget, dirent.name);
            const itemStat = await fs.lstat(itemPath);
            if (itemStat.isSymbolicLink()) return null;
            return {
              name: dirent.name,
              isDir: itemStat.isDirectory(),
              size: itemStat.size,
              mtime: itemStat.mtime,
            };
          }),
      )
    ).filter(Boolean);
    const body = renderDirectory(rawRequestTarget, entries);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(method === 'HEAD' ? undefined : body);
    return;
  }

  const ext = path.extname(realTarget).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stats.size,
    'Cache-Control': 'no-cache',
  });
  if (method === 'HEAD') {
    res.end();
    return;
  }
  const stream = createReadStream(realTarget);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    res.end('Internal Server Error');
  });
  stream.pipe(res);
}

const server = http.createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    console.error('Prototype server error:', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }
    res.end('Internal Server Error');
  });
});

server.listen(PORT, HOST, () => {
  console.log(`MovieRecord prototypes server listening at http://${HOST}:${PORT}/prototypes/`);
  console.log(`UX Design Studio: http://${HOST}:${PORT}/prototypes/panel.html`);
});
