/* Shared helpers for the Vercel functions. Content lives in Upstash Redis (instant updates),
   uploaded images live in Vercel Blob. Login is a password from the ADMIN_PASSWORD environment variable. */
const crypto = require('crypto');
const FAKE = process.env.FAKE_STORE === '1';          // local testing only
const mem = new Map(), media = new Map();
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const MAX_JSON = 600 * 1024, MAX_UPLOAD = 4 * 1024 * 1024 + 300 * 1024;   // Vercel functions accept ~4.5 MB bodies
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };

async function cmd(...a) {
  if (FAKE) { const [c, k, v] = a; if (c === 'GET') return mem.get(k) ?? null; if (c === 'SET') { mem.set(k, v); return 'OK'; } if (c === 'INCR') { const n = (+mem.get(k) || 0) + 1; mem.set(k, String(n)); return n; } if (c === 'DEL') { mem.delete(k); return 1; } return null; }
  if (!RURL || !RTOK) throw new Error('NO_STORE');
  const r = await fetch(RURL, { method: 'POST', headers: { authorization: 'Bearer ' + RTOK, 'content-type': 'application/json' }, body: JSON.stringify(a) });
  const j = await r.json(); if (j.error) throw new Error(j.error); return j.result;
}
async function putMedia(key, buf, type) {
  if (FAKE) { media.set(key, { buf, type }); return '/dev-media/' + key; }
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error('NO_BLOB');
  const { put } = require('@vercel/blob');
  const r = await put('media/' + key, buf, { access: 'public', contentType: type, addRandomSuffix: false });
  return r.url;
}

function send(res, status, obj, headers = {}) {
  res.statusCode = status; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.setHeader('x-content-type-options', 'nosniff');
  for (const k in headers) res.setHeader(k, headers[k]); res.end(JSON.stringify(obj));
}
async function body(req, limit) {
  const chunks = []; let n = 0;
  for await (const c of req) { n += c.length; if (n <= limit) chunks.push(c); }   // keep draining so the connection stays healthy
  if (n > limit) { const e = new Error('TOO_BIG'); e.big = true; throw e; }
  return Buffer.concat(chunks);
}
const secret = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
const sign = (k, m) => crypto.createHmac('sha256', k).update(m).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const makeToken = () => { const exp = String(Date.now() + 12 * 3600e3); return exp + '.' + sign(secret(), exp); };
function authed(req) {
  const m = /(?:^|;\s*)adm=([^;]+)/.exec(req.headers.cookie || ''); if (!m || !secret()) return false;
  const [exp, sig] = decodeURIComponent(m[1]).split('.'); if (!exp || !sig || +exp < Date.now()) return false;
  return same(sig, sign(secret(), exp));
}
const guard = (req, res) => { if (req.headers['x-requested-with'] !== 'admin' || !authed(req)) { req.resume(); send(res, 401, { error: 'Not allowed' }); return false; } return true; };
const ipOf = req => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
module.exports = { cmd, putMedia, send, body, authed, guard, makeToken, sign, same, ipOf, MAX_JSON, MAX_UPLOAD, TYPES, _media: media, _mem: mem };
