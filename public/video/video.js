/* AI Video Creator portfolio. Everything on the page comes from /api/content (edited in /admin/). */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const safeUrl = u => { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|tel:|#|\/|\.{1,2}\/)/i.test(u) || /^[\w][\w\-./ %]*$/.test(u) ? u : ''; };
  const cssUrl = u => { u = safeUrl(u); return u ? "url('" + u.replace(/['"\\()\n\r<>]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')) + "')" : 'none'; };
  const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const mq = q => matchMedia(q).matches;
  const isColor = v => /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%\/-]+\))$/i.test(String(v || '').trim());
  const isGrad = v => /^(linear|radial|conic)-gradient\([#\w\s%.,()\/-]+\)$/i.test(String(v || '').trim());
  const ytId = u => (/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/.exec(u || '') || [])[1];
  const vimeoId = u => (/vimeo\.com\/(?:video\/)?(\d+)/.exec(u || '') || [])[1];
  const isFile = u => /\.(mp4|webm|mov)(\?|$)/i.test(u || '') || /^\/media\/.+\.(mp4|webm)$/i.test(u || '');
  const kind = u => !u ? '' : ytId(u) ? 'yt' : vimeoId(u) ? 'vimeo' : isFile(u) ? 'file' : 'link';
  const thumbOf = p => p.thumb || (ytId(p.video) ? 'https://i.ytimg.com/vi/' + ytId(p.video) + '/hqdefault.jpg' : '');
  const artStyle = seed => { const h = hash(seed); return `--px:${10 + h % 36}%;--py:${8 + (h >> 4) % 34}%`; };
  const words = (txt, hl) => {
    let i = 0, on = false;
    return String(txt).split(/(\*)/).map(part => {
      if (part === '*') { on = !on; return ''; }
      return part.split(/(\s+)/).map(w => /^\s+$/.test(w) ? '<span class="sp"></span>' : w ? `<span class="ln"><span class="w${on ? ' hl' : ''}" style="--i:${i++}">${esc(w)}</span></span>` : '').join('');
    }).join('');
  };

  let C = null, calm = false, lastSig = '';
  const rafs = new Set();
  const state = { filter: 'All' };

  const lum = h => { h = String(h || '').replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h.slice(0, 6), 16); if (isNaN(n)) return 0; return (0.2126 * (n >> 16) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255; };
  const DEFS = {
    skills: { after: 'about', s: { id: 'skills', visible: true, nav: 'Skills', kicker: 'SKILLS', title: "What I'm *good at*", sub: 'Skills I use in every video.' } },
    process: { after: 'shorts', s: { id: 'process', visible: true, nav: 'Process', kicker: 'BEHIND THE SCENES', title: 'See how I *work*', sub: 'Real screen recordings of my AI tools and my process.' } },
    shorts: { after: 'work', s: { id: 'shorts', visible: true, nav: 'Shorts', kicker: 'SHORTS', title: 'Quick *shorts*', sub: 'Vertical videos made for Reels, TikTok and YouTube Shorts.' } },
    tools: { after: 'process', s: { id: 'tools', visible: true, nav: 'Tools', kicker: 'TOOLS', title: 'Tools I *use*', sub: 'The tools behind my videos.' } },
    more: { after: 'services', s: { id: 'more', visible: true, nav: 'More', kicker: 'MORE ABOUT ME', title: 'Education, experience & *more*', sub: 'My full background lives in my AI Automation portfolio. These links take you straight to it.' } }
  };
  function ensure(c) {
    if (c.sections) for (const k in DEFS) { if (c.sections.some(s => s.id === k)) continue; let i = c.sections.findIndex(s => s.id === DEFS[k].after); if (i < 0) i = c.sections.findIndex(s => s.id === 'contact') - 1; c.sections.splice(i + 1, 0, { ...DEFS[k].s }); }
    (c.projects || []).forEach(p => { if (!p.format) p.format = 'long'; }); return c;
  }
  const link = p => { p = String(p || ''); if (/^https?:\/\//i.test(p)) return p; const base = safeUrl(C.automationUrl); if (!base) return safeUrl(p) || '#'; try { return new URL(p, base).href; } catch (e) { return base; } };

  /* ---------- theme ---------- */
  function applyTheme(t) {
    const r = document.documentElement.style, set = (k, v, ok) => { if (ok(v)) r.setProperty(k, v); };
    t = t || {};
    set('--bg', t.bg, isColor); set('--bg2', t.bg2, isColor); set('--text', t.text, isColor); set('--muted', t.muted, isColor);
    set('--a', t.accent, isColor); set('--a2', t.accent2, isColor); set('--a3', t.accent3, isColor); set('--cool', t.cool, isColor); set('--grad', t.gradient, isGrad);
    document.documentElement.dataset.marble = t.marble === false ? 'off' : 'on';
    document.documentElement.dataset.mode = isColor(t.bg) && /^#/.test(t.bg) && lum(t.bg) > .55 ? 'light' : 'dark';
    if (isColor(t.bg)) { const m = $('meta[name=theme-color]'); if (m) m.content = t.bg; }
  }

  /* ---------- sections ---------- */
  const secHead = s => `<header class="sh"><p class="eyebrow rv">${esc(s.kicker)}</p><h2>${words(s.title)}</h2>${s.sub ? `<p class="sub rv" style="--d:2">${esc(s.sub)}</p>` : ''}</header>`;
  const vis = () => (C.projects || []).filter(p => p.visible !== false);

  const scene = () => `<svg viewBox="0 0 800 760" role="img" aria-label="A designer editing an AI video at her desk">
<defs>
<radialGradient id="svHalo" cx=".5" cy=".45" r=".62"><stop offset="0" style="stop-color:var(--cool);stop-opacity:.95"/><stop offset=".6" style="stop-color:var(--a2);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--a2);stop-opacity:0"/></radialGradient>
<linearGradient id="svScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2418"/><stop offset="1" stop-color="#241410"/></linearGradient>
<linearGradient id="svPrev" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--cool)"/><stop offset=".55" style="stop-color:var(--a2)"/><stop offset="1" style="stop-color:var(--a)"/></linearGradient>
<linearGradient id="svHair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a4232"/><stop offset="1" stop-color="#2a170f"/></linearGradient>
<linearGradient id="svBlazer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a2)"/><stop offset="1" style="stop-color:var(--a)"/></linearGradient>
<linearGradient id="svDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8c2b3"/><stop offset=".1" stop-color="#bda392"/><stop offset="1" stop-color="#5a3a2c"/></linearGradient>
<linearGradient id="svLamp" x1=".5" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff2d8" stop-opacity=".85"/><stop offset="1" stop-color="#fff2d8" stop-opacity="0"/></linearGradient>
<clipPath id="svClip"><rect x="30" y="50" width="300" height="176" rx="10"/></clipPath>
<filter id="svBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>
</defs>
<ellipse class="sv-glow" cx="400" cy="340" rx="370" ry="330" fill="url(#svHalo)"/>
<path d="M150 360 L250 520 L40 520 Z" fill="url(#svLamp)" opacity=".5"/>
<rect x="130" y="120" width="440" height="270" rx="30" filter="url(#svBlur)" style="fill:var(--a)" opacity=".5"/>
<g transform="translate(110 100) scale(.92)">
<rect width="520" height="304" rx="24" fill="#3b2418"/><rect x="1" y="1" width="518" height="302" rx="23" fill="none" stroke="#fff" stroke-opacity=".16"/>
<rect x="14" y="14" width="492" height="270" rx="14" fill="url(#svScreen)"/>
<circle cx="34" cy="32" r="4" style="fill:var(--a)"/><circle cx="48" cy="32" r="4" style="fill:var(--a2)"/><circle cx="62" cy="32" r="4" fill="#f3e6da"/>
<rect x="30" y="50" width="300" height="176" rx="10" fill="url(#svPrev)"/>
<g clip-path="url(#svClip)"><circle cx="110" cy="108" r="38" fill="#fff" opacity=".4"/><path d="M30 226 L112 150 L176 204 L236 126 L330 226Z" fill="#3a2218" opacity=".28"/><path d="M30 226 L90 176 L150 226Z" fill="#3a2218" opacity=".2"/></g>
<circle cx="180" cy="138" r="25" fill="#fff" opacity=".85"/><path d="M172 126 L172 150 L193 138Z" fill="#3a2218"/>
<rect x="344" y="50" width="148" height="176" rx="10" fill="#33211a"/>
<rect x="358" y="68" width="84" height="6" rx="3" style="fill:var(--a)"/><rect x="358" y="84" width="112" height="5" rx="2.5" fill="#6b4a3c"/><rect x="358" y="98" width="96" height="5" rx="2.5" fill="#6b4a3c"/>
<rect x="358" y="124" width="120" height="4" rx="2" fill="#5a3d31"/><circle cx="420" cy="126" r="6" style="fill:var(--a2)"/><rect x="358" y="146" width="120" height="4" rx="2" fill="#5a3d31"/><circle cx="388" cy="148" r="6" style="fill:var(--a)"/><rect x="358" y="168" width="120" height="4" rx="2" fill="#5a3d31"/><circle cx="452" cy="170" r="6" fill="#f3e6da"/>
<rect x="358" y="194" width="58" height="18" rx="9" style="fill:var(--a)"/><rect x="424" y="194" width="54" height="18" rx="9" fill="#5a3d31"/>
<rect x="30" y="238" width="462" height="36" rx="8" fill="#33211a"/>
<rect x="40" y="244" width="132" height="8" rx="4" style="fill:var(--a)"/><rect x="178" y="244" width="96" height="8" rx="4" style="fill:var(--a2)"/><rect x="280" y="244" width="160" height="8" rx="4" fill="#e8d5c4"/>
<rect x="62" y="255" width="84" height="8" rx="4" fill="#e8d5c4"/><rect x="152" y="255" width="150" height="8" rx="4" style="fill:var(--a2)"/><rect x="308" y="255" width="100" height="8" rx="4" style="fill:var(--a)"/>
<g class="sv-wave" fill="#f3e6da" opacity=".8">${Array.from({ length: 36 }, (_, i) => `<rect x="${44 + i * 12.3}" y="${268 - (3 + (i * 7) % 6)}" width="3" height="${3 + (i * 7) % 6}" rx="1.5"/>`).join('')}</g>
<g class="sv-ph"><rect x="0" y="234" width="2" height="44" fill="#fff"/><path d="M-4 234h10l-5 7z" fill="#fff"/></g>
</g>
<path d="M318 380h62l10 98h-82z" fill="#8a6c5e"/><ellipse cx="349" cy="482" rx="94" ry="9" fill="#5a3a2c"/>
<path d="M20 486H780V510Q780 518 770 518H30Q20 518 20 510Z" fill="url(#svDesk)"/><rect x="20" y="518" width="760" height="260" fill="url(#svDesk)" opacity=".92"/><rect x="20" y="486" width="760" height="2" fill="#fff" opacity=".35"/>
<rect x="188" y="470" width="196" height="14" rx="6" fill="#f3e6da"/><path d="M198 477H374" stroke="#cdb4a4" stroke-width="2" stroke-dasharray="3 3"/><ellipse cx="438" cy="478" rx="15" ry="8" fill="#f3e6da"/>
<path d="M72 482L96 392L160 332" stroke="#5a3a2c" stroke-width="7" stroke-linecap="round" fill="none"/><ellipse cx="72" cy="486" rx="34" ry="7" fill="#3b2418"/><path d="M142 322L194 346L178 374L128 350Z" style="fill:var(--a)"/><path d="M150 360L222 486H88Z" fill="url(#svLamp)" opacity=".35"/>
<rect x="212" y="446" width="0" height="0"/>
<g><rect x="112" y="450" width="32" height="34" rx="8" fill="#f3e6da"/><path d="M144 458q14 6 0 18" stroke="#f3e6da" stroke-width="5" fill="none"/><path class="sv-steam" d="M122 440q-6-8 0-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path class="sv-steam b" d="M134 440q-6-8 0-16" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>
<path d="M520 760V528Q520 476 578 466H702Q760 476 760 528V760Z" fill="#4a2e22"/>
<path d="M706 512Q604 466 440 482" stroke="#c88f93" stroke-width="30" stroke-linecap="round" fill="none"/><ellipse cx="436" cy="480" rx="17" ry="9" fill="#e8c3b0"/>
<path d="M574 520Q480 560 360 484" stroke="#d6a0a2" stroke-width="30" stroke-linecap="round" fill="none"/><ellipse cx="356" cy="480" rx="17" ry="9" fill="#e8c3b0"/>
<path d="M548 760V566Q548 486 612 470H668Q732 486 732 566V760Z" fill="url(#svBlazer)"/><path d="M640 484V760" stroke="#3a2218" stroke-opacity=".18" stroke-width="2"/><path d="M588 500Q640 520 692 500" stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="622" y="430" width="36" height="46" rx="14" fill="#e8c3b0"/>
<path d="M578 330C572 262 708 262 702 330C712 382 730 432 706 474C684 498 598 498 576 474C552 432 570 382 578 330Z" fill="url(#svHair)"/>
<path d="M600 300C620 282 660 282 682 300" stroke="#fff" stroke-opacity=".22" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M590 360C586 400 596 440 616 466" stroke="#fff" stroke-opacity=".16" stroke-width="4" fill="none" stroke-linecap="round"/>
<ellipse cx="581" cy="352" rx="7" ry="15" fill="#e8c3b0"/><circle cx="580" cy="370" r="4.5" style="fill:var(--a)"/>
<path d="M572 350C580 330 590 322 600 322" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round" style="stroke:var(--a2)"/>
<path class="sv-spark" d="M96 250l5 16 16 5-16 5-5 16-5-16-16-5 16-5z" style="fill:var(--a)"/><path class="sv-spark b" d="M700 190l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" style="fill:var(--a2)"/><path class="sv-spark c" d="M44 120l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#f3e6da"/>
</svg>`;

  const R = {
    hero(s) {
      const h = C.hero || {}, t = C.theme || {}, top = vis().filter(p => p.featured).concat(vis()).slice(0, 3);
      const bgv = safeUrl(t.heroVideo), bgi = safeUrl(t.heroImage);
      const bg = bgv ? `<div class="hero-bg"><video src="${esc(bgv)}" autoplay muted loop playsinline></video></div>` : bgi ? `<div class="hero-bg"><img src="${esc(bgi)}" alt=""></div>` : '';
      const sc = safeUrl(h.scene);
      return `<section id="hero" class="hero" data-sec="hero">${bg}<div class="wrap hero-grid"><div class="hero-copy"><p class="eyebrow rv">${esc(h.eyebrow)}</p><h1>${words(h.headline || '')}</h1><p class="lead rv" style="--d:4">${esc(h.sub)}</p><div class="cta rv" style="--d:5"><a class="btn glow" href="#${firstVisible(['work', 'featured'])}">${esc(h.cta1)}</a><a class="btn ghost" href="#${firstVisible(['contact'])}">${esc(h.cta2)}</a></div><ul class="badges rv" style="--d:6">${(h.badges || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul></div><div class="stage"><div class="scene">${sc ? `<img src="${esc(sc)}" alt="">` : scene()}</div><div class="fui f1" aria-hidden="true"><i>✓</i><span><b>Script</b><small>Written &amp; approved</small></span></div><div class="fui f2" aria-hidden="true"><i>✦</i><span><b>AI scenes</b><small>Generating · 87%</small><em class="bar"><u></u></em></span></div><div class="fui f3" aria-hidden="true"><i>▶</i><span><b>Final cut</b><small>Edited &amp; exported</small></span></div></div></div><i class="cue" aria-hidden="true"></i></section>`;
    },
    featured(s) {
      const f = vis().filter(p => p.featured); const list = (f.length >= 3 ? f : vis()).slice(0, 8);
      if (list.length < 3) return '';
      return `<section id="featured" data-sec="featured"><div class="wrap">${secHead(s)}<div class="ringwrap rv" id="rw"><div class="ring" id="ring">${list.map((p, i) => { const th = thumbOf(p); return `<button class="ritem ${th ? '' : 'art'}" data-open="${esc(p.id)}" data-i="${i}" style="${th ? 'background-image:' + cssUrl(th) : artStyle(p.id)}" aria-label="Play ${esc(p.title)}"><span class="lab"><small>${esc(p.category)}</small><h3>${esc(p.title)}</h3></span></button>`; }).join('')}</div></div><div class="rnav rv"><button id="rprev" aria-label="Previous">←</button><button id="rnext" aria-label="Next">→</button></div></div></section>`;
    },
    work(s) {
      const items = vis().filter(p => p.format !== 'short'); if (!items.length) return '';
      const used = new Set(items.map(p => p.category)), cats = (C.categories || []).filter(c => used.has(c));
      return `<section id="work" data-sec="work"><div class="wrap">${secHead(s)}<div class="filters rv" id="filters">${['All', ...cats].map(c => `<button class="fl${c === state.filter ? ' on' : ''}" data-f="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="grid" id="grid">${items.map((p, i) => card(p, i)).join('')}</div></div></section>`;
    },
    shorts(s) {
      const items = vis().filter(p => p.format === 'short'); if (!items.length) return '';
      return `<section id="shorts" data-sec="shorts"><div class="wrap">${secHead(s)}<div class="shorts" id="shorts-grid">${items.map((p, i) => card(p, i)).join('')}</div></div></section>`;
    },
    skills(s) { const it = C.skills || []; if (!it.length) return ''; return `<section id="skills" data-sec="skills"><div class="wrap">${secHead(s)}<div class="svc sk3">${it.map((v, i) => `<article class="sc rv" style="--d:${i % 3}"><h3>${esc(v.name)}</h3><p>${esc(v.text)}</p></article>`).join('')}</div></div></section>`; },
    tools(s) { const it = C.tools || []; if (!it.length) return ''; return `<section id="tools" data-sec="tools"><div class="wrap">${secHead(s)}<div class="svc tl">${it.map((v, i) => `<article class="sc rv" style="--d:${i % 3}"><i class="mono">${esc(String(v.name || '?').trim().charAt(0).toUpperCase())}</i><h3>${esc(v.name)}</h3><p>${esc(v.text)}</p></article>`).join('')}</div></div></section>`; },
    process(s) { const it = (C.recordings || []).filter(r => r.visible !== false); if (!it.length) return ''; return `<section id="process" data-sec="process"><div class="wrap">${secHead(s)}<div class="grid">${it.map((p, i) => card({ ...p, category: 'Screen recording' }, i, true)).join('')}</div></div></section>`; },
    more(s) { const it = (C.links || []).filter(l => l.title); if (!it.length) return ''; return `<section id="more" data-sec="more"><div class="wrap">${secHead(s)}<div class="lks">${it.map((l, i) => `<a class="lk rv" style="--d:${i % 3}" href="${esc(link(l.path))}" target="_blank" rel="noopener"><h3>${esc(l.title)}</h3><p>${esc(l.text)}</p><span class="go2">OPEN →</span></a>`).join('')}</div></div></section>`; },
    creatives(s) {
      const items = (C.creatives || []).filter(c => c.visible !== false); if (!items.length) return '';
      return `<section id="creatives" data-sec="creatives"><div class="wrap">${secHead(s)}<div class="mason">${items.map((c, i) => `<button class="mi rv" style="--d:${i % 3}" data-img="${esc(c.image)}" data-cap="${esc(c.title)}">${safeUrl(c.image) ? `<img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy">` : `<div class="artbox art" style="${artStyle('c' + i)};--r:${[1, 1.25, .8, 1.1, .9, 1.3][i % 6]}"></div>`}<span>${esc(c.title)}</span></button>`).join('')}</div></div></section>`;
    },
    services(s) { return `<section id="services" data-sec="services"><div class="wrap">${secHead(s)}<div class="svc">${(C.services || []).map((v, i) => `<article class="sc rv" style="--d:${i}"><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p></article>`).join('')}</div></div></section>`; },
    channels(s) { const ch = (C.channels || []).filter(c => c.name); if (!ch.length) return ''; return `<section id="channels" data-sec="channels"><div class="wrap">${secHead(s)}<div class="chs">${ch.map((c, i) => { const u = safeUrl(c.url); return `<${u ? 'a href="' + esc(u) + '" target="_blank" rel="noopener"' : 'div'} class="ch rv" style="--d:${i}"><small>${esc(c.handle)}</small><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p>${u ? '<span class="go2">VISIT CHANNEL →</span>' : ''}</${u ? 'a' : 'div'}>`; }).join('')}</div></div></section>`; },
    about(s) {
      const a = C.about || {}, img = safeUrl(a.image), ini = (C.meta && C.meta.name || 'A').trim()[0];
      return `<section id="about" data-sec="about"><div class="wrap about${img ? '' : ' solo'}">${img ? `<div class="ph rv"><img src="${esc(img)}" alt="${esc(C.meta && C.meta.name)}" loading="lazy"></div>` : ''}<div><p class="eyebrow rv">${esc(s.kicker)}</p><h2 class="rv" style="margin-top:14px">${words(a.title || s.title)}</h2>${(a.paragraphs || []).map((p, i) => `<p class="rv" style="--d:${i + 1}">${esc(p)}</p>`).join('')}<div class="stats rv" style="--d:3">${(a.stats || []).map(x => `<div><b data-count="${esc(x.value)}">${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join('')}</div>${(C.links || []).some(l => l.inAbout) ? `<div class="alinks rv" style="--d:4">${(C.links || []).filter(l => l.inAbout && l.title).map((l, i) => `<a class="btn ${i ? 'ghost' : 'glow'}" href="${esc(link(l.path))}" target="_blank" rel="noopener">${esc(l.title)} →</a>`).join('')}</div>` : ''}</div></div></section>`;
    },
    contact(s) {
      const c = C.contact || {}, so = C.social || {}, wa = String(c.whatsapp || '').replace(/\D/g, '');
      const btns = [c.email && `<a class="btn glow" href="mailto:${esc(c.email)}">Email me</a>`, wa && `<a class="btn ghost" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>`, c.phone && `<a class="btn ghost" href="tel:${esc(c.phone)}">Call</a>`].filter(Boolean).join('');
      const info = [c.email, c.phone, c.location].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
      const soc = Object.entries(so).filter(([, v]) => safeUrl(v)).map(([k, v]) => `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(k)}</a>`).join('');
      return `<section id="contact" class="contact" data-sec="contact"><div class="wrap">${secHead(s)}${c.text ? `<p class="rv" style="color:var(--muted);margin:-20px 0 30px">${esc(c.text)}</p>` : ''}<div class="cbox rv">${btns}</div><div class="cinfo rv">${info}</div><div class="soc rv">${soc}</div></div></section>`;
    }
  };
  const firstVisible = ids => { const s = (C.sections || []).find(x => ids.includes(x.id) && x.visible !== false); return s ? s.id : 'hero'; };

  function card(p, i, rec) {
    const th = thumbOf(p), k = kind(p.video);
    return `<article class="card rv${p.format === 'short' ? ' short' : ''}${rec ? ' rec' : ''}" data-cat="${esc(p.category)}" style="--d:${i % 3}"><button class="card-btn tilt" data-open="${esc(p.id)}" data-k="${k}" aria-label="${k ? 'Play ' : ''}${esc(p.title)}"><div class="thumb ${th ? '' : 'art'}" ${th ? '' : `style="${artStyle(p.id)}"`}>${th ? `<div class="im" style="background-image:${cssUrl(th)}"></div>` : ''}<i class="shine"></i>${k ? '<i class="play"></i>' : ''}<span class="chip">${esc(p.category)}</span></div><div class="meta"><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p></div></button></article>`;
  }

  /* ---------- render ---------- */
  function render(first) {
    applyTheme(C.theme);
    const an = C.anim || {};
    document.documentElement.dataset.int = an.intensity || 'medium';
    calm = mq('(prefers-reduced-motion: reduce)'); document.body.classList.toggle('calm', calm);
    document.title = (C.meta && (C.meta.name + ' · ' + C.meta.title)) || document.title;
    ensure(C); const secs = (C.sections || []).filter(s => s.visible !== false);
    $('#main').innerHTML = secs.map(s => R[s.id] ? R[s.id](s) : '').join('');
    $('#nav').innerHTML = secs.filter(s => s.nav && R[s.id] && $('#' + s.id)).map(s => `<a href="#${s.id}">${esc(s.nav)}</a>`).join('');
    const name = (C.meta && C.meta.name) || '', parts = name.split(' ');
    $('#logo').innerHTML = esc(parts[0] || '').toUpperCase() + (parts[1] ? `<span>${esc(parts.slice(1).join(' ')).toUpperCase()}</span>` : '');
    const au = safeUrl(C.automationUrl); const sw = $('#switch'); if (au) sw.href = au;
    $('#foot').innerHTML = `<span>© ${new Date().getFullYear()} ${esc(name)}</span><span><a href="../">Choose portfolio</a> · <a href="${esc(au || '../')}">AI Automation portfolio</a></span>`;
    $('#dots').innerHTML = secs.filter(s => R[s.id] && $('#' + s.id)).map(s => `<button type="button" data-go="${s.id}" data-t="${esc(s.id === 'hero' ? 'Top' : s.nav || s.id)}" aria-label="${esc(s.nav || s.id)}"></button>`).join('');
    document.documentElement.classList.toggle('slides', innerWidth >= 900 && !calm);
    lastCur = ''; initReveal(); initRing(); initTilt(); initCounts(); initParallaxHero();
    if (!first) $$('.rv,.hero-copy,.sh').forEach(e => e.classList.add('in'));
    setupParticles(an.particles !== false && !calm);
  }

  /* ---------- scroll reveals ---------- */
  let io;
  function initReveal() {
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv,.sh').forEach(el => { if (!el.closest('.hero-copy')) io.observe(el); });
  }

  /* ---------- 3D rotating ring ---------- */
  let ringStop = () => { };
  function initRing() {
    ringStop(); const ring = $('#ring'), wrap = $('#rw'); if (!ring) return;
    const items = $$('.ritem', ring), n = items.length, step = 360 / n, an = C.anim || {};
    let angle = 0, R = 0, vel = 0, drag = false, lx = 0, hover = false, visible = false, last = 0, moved = 0, on = true;
    const size = () => { const w = Math.min(wrap.clientWidth * (innerWidth < 700 ? .72 : .38), 460), h = w * .62; wrap.style.setProperty('--w', w + 'px'); ring.style.setProperty('--w', w + 'px'); ring.style.setProperty('--h', h + 'px'); R = (w * 1.08) / 2 / Math.tan(Math.PI / n); items.forEach((it, i) => { it.style.transform = `rotateY(${i * step}deg) translateZ(${R}px)`; }); };
    size();
    const speed = Math.max(0, +an.ringSpeed || 10) / 1000 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1);
    const frame = t => {
      if (!on) return; const dt = Math.min(48, t - (last || t)); last = t;
      if (visible && !document.hidden) {
        if (!drag) { vel *= .94; angle += vel; if (an.ring !== false && !calm && !hover) angle += speed * dt; }
        ring.style.transform = `translateZ(${-R}px) rotateY(${angle}deg)`;
        items.forEach((it, i) => { let a = ((i * step - angle) % 360 + 540) % 360 - 180; const f = Math.cos(a * Math.PI / 180); it.style.opacity = (.28 + .72 * Math.max(0, (f + 1) / 2) ** 1.4).toFixed(2); it.style.filter = f < 0 ? 'brightness(.55) saturate(.8)' : 'none'; it.style.pointerEvents = f > .2 ? 'auto' : 'none'; });
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    const vio = new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0 }); vio.observe(wrap);
    wrap.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; moved = 0; });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); vel = dx * .22; angle += dx * .22; });
    addEventListener('pointerup', () => { drag = false; });
    wrap.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
    wrap.addEventListener('pointerenter', () => { hover = true; }); wrap.addEventListener('pointerleave', () => { hover = false; });
    $('#rprev').onclick = () => { vel = -3.2; }; $('#rnext').onclick = () => { vel = 3.2; };
    addEventListener('resize', size);
    ringStop = () => { on = false; vio.disconnect(); removeEventListener('resize', size); };
  }

  /* ---------- tilt + hover preview ---------- */
  function initTilt() {
    const fine = mq('(hover:hover) and (pointer:fine)'), an = C.anim || {};
    $$('.card-btn').forEach(b => {
      if (fine && an.tilt !== false && !calm) {
        const k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1;
        b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; b.style.setProperty('--ry', ((x - .5) * 12 * k).toFixed(2) + 'deg'); b.style.setProperty('--rx', ((.5 - y) * 10 * k).toFixed(2) + 'deg'); b.style.setProperty('--mx', (x * 100) + '%'); b.style.setProperty('--my', (y * 100) + '%'); });
        b.addEventListener('pointerleave', () => { b.style.setProperty('--ry', '0deg'); b.style.setProperty('--rx', '0deg'); });
      }
      if (fine && an.hoverPreview !== false && b.dataset.k === 'file') {
        const p = [...(C.projects || []), ...(C.recordings || [])].find(x => x.id === b.dataset.open); let v;
        b.addEventListener('pointerenter', () => { if (!p || v) return; v = document.createElement('video'); v.src = p.video; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata'; $('.thumb', b).insertBefore(v, $('.shine', b)); v.play().catch(() => { }); });
        b.addEventListener('pointerleave', () => { if (v) { v.remove(); v = null; } });
      }
    });
    $$('#filters .fl').forEach(f => f.addEventListener('click', () => filter(f.dataset.f)));
  }
  function filter(c) {
    state.filter = c; $$('#filters .fl').forEach(f => f.classList.toggle('on', f.dataset.f === c));
    const cards = $$('#grid .card'); cards.forEach(x => x.classList.add('out'));
    setTimeout(() => { let n = 0; cards.forEach(x => { const m = c === 'All' || x.dataset.cat === c; x.hidden = !m; if (m) { x.style.setProperty('--d', n++ % 3); requestAnimationFrame(() => requestAnimationFrame(() => x.classList.remove('out'))); } }); }, 260);
  }

  /* ---------- counters, hero parallax, scroll progress ---------- */
  function initCounts() {
    const co = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; co.unobserve(e.target); const el = e.target, m = /^(\D*)(\d+)(\D*)$/.exec(el.dataset.count); if (!m || calm) return;
      const to = +m[2], t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = m[1] + v + m[3]; if (k < 1) requestAnimationFrame(f); })(t0);
    }), { threshold: .6 }); $$('[data-count]').forEach(e => co.observe(e));
  }
  let heroOff = () => { };
  function initParallaxHero() {
    heroOff(); const st = $('.stage'), hero = $('#hero'); if (!st || !hero || calm || !mq('(hover:hover) and (pointer:fine)') || (C.anim || {}).parallax === false) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const mv = e => { const r = hero.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; if (!raf) raf = requestAnimationFrame(loop); };
    const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; st.style.setProperty('--mx', cx.toFixed(3)); st.style.setProperty('--my', cy.toFixed(3)); raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > .003) ? requestAnimationFrame(loop) : 0; };
    hero.addEventListener('pointermove', mv); heroOff = () => hero.removeEventListener('pointermove', mv);
  }
  let ticking = false, lastCur = '';
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      $('#prog').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      let cur = ''; for (const s of $$('main > section[id]')) { if (s.getBoundingClientRect().top <= innerHeight * .45) cur = s.id; else break; }
      if (cur !== lastCur) { lastCur = cur; $$('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur)); $$('#dots button').forEach(b => b.classList.toggle('on', b.dataset.go === cur)); } $('#top').classList.toggle('stuck', y > 40);
      if (!calm && (C.anim || {}).parallax !== false) { const h = $('.hero-copy'), s = $('.stage'); if (h && y < innerHeight * 1.2) { h.style.transform = `translateY(${y * .12}px)`; h.style.opacity = Math.max(0, 1 - y / (innerHeight * .9)); } if (s && y < innerHeight * 1.2) s.style.translate = `0 ${y * .18}px`; const b = $('.b1'); if (b) b.style.translate = `0 ${y * -.05}px`; const mb = $('.marble'); if (mb) mb.style.transform = `translate3d(0,${Math.max(-150, y * -.02)}px,0)`; }
    });
  }

  /* ---------- particles ---------- */
  let pStop = () => { };
  function setupParticles(enabled) {
    pStop(); const cv = $('#fx'), ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height); if (!enabled) return;
    const k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1;
    let W, H, P = [], on = true, raf;
    const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; const n = Math.min(Math.round(innerWidth / 26 * k), innerWidth < 700 ? 22 : 64); P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .4, v: Math.random() * .25 + .06, p: Math.random() * 6.28, h: Math.random() })); };
    size(); addEventListener('resize', size);
    const col = () => getComputedStyle(document.documentElement).getPropertyValue('--a3').trim() || '#ffd9b0', col2 = () => getComputedStyle(document.documentElement).getPropertyValue('--a2').trim() || '#ff9340';
    let c1 = col(), c2 = col2();
    const f = () => { if (!on) return; raf = requestAnimationFrame(f); if (document.hidden) return; ctx.clearRect(0, 0, W, H); P.forEach(p => { p.y -= p.v; p.x += Math.sin(p.p += .01) * .15; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; } ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(p.p * 1.3)); ctx.fillStyle = p.h > .6 ? c2 : c1; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }); };
    f(); pStop = () => { on = false; cancelAnimationFrame(raf); removeEventListener('resize', size); };
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), box = $('#lb-box'), cap = $('#lb-cap'); let lastFocus;
  function openLB(html, caption) { lastFocus = document.activeElement; box.innerHTML = html; cap.textContent = caption || ''; lb.hidden = false; requestAnimationFrame(() => lb.classList.add('show')); document.body.style.overflow = 'hidden'; $('#lb-x').focus(); }
  function closeLB() { lb.classList.remove('show'); lb.hidden = true; box.innerHTML = ''; box.classList.remove('v'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  function openProject(id) {
    const p = [...(C.projects || []), ...(C.recordings || [])].find(x => x.id === id); if (!p) return; const u = safeUrl(p.video), k = kind(u);
    box.classList.toggle('v', p.format === 'short');
    if (k === 'yt') openLB(`<iframe src="https://www.youtube-nocookie.com/embed/${ytId(u)}?autoplay=1&rel=0&modestbranding=1" title="${esc(p.title)}" allow="autoplay;encrypted-media;picture-in-picture;fullscreen" allowfullscreen></iframe>`, p.title);
    else if (k === 'vimeo') openLB(`<iframe src="https://player.vimeo.com/video/${vimeoId(u)}?autoplay=1" title="${esc(p.title)}" allow="autoplay;fullscreen;picture-in-picture" allowfullscreen></iframe>`, p.title);
    else if (k === 'file') openLB(`<video src="${esc(u)}" controls autoplay playsinline></video>`, p.title);
    else if (k === 'link') window.open(u, '_blank', 'noopener');
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openProject(o.dataset.open); return; }
    const im = e.target.closest('[data-img]'); if (im && safeUrl(im.dataset.img)) { openLB(`<img src="${esc(im.dataset.img)}" alt="">`, im.dataset.cap); return; }
    if (e.target === lb || e.target.closest('#lb-x')) closeLB();
    const a = e.target.closest('a[href^="#"]'); if (a && $('#nav').classList.contains('open')) { $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLB(); });
  $('#burger').addEventListener('click', () => { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); });
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => document.documentElement.classList.toggle('slides', innerWidth >= 900 && !calm));
  document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) { const t = $('#' + g.dataset.go); t && t.scrollIntoView({ behavior: 'smooth' }); } });
  addEventListener('keydown', e => {
    if (!document.documentElement.classList.contains('slides') || !lb.hidden || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
    const dir = e.key === 'PageDown' || e.key === 'ArrowRight' ? 1 : e.key === 'PageUp' || e.key === 'ArrowLeft' ? -1 : 0; if (!dir) return;
    const ids = $$('#dots button').map(b => b.dataset.go), on = $('#dots button.on'), i = Math.max(0, ids.indexOf(on && on.dataset.go)), t = $('#' + ids[Math.min(ids.length - 1, Math.max(0, i + dir))]);
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
  });

  /* ---------- start ---------- */
  async function load() {
    for (const u of ['/api/content', 'content.default.json']) { try { const r = await fetch(u, { cache: 'no-store' }); if (r.ok) { const j = await r.json(); if (j && j.sections && j.sections.length) return j; } } catch (e) { } }
    return null;
  }
  async function boot() {
    const ld = $('#loader'), bar = $('.ld-bar u'), pct = $('.ld-pct'); let p = 0;
    const tick = setInterval(() => { p = Math.min(90, p + 6 + Math.random() * 8); bar.style.width = p + '%'; pct.textContent = Math.round(p); }, 120);
    const t0 = performance.now(); C = await load();
    if (!C) { clearInterval(tick); $('#main').innerHTML = '<section><div class="wrap"><h2>Content unavailable</h2></div></section>'; ld.classList.add('done'); document.body.classList.remove('loading'); return; }
    const skip = (C.anim && C.anim.loader === false) || mq('(prefers-reduced-motion: reduce)') || sessionStorage.getItem('az-v-seen');
    render(true);
    const fonts = Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 900))]);
    await fonts; const wait = skip ? 0 : Math.max(0, 1500 - (performance.now() - t0)); await new Promise(r => setTimeout(r, wait));
    clearInterval(tick); bar.style.width = '100%'; pct.textContent = '100'; try { sessionStorage.setItem('az-v-seen', '1'); } catch (e) { }
    await new Promise(r => setTimeout(r, skip ? 0 : 250));
    ld.classList.add('done'); document.body.classList.remove('loading');
    setTimeout(() => { $('.hero-copy') && $('.hero-copy').classList.add('go'); $$('.hero-copy .rv').forEach(e => e.classList.add('in')); }, skip ? 30 : 350);
    onScroll(); if (location.hash) setTimeout(() => { const t = $(location.hash); t && t.scrollIntoView(); }, 50);
  }

  /* live preview from the admin panel */
  addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'az-preview' || !e.data.content || !Array.isArray(e.data.content.sections)) return;
    const sig = JSON.stringify(e.data.content); if (sig === lastSig) return; lastSig = sig; C = e.data.content;
    const y = scrollY; render(false); $('#loader').classList.add('done'); document.body.classList.remove('loading'); $$('.hero-copy').forEach(h => h.classList.add('go')); scrollTo(0, y);
  });
  boot();
})();
