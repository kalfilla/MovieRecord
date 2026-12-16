import { createServer } from 'node:http';
import { randomUUID, randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export function registry(now = Date.now) {
  const devices = new Map();
  const find = (id, user) => [...devices.values()].find((d) => d.id === id && d.user === user);
  return function run({ action, user, token, id, code, name }) {
    const time = now();
    for (const [key, d] of devices) if (!d.user && time >= d.expires) devices.delete(key);
    if (action === 'start') {
      let pin;
      do {
        pin = String(randomInt(100000, 1000000));
      } while ([...devices.values()].some((d) => d.code === pin));
      const key = randomUUID();
      devices.set(key, {
        code: pin,
        id: randomUUID(),
        expires: time + 300000,
        last: time,
        command: 'idle',
        seq: 0,
      });
      return { token: key };
    }
    if (action === 'poll') {
      const d = devices.get(token);
      if (!d) throw Error();
      d.last = time;
      return d.user
        ? { user: d.user, name: d.name, command: d.command, seq: d.seq }
        : { code: d.code, seconds: Math.ceil((d.expires - time) / 1000) };
    }
    if (!['Alex', 'Noa'].includes(user)) throw Error();
    if (action === 'link') {
      const d = [...devices.values()].find((v) => v.code === code && !v.user);
      if (!d || typeof name !== 'string' || !name.trim() || name.length > 32) throw Error();
      Object.assign(d, { user, name: name.trim(), code: null });
    } else if (action !== 'list') {
      const d = find(id, user);
      if (!d) throw Error();
      if (action === 'remove') {
        for (const [k, v] of devices) if (v === d) devices.delete(k);
      } else {
        if (time - d.last > 5000 || !['play', 'pause', 'stop'].includes(action)) throw Error();
        d.command = action;
        d.seq++;
      }
    }
    return [...devices.values()]
      .filter((d) => d.user === user)
      .map((d) => ({ id: d.id, name: d.name, online: time - d.last <= 5000, command: d.command }));
  };
}
const files = {
  '/': ['index.html', 'text/html'],
  '/tv': ['index.html', 'text/html'],
  '/sample.webm': ['sample.webm', 'video/webm'],
  '/panel': ['../panel.html', 'text/html'],
  '/tv-art.png': ['../tv-art.png', 'image/png'],
  '/apps/web/public/brand/movierecord.png': [
    '../../apps/web/public/brand/movierecord.png',
    'image/png',
  ],
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const run = registry();
  createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.headers.host !== '127.0.0.1:4173') throw Error();
      if (
        req.url === '/api' &&
        req.method === 'POST' &&
        req.headers.origin === 'http://127.0.0.1:4173' &&
        req.headers['content-type'] === 'application/json'
      ) {
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 2048) throw Error();
        }
        const result = run(JSON.parse(body));
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
        return;
      }
      const [file, type] = files[req.url];
      res.setHeader('Content-Type', type + '; charset=utf-8');
      res.end(await readFile(new URL(file, import.meta.url)));
    } catch {
      res.writeHead(400);
      res.end('{}');
    }
  }).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173'));
}
