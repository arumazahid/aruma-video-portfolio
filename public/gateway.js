/* Gateway: closed book opens by itself (or on tap) to show two clickable pages.
   The automation link comes from the admin panel (automationUrl). */
(function () {
  var AUTOMATION = 'https://aruma-ai-automation.vercel.app/';   /* fallback if the admin panel has no address saved */
  function safe(u) { try { var x = new URL(u); return /^https?:$/.test(x.protocol) && x.host !== location.host ? x.href : ''; } catch (e) { return ''; } }   /* never link the gateway to itself */
  var a = document.getElementById('a-auto'); a.href = AUTOMATION;
  fetch('/api/content?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (c) {
    var u = safe(c && c.automationUrl); if (u) a.href = u;
  });

  var stage = document.getElementById('stage'), closed = document.getElementById('closed'), open = document.getElementById('open');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, timer;
  function show(state) {
    stage.dataset.state = state;
    var on = state !== 'closed';
    open.setAttribute('aria-hidden', on ? 'false' : 'true');
    [].forEach.call(open.querySelectorAll('a'), function (l) { l.tabIndex = on ? 0 : -1; });
    closed.tabIndex = on ? -1 : 0;
    document.body.classList.toggle('is-open', on);
    var h = document.getElementById('hint'); if (h) h.textContent = on ? 'Choose a portfolio' : 'Tap the book to open it';
  }
  function openBook() {
    if (stage.dataset.state !== 'closed') return;
    clearTimeout(timer);
    show('opening');
    setTimeout(function () { show('open'); var f = open.querySelector('a'); if (f && document.activeElement === closed) f.focus({ preventScroll: true }); }, reduce ? 0 : 2000);
  }
  closed.addEventListener('click', openBook);
  if (reduce) show('open'); else timer = setTimeout(openBook, 2200);   /* opens on its own after a short moment */

  var cv = document.getElementById('fx'), x = cv.getContext('2d');
  if (reduce) return;
  var W, H, P = [];
  function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; P = Array.from({ length: Math.min(50, Math.round(W / 28)) }, function () { return { x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.5 + .4, v: Math.random() * .25 + .05, p: Math.random() * 6 }; }); }
  size(); addEventListener('resize', size);
  (function f() { requestAnimationFrame(f); if (document.hidden) return; x.clearRect(0, 0, W, H); P.forEach(function (p) { p.y -= p.v; p.p += .01; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } x.globalAlpha = .2 + .5 * Math.abs(Math.sin(p.p)); x.fillStyle = '#ffb3d9'; x.beginPath(); x.arc(p.x + Math.sin(p.p) * 6, p.y, p.r, 0, 6.283); x.fill(); }); })();
})();
