import http from 'node:http';

const PORT = 4200;

function targetFor(urlPath) {
  if (urlPath.startsWith('/api/') || urlPath.startsWith('/actuator/')) {
    return { host: '127.0.0.1', port: 8080, path: urlPath };
  }
  if (urlPath.startsWith('/auth/')) {
    return { host: 'keycloak', port: 8080, path: urlPath.slice('/auth'.length) || '/' };
  }
  return { host: '127.0.0.1', port: 4201, path: urlPath };
}

const server = http.createServer((req, res) => {
  const urlPath = req.url || '/';
  const target = targetFor(urlPath);
  const headers = { ...req.headers };
  if (urlPath.startsWith('/auth/')) {
    headers['x-forwarded-host'] = 'localhost:4200';
    headers['x-forwarded-proto'] = 'http';
    headers['x-forwarded-prefix'] = '/auth';
    headers['host'] = 'localhost:4200';
  }
  const proxyReq = http.request(
    { hostname: target.host, port: target.port, path: target.path, method: req.method, headers },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    },
  );
  proxyReq.on('error', (err) => {
    res.writeHead(502, { 'content-type': 'text/plain' });
    res.end(`Proxy error: ${err.message}`);
  });
  req.pipe(proxyReq, { end: true });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`E2E dev-proxy listening on http://127.0.0.1:${PORT}`);
});
