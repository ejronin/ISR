/* Behavior for the second-pass candidate. Every page works as plain HTML first; this adds search, filters and choices. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.documentElement, data = window.ARCHIVE, ROOT = document.body.dataset.root || '';
  /* Choices last between visits where the browser allows it, and at least for this page where it does not. */
  const kept = new Map(), store = {
    get(k) { try { return localStorage.getItem(k); } catch { return kept.get(k) ?? null; } },
    set(k, v) { v === null ? kept.delete(k) : kept.set(k, v); try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* kept covers this page */ } },
  };

  /* Theme follows the device. A choice is kept only while it differs. */
  const device = matchMedia('(prefers-color-scheme: dark)'), button = $('[data-theme-button]');
  const dark = () => (store.get('r2theme') || (device.matches ? 'dark' : 'light')) === 'dark';
  const theme = () => { const t = store.get('r2theme'); t ? page.dataset.theme = t : delete page.dataset.theme; button.textContent = dark() ? 'Light' : 'Dark'; button.setAttribute('aria-label', dark() ? 'Use the light theme' : 'Use the dark theme'); };
  button.hidden = false; theme(); device.addEventListener('change', theme);
  button.addEventListener('click', () => { const next = dark() ? 'light' : 'dark'; store.set('r2theme', next === (device.matches ? 'dark' : 'light') ? null : next); theme(); });

  /* The alternative palette, for comparison only */
  const query = new URLSearchParams(location.search);
  if (query.has('palette')) store.set('r2palette', query.get('palette') === 'carbon' ? 'carbon' : null);
  if (store.get('r2palette')) page.dataset.palette = 'carbon';

  /* Some viewers block form submission, so Enter in the header search opens the Find page itself. */
  $('#q-bar')?.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); location.href = `${e.target.form.getAttribute('action')}?q=${encodeURIComponent(e.target.value.trim())}`; });

  const sheet = (label, cls) => {
    const d = document.createElement('dialog'); d.className = cls || ''; d.setAttribute('aria-label', label);
    d.innerHTML = `<div class="top"><h2>${label}</h2><button class="btn" type="button" data-close>Close</button></div>`;
    d.addEventListener('click', e => { if (e.target.closest('[data-close]')) d.close(); }); document.body.append(d); return d;
  };

  /* Contents opens over the page. Without script the link goes to contents.html. */
  const opener = $('[data-contents]'); let contents;
  if (!opener.hasAttribute('aria-current')) opener.addEventListener('click', event => {
    event.preventDefault();
    if (!contents) {
      contents = sheet('Contents');
      const parts = {}; data.documents.forEach(d => { parts[d.f] = (parts[d.f] || 0) + 1; });
      const names = ['Governance', 'Buildings', 'Collections', 'Readers', 'Accounts', 'Pictures'];
      const word = { 'none-recorded': 'none recorded', 'not-reviewed': 'not reviewed' };
      const box = document.createElement('div'); box.className = 'searchbox'; box.innerHTML = '<label class="vh" for="folder-find">Find a folder</label><input class="field" id="folder-find" type="text" placeholder="Find a folder" autocomplete="off">'; box.prepend($('.icon', $('[href$="find.html"].btn, .spine [href$="find.html"]')).cloneNode(true));
      const list = document.createElement('div'); list.className = 'contents-list';
      names.forEach((name, i) => {
        const s = document.createElement('section'); s.innerHTML = `<h3><b>${i + 1}</b>${name}</h3><ul class="folders"></ul>`;
        Object.entries(data.folders).filter(([id]) => id[0] === String(i + 1)).forEach(([id, folder]) => { const li = document.createElement('li'); li.innerHTML = `<a href="${ROOT}find.html?folder=${id}">${folder}</a><span class="n">${data.empty[id] ? word[data.empty[id]] : parts[id]}</span>`; if (data.empty[id]) li.className = 'empty'; s.lastElementChild.append(li); });
        list.append(s);
      });
      const none = document.createElement('p'); none.hidden = true; none.setAttribute('role', 'status'); none.textContent = 'No folder has that name.';
      contents.append(box, none, list);
      $('input', box).addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); let any = false; $$('section', list).forEach(s => { let n = 0; const whole = $('h3', s).textContent.toLowerCase().includes(q); $$('li', s).forEach(li => { li.hidden = !whole && !li.textContent.toLowerCase().includes(q); n += !li.hidden; }); s.hidden = !n; any ||= n > 0; }); none.hidden = any; });
    }
    contents.showModal(); $('input', contents).focus();
  });

  /* Find */
  const form = $('[data-find]');
  if (form) {
    const list = $('[data-slips]'), rows = new Map($$('.slip', list).map(li => [li.dataset.id, li])), docs = new Map(data.documents.map((d, i) => [d.id, { ...d, i }]));
    const filters = $('[data-filters]'), home = filters.parentElement, chips = $('[data-chips]'), nothing = $('[data-nothing]'), q = $('#q'), from = form.elements.from, to = form.elements.to, order = form.elements.order;
    let folder = query.get('folder'), picked = false;
    const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
    const words = s => fold(s).match(/[a-z0-9]+/g) || [];
    const bag = new Map([...docs.values()].map(d => [d.id, [[words(d.t), 5], [words(`${d.y} ${d.k} ${d.fn}`), 3], [words(d.s), 2], [words(d.b), 1]]]));
    const vocabulary = [...new Set([...bag.values()].flatMap(f => f.flatMap(([w]) => w)))].filter(w => w.length > 3);
    /* A word matches a word that starts with it, or its singular. Every word of the search must match. */
    const stem = w => w.length > 3 ? w.replace(/(es|s)$/, '') : w;
    const score = (id, terms) => { let total = 0; for (const t of terms) { let best = 0; if (id.startsWith(t.raw)) best = 9; for (const [ws, weight] of bag.get(id)) if (ws.some(w => w.startsWith(t.stem))) best = Math.max(best, weight + (ws.includes(t.raw) ? .5 : 0)); if (!best) return 0; total += best; } return total; };
    const distance = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
    const checked = n => $$(`[name="${n}"]:checked`, filters).map(i => i.value);
    const paint = (el, terms) => { const text = el.dataset.plain ??= el.textContent; el.textContent = ''; let at = 0; for (const m of text.matchAll(/[\p{L}\p{N}’']+/gu)) { if (!terms.some(t => fold(m[0]).startsWith(t.stem))) continue; el.append(text.slice(at, m.index)); const k = document.createElement('mark'); k.textContent = m[0]; el.append(k); at = m.index + m[0].length; } el.append(text.slice(at)); };
    const snippet = (d, terms) => { if (!terms.length || !d.b || terms.every(t => words(`${d.t} ${d.s}`).some(w => w.startsWith(t.stem)))) return d.s; const sentence = d.b.split(/(?<=[.?!]) /).find(s => terms.some(t => words(s).some(w => w.startsWith(t.stem)))); return sentence ? `In the text: ${sentence}` : d.s; };
    const update = () => {
      const terms = (q.value.match(/\d(?:\/\d+)+/) ? [{ raw: q.value.trim(), stem: q.value.trim() }] : words(q.value).map(w => ({ raw: w, stem: stem(w) })));
      const states = checked('state'), series = checked('series'), kinds = checked('kind'), lo = from.value, hi = to.value, all = lo === '1971' && hi === '1979';
      const hits = [];
      docs.forEach(d => { const s = terms.length ? score(d.id, terms) : 1; if (!s || states.length && !states.includes(d.g) || series.length && !series.includes(String(d.p)) || kinds.length && !kinds.includes(d.k) || folder && d.f !== folder || !all && (!d.a || d.a.slice(0, 4) > hi || d.z.slice(0, 4) < lo)) return; hits.push([d, s]); });
      if (!picked) order.value = terms.length ? 'best' : 'shelf';
      const by = { shelf: (a, b) => a[0].i - b[0].i, best: (a, b) => b[1] - a[1] || a[0].i - b[0].i, date: (a, b) => (a[0].a || '9').localeCompare(b[0].a || '9') || a[0].i - b[0].i }[order.value];
      rows.forEach(li => { li.hidden = true; });
      hits.sort(by).forEach(([d]) => { const li = rows.get(d.id); li.hidden = false; list.append(li); const says = $('.says', li); says.dataset.plain = snippet(d, terms); paint($('h2 a', li), terms); paint(says, terms); });
      list.hidden = !hits.length; nothing.hidden = !!hits.length;
      $('[data-count]').textContent = `${hits.length} ${hits.length === 1 ? 'document' : 'documents'}`;
      $$('.yearbars rect').forEach(r => r.classList.toggle('on', r.dataset.year >= lo && r.dataset.year <= hi));
      const chip = (label, undo) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = `${label} ×`; b.setAttribute('aria-label', `Remove filter: ${label}`); b.addEventListener('click', () => { undo(); update(); (chips.firstElementChild || q).focus(); }); return b; };
      const on = $$('input:checked', filters);
      chips.replaceChildren(...(folder ? [chip(`Folder: ${data.folders[folder] || folder}`, () => { folder = null; })] : []), ...on.map(i => chip(i.closest('label').children[1].textContent, () => { i.checked = false; })), ...(all ? [] : [chip(`${lo} to ${hi}`, () => { from.value = '1971'; to.value = '1979'; })]));
      $('[data-open-filters]').lastChild.textContent = chips.children.length ? `Filters (${chips.children.length})` : 'Filters';
      const near = $('[data-near]');
      if (!hits.length) {
        near.textContent = folder && data.empty[folder] && !terms.length ? (data.empty[folder] === 'none-recorded' ? 'This folder was opened and is empty. Nothing is recorded here.' : 'This folder has not been reviewed. There may be documents in it.') : 'Try fewer words, or remove a filter.';
        const lost = terms.find(t => !vocabulary.some(w => w.startsWith(t.stem)));
        const best = lost && vocabulary.map(w => [distance(lost.raw, w), w]).sort((a, b) => a[0] - b[0])[0];
        if (best && best[0] <= Math.max(1, Math.floor(lost.raw.length / 3))) { near.textContent = 'Did you mean '; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = best[1]; b.addEventListener('click', () => { q.value = fold(q.value).replace(lost.raw, best[1]); update(); q.focus(); }); near.append(b, '?'); }
      }
      const p = new URLSearchParams(); if (q.value.trim()) p.set('q', q.value.trim()); if (folder) p.set('folder', folder); [['state', states], ['series', series], ['kind', kinds]].forEach(([k, v]) => v.forEach(x => p.append(k, x))); if (!all) { p.set('from', lo); p.set('to', hi); } if (picked) p.set('order', order.value);
      try { history.replaceState(null, '', p.size ? `?${p}` : location.pathname); } catch { /* local files */ }
    };
    q.value = query.get('q') || ''; ['state', 'series', 'kind'].forEach(n => query.getAll(n).forEach(v => { const i = $$(`[name="${n}"]`, filters).find(x => x.value === v); if (i) i.checked = true; }));
    [[from, 'from'], [to, 'to']].forEach(([el, n]) => { if ([...el.options].some(o => o.value === query.get(n))) el.value = query.get(n); }); if (query.has('order')) { order.value = query.get('order'); picked = true; }
    form.addEventListener('submit', e => { e.preventDefault(); update(); });
    q.addEventListener('input', update); order.addEventListener('change', () => { picked = true; update(); });
    filters.addEventListener('change', e => { if (e.target === from && from.value > to.value) to.value = from.value; if (e.target === to && to.value < from.value) from.value = to.value; update(); });
    $('[data-clear]').addEventListener('click', () => { q.value = ''; folder = null; picked = false; $$('input:checked', filters).forEach(i => { i.checked = false; }); from.value = '1971'; to.value = '1979'; update(); q.focus(); });
    const open = $('[data-open-filters]'); open.hidden = false; let tray;
    open.addEventListener('click', () => { if (!tray) { tray = sheet('Filters', 'sheet-dialog'); const done = document.createElement('p'); done.innerHTML = '<button class="btn solid" type="button" data-close>Show the results</button>'; tray.append(done); tray.addEventListener('close', () => { home.prepend(filters); open.focus(); }); } tray.insertBefore(filters, tray.lastElementChild); tray.showModal(); });
    document.addEventListener('keydown', e => { if (e.key === '/' && !e.target.closest('input, select, dialog')) { e.preventDefault(); q.focus(); } });
    update();
  }

  /* Reader */
  const read = $('[data-read]'), tools = $('[data-tools]');
  if (read) {
    tools.hidden = false; let size = Number(store.get('r2size')) || 1; const said = $('[data-said]');
    const fit = () => { read.dataset.size = size; $('[data-size="-1"]', tools).disabled = size <= 1; $('[data-size="1"]', tools).disabled = size >= 3; }; fit();
    tools.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.size) { size = Math.max(1, Math.min(3, size + Number(b.dataset.size))); store.set('r2size', size === 1 ? null : String(size)); fit(); said.textContent = `Text size ${size} of 3`; }
      if ('notes' in b.dataset) { const show = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', show); read.classList.toggle('no-notes', !show); said.textContent = show ? 'Notes shown' : 'Notes hidden'; }
      if (b.dataset.cite) { try { await navigator.clipboard.writeText(b.dataset.cite); said.textContent = 'Copied'; } catch { said.textContent = b.dataset.cite; } }
    });
  }

  /* Timeline: a year, a part, and one chosen document */
  const when = $('[data-when]');
  if (when) {
    when.hidden = false; const svg = $('[data-time] svg'), L = +svg.dataset.left, R = +svg.dataset.right, T = +svg.dataset.top, B = +svg.dataset.bottom, marks = $$('.mark-doc', svg), picked = $('[data-picked]');
    const day = (y, m = 0) => Date.UTC(y, m, 1) / 864e5 + 719163, months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '); let year = '';
    const path = (a, b, p) => { if (p === 'day') return `M${a - 3} 0H${a + 3}V26H${a - 3}Z`; b = Math.max(b, a + 12); return `M${a + 5} 1.5H${a + 1.5}V24.5H${a + 5}M${b - 5} 1.5H${b - 1.5}V24.5H${b - 5}`; };
    const live = () => marks.filter(m => !m.classList.contains('off'));
    const draw = () => {
      const series = when.elements.series.value, a = year ? day(+year) : day(1971), b = year ? day(+year + 1) : day(1980), x = d => L + (Math.max(a, Math.min(b, d)) - a) / (b - a) * (R - L), shown = new Set();
      $('.years', svg).innerHTML = (year ? months.map((m, i) => [day(+year, i), m]) : [...Array(9)].map((_, i) => [day(1971 + i), 1971 + i])).map(([d, t]) => `<path class="grid" d="M${x(d)} ${T - 14}V${B}"/><text class="tick" x="${x(d) + 6}" y="${T - 18}">${t}</text>`).join('') + `<path class="grid" d="M${R} ${T - 14}V${B}"/>`;
      marks.forEach(m => { const { a: s, b: e, p, id } = m.dataset, off = +e <= a || +s >= b || series && id[0] !== series; m.classList.toggle('off', off); if (off) return; shown.add(id); $('.ink', m).setAttribute('d', path(x(+s), x(+e), p)); $('.doubt', m)?.setAttribute('d', `M${x(+s) + 1.5} 1.5H${Math.max(x(+e), x(+s) + 12) - 1.5}V24.5H${x(+s) + 1.5}Z`); $('.hit', m).setAttribute('d', `M${x(+s) - 8} -4H${(p === 'day' ? x(+s) : Math.max(x(+e), x(+s) + 12)) + 8}V30H${x(+s) - 8}Z`); });
      let n = 0; $$('[data-year-group]').forEach(g => { let any = 0; $$('.slip', g).forEach(li => { const none = g.dataset.yearGroup === 'none'; li.hidden = none ? !!year || !!series && li.dataset.id[0] !== series : !shown.has(li.dataset.id); any += !li.hidden; }); g.hidden = !any; n += any; });
      $('[data-when-count]').textContent = `${n} ${n === 1 ? 'document' : 'documents'}, oldest first`;
      const now = live(); marks.forEach(m => m.setAttribute('tabindex', '-1')); (now.find(m => m.classList.contains('chosen')) || now[0])?.setAttribute('tabindex', '0');
      if (!now.some(m => m.classList.contains('chosen'))) { picked.hidden = true; marks.forEach(m => m.classList.remove('chosen')); }
    };
    when.addEventListener('click', e => { const b = e.target.closest('[data-year]'); if (!b) return; year = b.dataset.year; $$('[data-year]', when).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    when.addEventListener('change', draw); when.addEventListener('submit', e => e.preventDefault());
    svg.addEventListener('click', e => { const m = e.target.closest('.mark-doc'); if (!m) return; e.preventDefault(); marks.forEach(x => { x.classList.toggle('chosen', x === m); x.setAttribute('tabindex', x === m ? '0' : '-1'); }); const copy = $(`.by-year [data-id="${m.dataset.id}"]`).cloneNode(true); copy.removeAttribute('id'); copy.hidden = false; picked.replaceChildren(copy); picked.hidden = false; });
    svg.addEventListener('keydown', e => { const m = e.target.closest('.mark-doc'); if (!m) return; const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key], lane = { ArrowDown: 1, ArrowUp: -1 }[e.key]; const now = live().sort((p, q) => p.dataset.id[0] - q.dataset.id[0] || p.dataset.a - q.dataset.a || p.dataset.id.localeCompare(q.dataset.id)); let next;
      if (step) next = now[now.indexOf(m) + step]; if (lane) { let s = +m.dataset.id[0] + lane; while (s >= 1 && s <= 6 && !next) { next = now.filter(x => +x.dataset.id[0] === s).sort((p, q) => Math.abs(p.dataset.a - m.dataset.a) - Math.abs(q.dataset.a - m.dataset.a))[0]; s += lane; } }
      if (step || lane) { e.preventDefault(); if (next) { marks.forEach(x => x.setAttribute('tabindex', x === next ? '0' : '-1')); next.focus(); } } });
    draw();
  }

  /* Accounts: read any month of the exchange chart */
  const rate = $('[data-exchange]');
  if (rate) {
    const scrub = $('[data-scrub]', rate), input = $('input', scrub), out = $('[data-out]', scrub), names = 'January February March April May June July August September October November December'.split(' '); scrub.hidden = false;
    const say = () => { const i = +input.value, [m, low, high, close] = data.exchange[i], name = `${names[+m.slice(5) - 1]} ${m.slice(0, 4)}`; const text = close ? `${name}: ${close.toFixed(2)}, between ${low.toFixed(2)} and ${high.toFixed(2)}` : `${name}: no figure`; out.textContent = text; input.setAttribute('aria-valuetext', text);
      $$('svg.exchange', rate).forEach(s => { const { l, step, t, h, max } = Object.fromEntries(Object.entries(s.dataset).map(([k, v]) => [k, +v])), x = l + (i + .5) * step; $('.cursor', s).setAttribute('d', `M${x} ${t}v${h}`); const dot = $('.dot', s); dot.setAttribute('r', close ? 5 : 0); if (close) { dot.setAttribute('cx', x); dot.setAttribute('cy', t + (1 - close / max) * h); } }); };
    input.addEventListener('input', say); say();
    $$('svg.exchange', rate).forEach(s => ['pointermove', 'pointerdown'].forEach(n => s.addEventListener(n, e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); input.value = Math.round((p.x - s.dataset.l) / s.dataset.step - .5); say(); })));
  }
})();
