const L = require('./_lib');
module.exports = async (req, res) => {
  try {
    if (!L.guard(req, res)) return;
    if (req.method === 'GET') { let a = []; try { a = await L.cmd('LRANGE', 'site:msgs', 0, 199) || []; } catch (e) { } return L.send(res, 200, { items: a }); }
    if (req.method === 'POST') { const o = JSON.parse((await L.body(req, 8 * 1024)).toString('utf8') || '{}'); if (o.del) await L.cmd('LREM', 'site:msgs', 1, String(o.del)); return L.send(res, 200, { ok: true }); }
    res.setHeader('allow', 'GET, POST'); L.send(res, 405, { error: 'Method not allowed' });
  } catch (e) { L.send(res, 500, { error: 'Server error' }); }
};
