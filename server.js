'use strict';
// Small static server for local use. No dependencies.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const root = __dirname;
const port = Number(process.env.PORT) || 8300;
const url = `http://localhost:${port}`;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.enc': 'application/octet-stream' };

const server = http.createServer((req, res) => {
  const fail = code => { res.writeHead(code); res.end(http.STATUS_CODES[code]); };
  let name;
  try { name = decodeURIComponent(req.url.split('?')[0]); } catch { return fail(400); }
  if (name === '/') name = '/index.html';
  const file = path.join(root, name);
  const type = types[path.extname(file)];
  if (!type || !file.startsWith(root + path.sep) || /[\\/]\./.test(name)) return fail(404);
  fs.readFile(file, (err, data) => {
    if (err) return fail(404);
    res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

server.on('error', err => {
  console.error(err.code === 'EADDRINUSE'
    ? `Port ${port} is already in use. Is the site already running at ${url}?`
    : err.message);
  process.exit(1);
});

server.listen(port, 'localhost', () => {
  console.log(`SC-300 practice is running at ${url}\nPress Ctrl+C to stop.`);
  if (process.env.NO_OPEN) return;
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
});
