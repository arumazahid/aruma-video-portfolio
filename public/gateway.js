/* Gateway: links come from the admin panel (automationUrl). Light particles. */
(function () {
  fetch('/api/content', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(c => {
    var u = c && c.automationUrl, a = document.getElementById('a-auto');
    a.href = /^https?:\/\//i.test(u || '') ? u : 'https://arumazahid.vercel.app/';
  });
  var cv = document.getElementById('fx'), x = cv.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var W, H, P = [];
  function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; P = Array.from({ length: Math.min(50, Math.round(W / 28)) }, function () { return { x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + .4, v: Math.random() * .25 + .05, p: Math.random() * 6 }; }); }
  size(); addEventListener('resize', size);
  (function f() { requestAnimationFrame(f); if (document.hidden) return; x.clearRect(0, 0, W, H); P.forEach(function (p) { p.y -= p.v; p.p += .01; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } x.globalAlpha = .2 + .5 * Math.abs(Math.sin(p.p)); x.fillStyle = '#ffd9b0'; x.beginPath(); x.arc(p.x + Math.sin(p.p) * 6, p.y, p.r, 0, 6.283); x.fill(); }); })();
})();
