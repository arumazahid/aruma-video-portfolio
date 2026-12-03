const L = require('./_lib');
module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') { res.setHeader('allow', 'POST'); return L.send(res, 405, { error: 'Method not allowed' }); }
    const t = (await L.body(req, 8 * 1024)).toString('utf8'); let o;
    try { o = JSON.parse(t); } catch (e) { return L.send(res, 400, { error: 'Invalid request' }); }
    if (o.hp) return L.send(res, 200, { ok: true });
    const n = String(o.n || '').trim().slice(0, 100), e = String(o.e || '').trim().slice(0, 150), m = String(o.m || '').trim().slice(0, 3000);
    if (!n || !m || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return L.send(res, 400, { error: 'Please enter your name, a valid email and a message.' });
    try { const k = 'rl:' + L.ipOf(req), c = await L.cmd('INCR', k); if (c === 1) await L.cmd('EXPIRE', k, 3600); if (c > 8) return L.send(res, 429, { error: 'Too many messages. Please try again later.' }); } catch (x) { }
    let saved = false, mailed = false;
    try { await L.cmd('LPUSH', 'site:msgs', JSON.stringify({ t: Date.now(), n, e, m })); await L.cmd('LTRIM', 'site:msgs', 0, 199); saved = true; } catch (x) { }
    const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO;
    if (key && to) { try { const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>', to: [to], reply_to: e, subject: 'New portfolio message from ' + n, text: m + '\n\n' + n + ' <' + e + '>' }) }); mailed = r.ok; } catch (x) { } }
    if (!saved && !mailed) return L.send(res, 501, { error: 'Messages are not connected yet.' });
    L.send(res, 200, { ok: true });
  } catch (e) { L.send(res, e.big ? 413 : 500, { error: 'Server error' }); }
};
