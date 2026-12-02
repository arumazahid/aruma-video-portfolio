(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const api = async (p, o = {}) => {
    const r = await fetch(p, { credentials: 'same-origin', ...o, headers: { 'x-requested-with': 'admin', ...(o.headers || {}) } });
    let j = null; try { j = await r.json(); } catch (e) { }
    if (!r.ok) throw new Error((j && j.error) || 'Error ' + r.status); return j;
  };
  const getp = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
  const setp = (o, p, v) => { const k = p.split('.'), l = k.pop(); const t = k.reduce((a, x) => a[x], o); t[l] = v; };
  const fill = (d, c) => { if (Array.isArray(d) || typeof d !== 'object' || d === null) return c === undefined ? d : c; const o = { ...c }; for (const k in d) o[k] = fill(d[k], c ? c[k] : undefined); return o; };
  let useC = false, C = null, DEF = null, tab = 'design', dirty = false, saving = false, ptimer;

  /* Vercel accepts ~4.5 MB per request, so big pictures are resized in the browser first (still sharp). */
  async function shrink(f) {
    if (!/^image\//.test(f.type)) throw new Error('Please choose a picture.');
    if (f.type === 'image/gif' || (f.size < 1.8e6 && f.type !== 'image/png') || f.size < 1.2e6) { if (f.size > 4.1e6) throw new Error('This GIF is too large (max about 4 MB).'); return f; }
    const bmp = await createImageBitmap(f), s = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s); cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    for (const q of [.9, .8, .7, .6]) { const b = await new Promise(r => cv.toBlob(r, 'image/webp', q)); if (b && b.size < 3.9e6) return b; }
    throw new Error('Picture is too large even after shrinking. Try a smaller one.');
  }
  const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };
  const mark = d => { dirty = d; $('#save').disabled = !d || saving; const s = $('#state'); s.textContent = d ? 'Unsaved changes' : 'Saved'; s.classList.toggle('dirty', d); };
  const preview = () => { clearTimeout(ptimer); if (!C) return; ptimer = setTimeout(() => { const f = $('#pv'); try { f.contentWindow.postMessage({ type: 'az-preview', content: C }, location.origin); } catch (e) { } }, 160); };
  const changed = () => { mark(true); preview(); };

  /* ---------- field builders ---------- */
  const lab = (t, inner, h) => `<label class="f">${esc(t)}${inner}${h ? `<span class="hint" style="display:block;margin:4px 0 0">${esc(h)}</span>` : ''}</label>`;
  const F = {
    text: (t, p, o = {}) => { const v = getp(C, p) ?? ''; return lab(t, o.area ? `<textarea data-p="${p}" data-t="s">${esc(v)}</textarea>` : `<input type="text" data-p="${p}" data-t="s" value="${esc(v)}">`, o.hint); },
    num: (t, p, o = {}) => lab(t, `<input type="number" data-p="${p}" data-t="n" value="${esc(getp(C, p))}" ${o.min != null ? `min="${o.min}"` : ''} ${o.max != null ? `max="${o.max}"` : ''}>`, o.hint),
    lines: (t, p, o = {}) => lab(t + ' (one per line)', `<textarea data-p="${p}" data-t="l">${esc((getp(C, p) || []).join('\n'))}</textarea>`, o.hint),
    bool: (t, p) => `<label class="f chk"><input type="checkbox" data-p="${p}" data-t="b" ${getp(C, p) !== false && getp(C, p) ? 'checked' : ''}> ${esc(t)}</label>`,
    boolDef: (t, p) => `<label class="f chk"><input type="checkbox" data-p="${p}" data-t="b" ${getp(C, p) === false ? '' : 'checked'}> ${esc(t)}</label>`,
    sel: (t, p, opts) => lab(t, `<select data-p="${p}" data-t="s">${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${getp(C, p) === v ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`),
    color: (t, p) => { const v = getp(C, p) || '#000000'; return lab(t, `<div class="col"><input type="color" data-p="${p}" data-t="s" data-c="1" value="${/^#[0-9a-f]{6}$/i.test(v) ? v : '#000000'}"><input type="text" data-p="${p}" data-t="s" data-c="2" value="${esc(v)}"></div>`); },
    img: (t, p, o = {}) => {
      const v = getp(C, p) || '', vid = /\.(mp4|webm)$/i.test(v), prev = vid ? `<video src="${esc(v)}" muted></video>` : /\.(jpe?g|png|webp|gif|avif|svg)(\?|$)/i.test(v) ? `<img src="${esc(v)}" alt="">` : '';
      return lab(t, `<div class="img">${prev}<input type="text" data-p="${p}" data-t="s" value="${esc(v)}" placeholder="${o.video ? 'Paste a link' : 'https://… or upload'}">${o.video ? '' : `<span class="up">Upload<input type="file" data-up="${p}" accept="image/*"></span>`}</div>`, o.hint);
    }
  };
  const item = (listPath, i, title, body, o = {}) => `<div class="card"><h3><b>${i + 1}. ${esc(title || 'Item')}</b><span>${o.move === false ? '' : `<button data-act="up" data-l="${listPath}" data-i="${i}" type="button">↑</button><button data-act="down" data-l="${listPath}" data-i="${i}" type="button">↓</button>`}${o.del === false ? '' : `<button data-act="del" data-l="${listPath}" data-i="${i}" type="button">Delete</button>`}</span></h3>${body}</div>`;
  const addBtn = (l, t) => `<button class="pri" data-add="${l}" type="button">+ ${esc(t)}</button>`;

  const NEW = {
    projects: () => ({ id: 'p' + Date.now().toString(36), format: 'long', title: 'New project', category: (C.categories || [])[0] || '', desc: '', thumb: '', video: '', featured: false, visible: true }),
    recordings: () => ({ id: 'r' + Date.now().toString(36), title: 'New screen recording', desc: '', thumb: '', video: '', visible: true }),
    skills: () => ({ name: 'New skill', text: '' }), tools: () => ({ name: 'New tool', text: '' }), links: () => ({ title: 'New link', text: '', path: '', inAbout: false }),
    creatives: () => ({ id: 'c' + Date.now().toString(36), title: 'New creative', image: '', visible: true }),
    services: () => ({ title: 'New service', text: '' }), channels: () => ({ name: 'New channel', handle: '', url: '', desc: '' }), 'about.stats': () => ({ value: '', label: '' })
  };

  const PRESETS = [
    ['Rose Gold Luxe (light)', { bg: '#f8f0e8', bg2: '#ecd9cc', text: '#3a2218', muted: '#8a6e63', accent: '#b76e79', accent2: '#d4a5a5', accent3: '#8f4f4f', cool: '#e8c3c3', gradient: 'linear-gradient(120deg, #c47a84, #a05560 55%, #7d4545)' }],
    ['Cocoa & Rose (dark)', { bg: '#1d110d', bg2: '#33201a', text: '#f6e9e0', muted: '#c2a79b', accent: '#d89aa0', accent2: '#c58a6e', accent3: '#f0c9bf', cool: '#8a5a52', gradient: 'linear-gradient(120deg, #e8b4b0, #c98a8f 55%, #b4745c)' }],
    ['Crimson Noir', { bg: '#07040a', bg2: '#16070d', text: '#f7f0ea', muted: '#bcaaa4', accent: '#ff3b3b', accent2: '#ff9340', accent3: '#ffd9b0', cool: '#8b6bff', gradient: 'linear-gradient(120deg, #ff3b3b, #ff9340)' }],
    ['Ember Cinema', { bg: '#0b0503', bg2: '#1f0a04', text: '#fff3e6', muted: '#c9ac98', accent: '#ff5a1f', accent2: '#ffb703', accent3: '#ffe8c2', cool: '#d62828', gradient: 'linear-gradient(115deg, #ff5a1f, #ffb703)' }],
    ['Rose Gold', { bg: '#0d0709', bg2: '#24111b', text: '#fff1ec', muted: '#c9aaa6', accent: '#ff6b8a', accent2: '#f4b183', accent3: '#ffe3d5', cool: '#b983ff', gradient: 'linear-gradient(120deg, #ff6b8a, #f4b183)' }],
    ['Violet Dusk', { bg: '#08060f', bg2: '#190e2e', text: '#f4efff', muted: '#b4a9cc', accent: '#8b5cff', accent2: '#ff5c9a', accent3: '#e9ddff', cool: '#3dd6ff', gradient: 'linear-gradient(120deg, #8b5cff, #ff5c9a)' }],
    ['Teal Neon', { bg: '#040a0c', bg2: '#08222c', text: '#eafffb', muted: '#9dbfba', accent: '#14e0c1', accent2: '#5b8cff', accent3: '#d9fff7', cool: '#ff5c8a', gradient: 'linear-gradient(120deg, #14e0c1, #5b8cff)' }],
    ['Soft Ivory (light)', { bg: '#fbf5ef', bg2: '#ffe6d6', text: '#1c1015', muted: '#6c5a5c', accent: '#e63946', accent2: '#ff8a3d', accent3: '#c2410c', cool: '#8b6bff', gradient: 'linear-gradient(120deg, #e63946, #ff8a3d)' }],
    ['Rose Cream (light)', { bg: '#fff6f6', bg2: '#ffe3ea', text: '#26121a', muted: '#74595f', accent: '#e11d74', accent2: '#ff7a59', accent3: '#be185d', cool: '#7c5cff', gradient: 'linear-gradient(120deg, #e11d74, #ff7a59)' }],
    ['Sky Light', { bg: '#f4f8ff', bg2: '#dfeaff', text: '#0f1a2e', muted: '#55657e', accent: '#2f6bff', accent2: '#ff8a3d', accent3: '#1d4ed8', cool: '#a855f7', gradient: 'linear-gradient(120deg, #2f6bff, #a855f7)' }]
  ];
  const gradParts = g => { const cols = String(g || '').match(/#[0-9a-f]{3,8}|rgba?\([^)]+\)/gi) || []; return { type: /^radial/i.test(g) ? 'radial' : 'linear', angle: +(/(-?\d+)deg/.exec(g) || [0, 120])[1], a: cols[0] || '#ff3b3b', b: cols[1] || '#ff9340', c: cols[2] || '' }; };
  const gradStr = o => o.type === 'radial' ? `radial-gradient(circle, ${o.a}, ${o.b}${o.c ? ', ' + o.c : ''})` : `linear-gradient(${o.angle}deg, ${o.a}, ${o.b}${o.c ? ', ' + o.c : ''})`;

  /* ---------- tabs ---------- */
  const TABS = [['design', 'Design & colours'], ['anim', 'Animations'], ['hero', 'Hero & titles'], ['sections', 'Sections'], ['projects', 'Projects'], ['process', 'Screen recordings'], ['categories', 'Categories'], ['skills', 'Skills'], ['tools', 'Tools'], ['links', 'Links'], ['creatives', 'Creatives'], ['services', 'Services'], ['channels', 'Channels'], ['about', 'About'], ['contact', 'Contact & social'], ['backup', 'Backup']];
  const V = {
    design() {
      const g = gradParts(C.theme.gradient); useC = !!g.c;
      return `<h2>Design &amp; colours</h2><p class="hint">Pick a look, then fine-tune any colour. The preview updates as you change things.</p>
      <div class="card"><h3>Ready-made looks</h3><div class="presets">${PRESETS.map((p, i) => `<button data-preset="${i}" type="button"><i style="background:${p[1].gradient}"></i>${esc(p[0])}</button>`).join('')}</div></div>
      <div class="card"><h3>Colours</h3><div class="row2">${F.color('Background', 'theme.bg')}${F.color('Background (lighter glow)', 'theme.bg2')}${F.color('Main text', 'theme.text')}${F.color('Soft text', 'theme.muted')}${F.color('Accent 1 (red)', 'theme.accent')}${F.color('Accent 2 (orange)', 'theme.accent2')}${F.color('Soft highlight (peach/white)', 'theme.accent3')}${F.color('Cool glow (violet/blue)', 'theme.cool')}</div></div>
      <div class="card"><h3>Gradient (headings, buttons, glows)</h3><div class="gbar" style="background:${esc(C.theme.gradient)}"></div>
      <div class="row2"><label class="f">Type<select data-g="type"><option value="linear" ${g.type === 'linear' ? 'selected' : ''}>Linear</option><option value="radial" ${g.type === 'radial' ? 'selected' : ''}>Radial</option></select></label><label class="f">Angle<input type="number" data-g="angle" value="${g.angle}" min="0" max="360"></label>
      <label class="f">Colour 1<div class="col"><input type="color" data-g="a" value="${/^#[0-9a-f]{6}$/i.test(g.a) ? g.a : '#ff3b3b'}"></div></label><label class="f">Colour 2<div class="col"><input type="color" data-g="b" value="${/^#[0-9a-f]{6}$/i.test(g.b) ? g.b : '#ff9340'}"></div></label>
      <label class="f">Colour 3 (optional)<div class="col"><input type="color" data-g="c" value="${/^#[0-9a-f]{6}$/i.test(g.c) ? g.c : '#ffd9b0'}"><button type="button" data-g-clear="1">None</button></div></label></div></div>
      <div class="card"><h3>Background texture</h3>${F.boolDef('Soft marble texture (light looks only)', 'theme.marble')}</div>
      <div class="card"><h3>Hero background</h3>${F.img('Background picture', 'theme.heroImage', { hint: 'Optional. Shown softly behind the hero text.' })}${F.img('Background video (direct .mp4 link)', 'theme.heroVideo', { video: true, hint: 'Optional. A direct link to a short mp4 (host it anywhere). Keep it small so the site stays fast.' })}</div>`;
    },
    anim() {
      return `<h2>Animations</h2><p class="hint">Everything is smooth by default. Turn things off to make the site lighter.</p><div class="card">${F.boolDef('Loading animation at the start', 'anim.loader')}${F.boolDef('Floating particles', 'anim.particles')}${F.boolDef('3D tilt on cards', 'anim.tilt')}${F.boolDef('Parallax (movement while scrolling)', 'anim.parallax')}${F.boolDef('Auto-rotating 3D featured ring', 'anim.ring')}${F.boolDef('Play a preview when hovering a video card (mp4 only)', 'anim.hoverPreview')}${F.sel('Animation strength', 'anim.intensity', [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']])}${F.num('Ring rotation speed', 'anim.ringSpeed', { min: 0, max: 40, hint: '0 stops it. 10 is calm.' })}</div><p class="hint">Visitors who set “reduce motion” on their phone or computer automatically get a calm version.</p>`;
    },
    hero() {
      return `<h2>Hero &amp; titles</h2><p class="hint">Put a word between *stars* to colour it with the gradient, like *cinematic*.</p><div class="card"><h3>Site</h3>${F.text('Your name', 'meta.name')}${F.text('Title', 'meta.title')}${F.text('Search description', 'meta.description', { area: true })}</div><div class="card"><h3>Hero</h3>${F.text('Small line above', 'hero.eyebrow')}${F.text('Main headline', 'hero.headline', { area: true })}${F.text('Text under headline', 'hero.sub', { area: true })}<div class="row2">${F.text('Button 1', 'hero.cta1')}${F.text('Button 2', 'hero.cta2')}</div>${F.lines('Badges', 'hero.badges')}${F.img('Hero scene picture (optional)', 'hero.scene', { hint: 'Replaces the built-in illustration of the girl at her desk. Use a picture in the same colours, ideally with a plain light background, so it blends into the page.' })}</div>`;
    },
    sections() {
      return `<h2>Sections</h2><p class="hint">Hide a section with the tick box. Use ↑ ↓ to change the order on the website.</p>` + C.sections.map((s, i) => item('sections', i, s.id.toUpperCase(), `${F.bool('Visible on the website', `sections.${i}.visible`)}${s.id === 'hero' ? '<p class="hint">Hero text is edited in “Hero &amp; titles”.</p>' : `<div class="row2">${F.text('Menu name', `sections.${i}.nav`)}${F.text('Small label', `sections.${i}.kicker`)}</div>${F.text('Heading', `sections.${i}.title`, { hint: 'Use *stars* around a word to colour it.' })}${F.text('Line under heading', `sections.${i}.sub`, { area: true })}`}`, { del: false })).join('');
    },
    projects() {
      return `<h2>Projects</h2><p class="hint">Each project is one card. Paste the video link (a YouTube link gets its thumbnail automatically) and upload a thumbnail if you want your own.</p>` + C.projects.map((p, i) => item('projects', i, p.title, `${F.text('Title', `projects.${i}.title`)}${F.sel('Format', `projects.${i}.format`, [['long', 'Long video (16:9)'], ['short', 'Short (9:16)']])}${F.sel('Category', `projects.${i}.category`, [...new Set([...(C.categories || []), p.category].filter(Boolean))])}${F.text('Short description', `projects.${i}.desc`, { area: true })}${F.img('Thumbnail', `projects.${i}.thumb`, { hint: 'Leave empty to use the YouTube thumbnail, or a coloured placeholder.' })}${F.img('Video', `projects.${i}.video`, { video: true, hint: 'Paste a YouTube or Vimeo link (or a direct .mp4 link). The popup player opens it.' })}<div class="row2">${F.bool('Show in rotating Featured ring', `projects.${i}.featured`)}${F.boolDef('Visible', `projects.${i}.visible`)}</div>`)).join('') + addBtn('projects', 'Add project');
    },
    categories() { return `<h2>Categories</h2><p class="hint">These become the filter buttons. If you rename one, update the category of its projects too.</p><div class="card">${F.lines('Categories', 'categories')}</div>`; },
    process() { return `<h2>Screen recordings</h2><p class="hint">Your working-process videos. Each one is a card; clicking it plays the video. Put the mp4 in the <b>public/videos</b> folder of your project and write <b>/videos/name.mp4</b> as the video, or paste a YouTube (unlisted) link.</p>` + C.recordings.map((p, i) => item('recordings', i, p.title, `${F.text('Title', `recordings.${i}.title`)}${F.text('Short description', `recordings.${i}.desc`, { area: true })}${F.img('Thumbnail', `recordings.${i}.thumb`, { hint: 'A screenshot from the recording. Leave empty for a coloured placeholder.' })}${F.img('Video', `recordings.${i}.video`, { video: true, hint: '/videos/name.mp4 or a YouTube / Vimeo link.' })}${F.boolDef('Visible', `recordings.${i}.visible`)}`)).join('') + addBtn('recordings', 'Add recording'); },
    skills() { return `<h2>Skills</h2><p class="hint">Shown as cards under About.</p>` + C.skills.map((s, i) => item('skills', i, s.name, `${F.text('Skill', `skills.${i}.name`)}${F.text('One line', `skills.${i}.text`, { area: true })}`)).join('') + addBtn('skills', 'Add skill'); },
    tools() { return `<h2>Tools</h2><p class="hint">The tools you use (AI video tools, editors, etc.). The Tools section appears once you add at least one.</p>` + C.tools.map((s, i) => item('tools', i, s.name, `${F.text('Tool name', `tools.${i}.name`)}${F.text('What it is used for', `tools.${i}.text`, { area: true })}`)).join('') + addBtn('tools', 'Add tool'); },
    links() { return `<h2>Links</h2><p class="hint">These become buttons in About and the “More about me” section. Write a full address (https://…) or just a page of your AI Automation portfolio like <b>#journey</b>, <b>resume.html</b>, <b>tools.html</b> (it is added to the AI Automation address set in Contact &amp; social). Leave empty for its home page.</p>` + C.links.map((s, i) => item('links', i, s.title, `${F.text('Button / card title', `links.${i}.title`)}${F.text('Short text', `links.${i}.text`, { area: true })}${F.text('Address or page', `links.${i}.path`)}${F.bool('Also show as a button in About', `links.${i}.inAbout`)}`)).join('') + addBtn('links', 'Add link'); },
    creatives() { return `<h2>Creatives</h2><p class="hint">AI images, posters and thumbnails.</p>` + C.creatives.map((c, i) => item('creatives', i, c.title, `${F.text('Title', `creatives.${i}.title`)}${F.img('Image', `creatives.${i}.image`)}${F.boolDef('Visible', `creatives.${i}.visible`)}`)).join('') + addBtn('creatives', 'Add creative'); },
    services() { return `<h2>Services</h2>` + C.services.map((s, i) => item('services', i, s.title, `${F.text('Title', `services.${i}.title`)}${F.text('Text', `services.${i}.text`, { area: true })}`)).join('') + addBtn('services', 'Add service'); },
    channels() { return `<h2>Channels</h2><p class="hint">Your YouTube (or other) channels. Leave the link empty to hide the visit button.</p>` + C.channels.map((c, i) => item('channels', i, c.name, `${F.text('Channel name', `channels.${i}.name`)}${F.text('Handle', `channels.${i}.handle`)}${F.text('Link', `channels.${i}.url`)}${F.text('Short description', `channels.${i}.desc`, { area: true })}`)).join('') + addBtn('channels', 'Add channel'); },
    about() { return `<h2>About</h2><div class="card">${F.text('Heading', 'about.title')}${F.lines('Paragraphs', 'about.paragraphs')}${F.img('Photo', 'about.image')}</div><div class="card"><h3>Numbers</h3>` + (C.about.stats || []).map((s, i) => item('about.stats', i, s.label, `<div class="row2">${F.text('Number', `about.stats.${i}.value`)}${F.text('Label', `about.stats.${i}.label`)}</div>`)).join('') + addBtn('about.stats', 'Add number') + '</div>'; },
    contact() {
      return `<h2>Contact &amp; social</h2><div class="card"><h3>Contact</h3>${F.text('Email', 'contact.email')}<div class="row2">${F.text('WhatsApp number', 'contact.whatsapp', { hint: 'With country code, e.g. 923001234567' })}${F.text('Phone', 'contact.phone')}</div>${F.text('Location', 'contact.location')}${F.text('Line above buttons', 'contact.text')}</div><div class="card"><h3>Social links</h3>${['youtube', 'instagram', 'tiktok', 'linkedin', 'facebook', 'x'].map(k => F.text(k[0].toUpperCase() + k.slice(1), 'social.' + k)).join('')}</div><div class="card"><h3>Switching</h3>${F.text('Address of your AI Automation portfolio', 'automationUrl', { hint: 'The “AI Automation” button on this site goes here.' })}</div>`;
    },
    backup() { return `<h2>Backup</h2><div class="card"><h3>Download a copy</h3><p class="hint">Saves all your content as a file.</p><button id="exp" type="button">Download backup</button></div><div class="card"><h3>Restore from a backup</h3><span class="up">Choose backup file<input type="file" id="imp" accept="application/json"></span></div><div class="card"><h3>Reset to the starter content</h3><p class="hint">Replaces everything in this editor. It only goes live when you press Save.</p><button id="rst" type="button">Reset</button></div>`; }
  };

  function renderTabs() { $('#tabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join(''); }
  function render() { renderTabs(); const sc = $('#panel').scrollTop; $('#panel').innerHTML = V[tab](); $('#panel').scrollTop = sc; }

  /* ---------- events ---------- */
  const readVal = el => { const t = el.dataset.t; if (t === 'b') return el.checked; if (t === 'n') return el.value === '' ? 0 : +el.value; if (t === 'l') return el.value.split('\n').map(x => x.trim()).filter(Boolean); return el.value; };
  document.addEventListener('input', e => {
    const el = e.target; if (el.dataset.g) {
      const g = {}; $$('[data-g]').forEach(x => { g[x.dataset.g] = x.type === 'number' ? +x.value : x.value; });
      if (el.dataset.g === 'c') useC = true; if (!useC) g.c = '';
      C.theme.gradient = gradStr(g); $('.gbar').style.background = C.theme.gradient; changed(); return;
    }
    if (!el.dataset.p) return; setp(C, el.dataset.p, readVal(el));
    if (el.dataset.c) { const sib = $$(`[data-p="${el.dataset.p}"]`).find(x => x !== el); if (sib && (el.dataset.c === '2' ? /^#[0-9a-f]{6}$/i.test(el.value) : true)) sib.value = el.value; }
    changed();
  });
  document.addEventListener('change', async e => {
    const el = e.target;
    if (el.dataset.t === 'b') { setp(C, el.dataset.p, el.checked); changed(); return; }
    if (el.dataset.t === 's' && el.tagName === 'INPUT' && /^(theme\.hero|.*(thumb|image|video))/.test(el.dataset.p || '') && !el.dataset.c) render();
    if (el.dataset.up && el.files[0]) {
      let f = el.files[0]; toast('Uploading ' + f.name + '…'); try { f = await shrink(f); } catch (err) { toast(err.message); return; }
      try { const r = await api('/api/upload', { method: 'POST', headers: { 'content-type': f.type }, body: f }); setp(C, el.dataset.up, r.url); changed(); render(); toast('Uploaded'); } catch (err) { toast(err.message); }
    }
    if (el.id === 'imp' && el.files[0]) { try { const j = JSON.parse(await el.files[0].text()); if (!Array.isArray(j.projects) || !Array.isArray(j.sections)) throw new Error('Not a portfolio backup'); C = fill(DEF, j); changed(); render(); toast('Backup loaded. Press Save to publish.'); } catch (err) { toast(err.message); } }
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; render(); return; }
    if (t.dataset.preset) { Object.assign(C.theme, PRESETS[+t.dataset.preset][1]); changed(); render(); return; }
    if (t.dataset.gClear) { useC = false; C.theme.gradient = gradStr({ ...gradParts(C.theme.gradient), c: '' }); changed(); render(); return; }
    if (t.dataset.add) { const k = t.dataset.add, arr = getp(C, k); arr.push(NEW[k]()); changed(); render(); $('#panel').scrollTop = 1e6; return; }
    if (t.dataset.act) {
      const arr = getp(C, t.dataset.l), i = +t.dataset.i, a = t.dataset.act;
      if (a === 'del') { if (!confirm('Delete this item?')) return; arr.splice(i, 1); }
      else if (a === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      else if (a === 'down' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
      changed(); render(); return;
    }
    if (t.id === 'exp') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(C, null, 2)], { type: 'application/json' })); a.download = 'video-portfolio-backup.json'; a.click(); }
    if (t.id === 'rst') { if (confirm('Replace everything in the editor with the starter content?')) { C = JSON.parse(JSON.stringify(DEF)); changed(); render(); } }
    if (t.closest('.pv-top')) { $$('.pv-top button').forEach(b => b.classList.toggle('on', b === t)); $('#pv').style.width = t.dataset.w; }
  });
  $('#pvtoggle').onclick = () => $('#pvbox').classList.toggle('open');
  $('#pv').addEventListener('load', preview);
  $('#save').onclick = async () => {
    saving = true; $('#save').disabled = true; $('#save').textContent = 'Saving…';
    try { await api('/api/content', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(C) }); saving = false; mark(false); toast('Published. Your website is updated.'); }
    catch (e) { saving = false; mark(true); toast(e.message); }
    $('#save').textContent = 'Save & publish';
  };
  $('#out').onclick = async () => { try { await api('/api/logout', { method: 'POST' }); } catch (e) { } location.reload(); };
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- start ---------- */
  async function open() {
    DEF = await (await fetch('../video/content.default.json', { cache: 'no-store' })).json();
    let cur = null; try { cur = await (await fetch('/api/content?fresh=' + Date.now(), { cache: 'no-store' })).json(); } catch (e) { }
    C = fill(DEF, cur && cur.projects ? cur : DEF);
    DEF.sections.forEach((d, i) => { if (!C.sections.some(s => s.id === d.id)) C.sections.splice(Math.min(i, C.sections.length), 0, JSON.parse(JSON.stringify(d))); });
    C.projects.forEach(p => { if (!p.format) p.format = 'long'; });
    $('#login').hidden = true; $('#app').hidden = false; render(); mark(false);
  }
  $('#lf').addEventListener('submit', async e => {
    e.preventDefault(); $('#lerr').textContent = '';
    try { await api('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) }); $('#pw').value = ''; await open(); }
    catch (err) { $('#lerr').textContent = err.message; }
  });
  (async () => { try { const s = await api('/api/session'); if (s.ok) return open(); } catch (e) { } $('#login').hidden = false; $('#pw').focus(); })();
})();
