const L = require('./_lib');
module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      let v = null; try { v = await L.cmd('GET', 'site:content'); } catch (e) { }
      if (!v) return L.send(res, 404, { empty: true });
      res.statusCode = 200; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'public, s-maxage=3, stale-while-revalidate=20'); return res.end(v);
    }
    if (req.method === 'PUT') {
      if (!L.guard(req, res)) return;
      const text = (await L.body(req, L.MAX_JSON)).toString('utf8'); let o;
      try { o = JSON.parse(text); } catch (e) { return L.send(res, 400, { error: 'Invalid JSON' }); }
      if (!o || typeof o !== 'object' || !Array.isArray(o.projects) || !Array.isArray(o.sections)) return L.send(res, 400, { error: 'Content shape is wrong.' });
      try { await L.cmd('SET', 'site:content', JSON.stringify(o)); } catch (e) { return L.send(res, 501, { error: 'Storage is not connected. Add the Upstash Redis integration in Vercel (see README).' }); }
      return L.send(res, 200, { ok: true });
    }
    res.setHeader('allow', 'GET, PUT'); L.send(res, 405, { error: 'Method not allowed' });
  } catch (e) { L.send(res, e.big ? 413 : 500, { error: e.big ? 'Content is too large.' : 'Server error' }); }
};
