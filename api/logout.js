const L = require('./_lib');
module.exports = (req, res) => L.send(res, 200, { ok: true }, { 'set-cookie': 'adm=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' });
