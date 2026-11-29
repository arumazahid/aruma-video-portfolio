/* Local preview with the same API: FAKE_STORE=1 node dev-server.mjs  -> http://localhost:8787  (admin password: admin123) */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
process.env.FAKE_STORE = '1'; process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'; process.env.SESSION_SECRET = 'dev-secret';
const require = createRequire(import.meta.url); const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, 'public');
const L = require('./api/_lib.js');
const mime = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', woff: 'font/woff', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
export function start(port = 8787) {
  return new Promise(ok => { const srv = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x'), p = u.pathname;
    if (p.startsWith('/api/')) { const f = path.join(here, 'api', p.slice(5).replace(/\/$/, '') + '.js'); if (!fs.existsSync(f) || p.includes('_lib')) { res.statusCode = 404; return res.end('{}'); } return require(f)(req, res); }
    if (p.startsWith('/dev-media/')) { const m = L._media.get(p.slice(11)); if (!m) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', m.type); return res.end(m.buf); }
    let f = path.join(root, decodeURIComponent(p));
    if (!f.startsWith(root)) { res.statusCode = 403; return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) { if (!p.endsWith('/')) { res.statusCode = 308; res.setHeader('location', p + '/'); return res.end(); } f = path.join(f, 'index.html'); }
    if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('content-type', mime[f.split('.').pop()] || 'application/octet-stream'); res.end(fs.readFileSync(f));
  }); srv.listen(port, () => ok(srv)); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) start().then(() => console.log('http://localhost:8787'));
