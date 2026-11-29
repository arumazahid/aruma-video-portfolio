const L = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return L.send(res, 405, { error: 'Method not allowed' });
  try {
    if (!process.env.ADMIN_PASSWORD) return L.send(res, 500, { error: 'ADMIN_PASSWORD is not set in Vercel.' });
    const key = 'rl:' + L.ipOf(req); let tries = 0; try { tries = +(await L.cmd('GET', key)) || 0; } catch (e) { }
    if (tries >= 8) return L.send(res, 429, { error: 'Too many attempts. Try again in 15 minutes.' });
    let b; try { b = JSON.parse((await L.body(req, 4096)).toString('utf8')); } catch (e) { return L.send(res, 400, { error: 'Bad request' }); }
    const ok = L.same(L.sign('pw', String(b.password || '')), L.sign('pw', process.env.ADMIN_PASSWORD));
    if (!ok) { try { await L.cmd('INCR', key); await L.cmd('EXPIRE', key, 900); } catch (e) { } await new Promise(r => setTimeout(r, 400)); return L.send(res, 401, { error: 'Wrong password' }); }
    try { await L.cmd('DEL', key); } catch (e) { }
    const sec = (req.headers['x-forwarded-proto'] || 'http') === 'https' ? '; Secure' : '';
    L.send(res, 200, { ok: true }, { 'set-cookie': `adm=${encodeURIComponent(L.makeToken())}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${sec}` });
  } catch (e) { L.send(res, 500, { error: 'Server error' }); }
};
