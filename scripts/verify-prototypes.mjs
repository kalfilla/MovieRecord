#!/usr/bin/env node
/**
 * Zero-dependency prototype integrity & runtime boot verifier for MovieRecord.
 * Checks:
 *  1. JS syntax (`node --check`) on every `.js` file under `prototypes/` (excluding `vendor/`).
 *  2. Local asset integrity: every `<link href>` and `<script src>` in `prototypes/*.html` exists on disk.
 *  3. Loopback HTTP `200 OK` on every HTML page and referenced local asset.
 *  4. Real script-stack Node VM boot test for every `prototypes/*.html` (and key `storage.html` tabs),
 *     catching cross-file `ReferenceError`, `TypeError`, and uncaught async rejections.
 *
 * Usage:
 *   node scripts/verify-prototypes.mjs
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROTO_DIR = path.join(ROOT, 'prototypes');

function collectJsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'vendor') continue;
      out.push(...collectJsFiles(full));
    } else if (entry.name.endsWith('.js')) {
      out.push(full);
    }
  }
  return out.sort();
}

function checkSyntax(jsFiles) {
  for (const f of jsFiles) {
    execFileSync(process.execPath, ['--check', f], { stdio: 'inherit' });
  }
  console.log(`SYNTAX_OK (${jsFiles.length} JS files)`);
}

function collectHtmlAndAssets() {
  const htmls = fs
    .readdirSync(PROTO_DIR)
    .filter((f) => f.endsWith('.html'))
    .sort();
  const assets = new Set(htmls);
  const missing = [];
  for (const h of htmls) {
    const txt = fs.readFileSync(path.join(PROTO_DIR, h), 'utf8');
    const refs = [...txt.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    for (const r of refs) {
      if (
        r.startsWith('http://') ||
        r.startsWith('https://') ||
        r.startsWith('data:') ||
        r.startsWith('#') ||
        r.startsWith('mailto:')
      ) {
        continue;
      }
      const clean = r.split('?')[0].split('#')[0];
      if (!clean || clean.startsWith('brand/')) continue;
      const disk = path.join(PROTO_DIR, clean);
      if (!fs.existsSync(disk)) missing.push(`${h} -> ${clean}`);
      else assets.add(clean);
    }
  }
  if (missing.length) {
    throw new Error(`Missing local assets:\n  ${missing.join('\n  ')}`);
  }
  console.log(`ASSETS_OK (${htmls.length} HTML files, ${assets.size} unique local assets)`);
  return { htmls, assets: [...assets].sort() };
}

function checkHttp200(assets) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0].replace(/^\/+/, '');
      const full = path.join(PROTO_DIR, reqPath);
      if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      res.statusCode = 200;
      res.end('ok');
    });
    server.listen(0, '127.0.0.1', async () => {
      const { port } = server.address();
      try {
        for (const a of assets) {
          const r = await fetch(`http://127.0.0.1:${port}/${a}`);
          if (r.status !== 200) throw new Error(`HTTP ${r.status} for /${a}`);
        }
        console.log(`HTTP_200_OK (${assets.length}/${assets.length})`);
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        server.close();
      }
    });
  });
}

function makeSandbox(htmlFile, search = '') {
  class MockNode {}
  MockNode.ELEMENT_NODE = 1;
  function mkEl(tag) {
    const styleObj = {
      setProperty(k, v) {
        this[k] = v;
      },
      removeProperty(k) {
        delete this[k];
      },
    };
    const el = Object.assign(new MockNode(), {
      tagName: String(tag || 'div').toUpperCase(),
      nodeType: 1,
      className: '',
      textContent: '',
      innerHTML: '',
      id: '',
      value: '',
      type: '',
      name: '',
      href: '',
      src: '',
      checked: false,
      disabled: false,
      hidden: false,
      dataset: {},
      children: [],
      childNodes: [],
      attributes: {},
      listeners: {},
      append(...ns) {
        ns.forEach((n) => this.appendChild(n));
      },
      appendChild(n) {
        if (n && typeof n === 'object') {
          n.parentNode = this;
          this.children.push(n);
          this.childNodes.push(n);
        }
        return n;
      },
      prepend(n) {
        if (n && typeof n === 'object') {
          n.parentNode = this;
          this.children.unshift(n);
          this.childNodes.unshift(n);
        }
      },
      insertBefore(n) {
        if (n && typeof n === 'object') {
          n.parentNode = this;
          this.children.unshift(n);
          this.childNodes.unshift(n);
        }
        return n;
      },
      removeChild(n) {
        this.children = this.children.filter((c) => c !== n);
      },
      remove() {},
      replaceWith() {},
      setAttribute(k, v) {
        this.attributes[k] = String(v);
        if (k === 'id') this.id = String(v);
        if (k === 'class') this.className = String(v);
      },
      getAttribute(k) {
        return k in this.attributes ? this.attributes[k] : null;
      },
      hasAttribute(k) {
        return k in this.attributes;
      },
      removeAttribute(k) {
        delete this.attributes[k];
      },
      addEventListener(e, fn) {
        (this.listeners[e] = this.listeners[e] || []).push(fn);
      },
      removeEventListener() {},
      dispatchEvent() {
        return true;
      },
      querySelector() {
        return mkEl('span');
      },
      querySelectorAll() {
        return [];
      },
      closest() {
        return null;
      },
      contains() {
        return false;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, right: 100, bottom: 30, width: 100, height: 30 };
      },
      classList: {
        add() {},
        remove() {},
        toggle() {},
        contains() {
          return false;
        },
      },
      get firstChild() {
        return this.children[0] || null;
      },
      showModal() {},
      close() {},
      focus() {},
      click() {},
    });
    el.style = new Proxy(styleObj, {
      set(t, k, v) {
        t[k] = v;
        return true;
      },
      get(t, k) {
        return k in t ? t[k] : '';
      },
    });
    return el;
  }
  const html = mkEl('html');
  const head = mkEl('head');
  const body = mkEl('body');
  const main = mkEl('main');
  main.id = 'main-content';
  body.appendChild(main);
  html.append(head, body);

  const storeMap = new Map();
  const domCbs = [];
  const doc = {
    documentElement: html,
    head,
    body,
    readyState: 'loading',
    hidden: false,
    createElement: mkEl,
    createElementNS: (_, t) => mkEl(t),
    createTextNode: (t) => Object.assign(new MockNode(), { nodeType: 3, textContent: String(t) }),
    createDocumentFragment: () => mkEl('fragment'),
    getElementById: (id) => (id === 'main-content' ? main : mkEl('div')),
    querySelector: (s) => (s === '#main-content' ? main : mkEl('div')),
    querySelectorAll: () => [],
    addEventListener: (e, fn) => {
      if (e === 'DOMContentLoaded') domCbs.push(fn);
    },
    removeEventListener() {},
    dispatchEvent() {
      return true;
    },
  };
  const allEls = [];
  const win = {
    document: doc,
    location: {
      search,
      pathname: `/prototypes/${htmlFile}`,
      href: `http://localhost:4200/prototypes/${htmlFile}${search}`,
      hash: '',
      origin: 'http://localhost:4200',
      replace() {},
      assign() {},
    },
    history: { replaceState() {}, pushState() {} },
    localStorage: {
      getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
      setItem: (k, v) => storeMap.set(k, String(v)),
      removeItem: (k) => storeMap.delete(k),
    },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    getComputedStyle: () => new Proxy({}, { get: () => '' }),
    navigator: { clipboard: { writeText: async () => {} }, language: 'es' },
    URLSearchParams,
    URL,
    Blob,
    CustomEvent: class {
      constructor(t, o) {
        this.type = t;
        this.detail = o && o.detail;
      }
    },
    Event: class {
      constructor(t) {
        this.type = t;
      }
    },
    HTMLElement: MockNode,
    Node: MockNode,
    Element: MockNode,
    DOMParser: class {
      parseFromString() {
        return { querySelector: () => null, documentElement: mkEl('svg') };
      }
    },
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    fetch: async (u) => {
      const p = String(u).split('?')[0];
      const disk = path.join(PROTO_DIR, p);
      if (fs.existsSync(disk)) {
        const txt = fs.readFileSync(disk, 'utf8');
        return { ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt) };
      }
      return { ok: false, status: 404, text: async () => '', json: async () => ({}) };
    },
    console,
    scrollTo() {},
    confirm: () => false,
    prompt: () => null,
    alert() {},
  };
  win.window = win;
  win.self = win;
  win.globalThis = win;
  return { win, domCbs };
}

async function bootPage(htmlFile, search = '') {
  const src = fs.readFileSync(path.join(PROTO_DIR, htmlFile), 'utf8');
  const scripts = [...src.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  const { win, domCbs } = makeSandbox(htmlFile, search);
  const ctx = vm.createContext(win);
  for (const s of scripts) {
    const full = path.join(PROTO_DIR, s);
    vm.runInContext(fs.readFileSync(full, 'utf8'), ctx, { filename: s });
  }
  for (const cb of domCbs) {
    await cb();
  }
}

async function main() {
  const jsFiles = collectJsFiles(PROTO_DIR);
  checkSyntax(jsFiles);
  const { htmls, assets } = collectHtmlAndAssets();
  await checkHttp200(assets);

  const targets = [];
  for (const h of htmls) {
    if (h === 'index.html') continue;
    targets.push([h, '']);
  }
  // Extra multi-tab checks for storage.html
  targets.push(['storage.html', '?tab=explorer']);
  targets.push(['storage.html', '?tab=agents']);
  targets.push(['storage.html', '?tab=jobs']);
  targets.push(['storage.html', '?mode=wizard']);

  let failed = 0;
  for (const [h, q] of targets) {
    try {
      await bootPage(h, q);
      console.log(`BOOT_OK   ${(h + q).padEnd(32)}`);
    } catch (err) {
      failed++;
      console.error(
        `BOOT_FAIL ${(h + q).padEnd(32)} -> ${err.stack.split('\n').slice(0, 3).join(' | ')}`,
      );
    }
  }
  if (failed > 0) {
    console.error(`\nFAILED: ${failed} page/tab boot check(s) failed.`);
    process.exit(1);
  }
  console.log(
    `\nVERIFY_PROTOTYPES_PASS (${targets.length}/${targets.length} pages/tabs booted cleanly)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
