const L = require('./_lib');
const crypto = require('crypto');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  if (!L.guard(req, res)) return;
  try {
    const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase(), ext = L.TYPES[type];
    if (!ext) { req.resume(); return L.send(res, 415, { error: 'Only jpg, png, webp, gif or avif pictures can be uploaded. For videos, paste a link.' }); }
    const buf = await L.body(req, L.MAX_UPLOAD);
    const key = Date.now().toString(36) + '-' + crypto.randomBytes(4).toString('hex') + '.' + ext;
    try { return L.send(res, 200, { url: await L.putMedia(key, buf, type) }); }
    catch (e) { if (e.message === 'NO_BLOB') return L.send(res, 501, { error: 'Uploads are not set up. Add a Blob store in Vercel (see README), or paste a link instead.' }); throw e; }
  } catch (e) { L.send(res, e.big ? 413 : 500, { error: e.big ? 'Picture is too large (max about 4 MB).' : 'Server error' }); }
};
