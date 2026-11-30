/* Gateway: links come from the admin panel (automationUrl). Light particles. */
(function () {
  var AUTOMATION = 'https://aruma-ai-automation.vercel.app/';   /* fallback if the admin panel has no address saved */
  function safe(u) { try { var x = new URL(u); return /^https?:$/.test(x.protocol) && x.host !== location.host ? x.href : ''; } catch (e) { return ''; } }   /* never link the gateway to itself */
  var a = document.getElementById('a-auto'); a.href = AUTOMATION;
  fetch('/api/content?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (c) {
    var u = safe(c && c.automationUrl); if (u) a.href = u;
  });
  var cv = document.getElementById('fx'), x = cv.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var W, H, P = [];
  function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; P = Array.from({ length: Math.min(50, Math.round(W / 28)) }, function () { return { x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + .4, v: Math.random() * .25 + .05, p: Math.random() * 6 }; }); }
  size(); addEventListener('resize', size);
  (function f() { requestAnimationFrame(f); if (document.hidden) return; x.clearRect(0, 0, W, H); P.forEach(function (p) { p.y -= p.v; p.p += .01; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } x.globalAlpha = .2 + .5 * Math.abs(Math.sin(p.p)); x.fillStyle = '#ffd9b0'; x.beginPath(); x.arc(p.x + Math.sin(p.p) * 6, p.y, p.r, 0, 6.283); x.fill(); }); })();
})();
