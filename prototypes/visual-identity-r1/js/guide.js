/* In Brackets: behaviour. No dependencies. Every view is readable if this file never loads. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get: (a, k) => { try { return a[k]; } catch { return null; } }, set: (a, k, v) => { try { a[k] = v; } catch { /* storage may be blocked */ } } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* Paper and night */
  /* The device decides. The button is an exception that lasts only while it differs from the device. */
  const root = document.documentElement, device = matchMedia('(prefers-color-scheme: dark)'), keep = store.get(window, 'localStorage');
  if (keep?.guideTheme) root.dataset.theme = keep.guideTheme;
  const isNight = () => root.dataset.theme ? root.dataset.theme === 'dark' : device.matches;
  $$('[data-theme-toggle]').forEach(b => {
    const say = () => b.setAttribute('aria-label', isNight() ? 'Switch to paper' : 'Switch to night'); say();
    device.addEventListener('change', say);
    b.addEventListener('click', () => {
      const night = !isNight();
      if (night === device.matches) { delete root.dataset.theme; try { keep.removeItem('guideTheme'); } catch { /* storage may be blocked */ } }
      else { root.dataset.theme = night ? 'dark' : 'light'; store.set(keep ?? {}, 'guideTheme', root.dataset.theme); }
      say();
    });
  });

  /* The mark closes once per visit */
  const logo = $('.top .lockup'), session = store.get(window, 'sessionStorage');
  if (logo && !calm.matches && session && !session.guideMark) { logo.classList.add('assemble'); store.set(session, 'guideMark', '1'); }

  /* Replay control used on the motion page */
  $$('[data-replay]').forEach(b => b.addEventListener('click', () => { const t = $(b.dataset.replay); t.classList.remove('assemble'); void t.getBoundingClientRect(); t.classList.add('assemble'); }));

  const still = $('#still');
  if (still) {
    const stage = $('#reveal'), mark = $('.lockup', stage), art = $('#ascii'), last = art.textContent;
    still.checked = calm.matches; const set = () => { stage.classList.toggle('still', still.checked); mark.classList.toggle('assemble', !still.checked); }; set(); still.addEventListener('change', set);
    const apart = n => ['[=====', '[', '['.padEnd(4 + n) + '===]', '['.padEnd(7 + n) + ']', '[=='.padEnd(4 + n) + '===]'].join('\n');
    const frames = [apart(6), apart(3), apart(1), apart(0), last]; let timer;
    $('#ascii-play').addEventListener('click', () => { clearInterval(timer); if (calm.matches || still.checked) { art.textContent = last; return; } let i = 0; art.textContent = frames[0]; timer = setInterval(() => { art.textContent = frames[++i]; if (i === frames.length - 1) clearInterval(timer); }, 120); });
    const t = new URLSearchParams(location.search).get('t');           // ?t=600 freezes the reveal for screenshots
    if (t !== null) requestAnimationFrame(() => mark.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = +t; }));
  }

  /* Charts: point near a mark to read it. The table under each chart holds the same values. */
  $$('[data-readout]').forEach(out => {
    const fig = out.closest('figure'), rest = out.textContent; let on;
    const off = () => { on?.classList.remove('on'); on = null; out.textContent = rest; };
    fig.addEventListener('pointermove', ev => {
      let best = 24 ** 2, hit = null;
      for (const m of $$('[data-tip]', fig)) { const r = m.getBoundingClientRect(); if (!r.width) continue; const d = (r.x + r.width / 2 - ev.clientX) ** 2 + (r.y + r.height / 2 - ev.clientY) ** 2; if (d < best) { best = d; hit = m; } }
      if (hit === on) return; if (!hit) return off();
      on?.classList.remove('on'); on = hit; on.classList.add('on'); out.textContent = hit.dataset.tip;
    });
    fig.addEventListener('pointerleave', off);
  });

  if (!('site' in document.body.dataset)) return;

  /* One view at a time */
  const views = $$('.view'), first = views[0];
  function show(focus) {
    const id = decodeURIComponent(location.hash.slice(1)); const target = id ? document.getElementById(id) : null;
    if (id === 'content') return;
    const view = target?.closest('.view') ?? first;
    views.forEach(v => { v.hidden = v !== view; });
    $$('.index a').forEach(a => { const here = a.hash === '#' + view.id || (view.id === 'sample-document' && a.hash === '#archive'); here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    $$('.index details').forEach(d => { d.open = !!$('[aria-current]', d); });
    document.title = view.dataset.title + ': The 2026 Iran War Guide (prototype)';
    if (target && target !== view) { target.scrollIntoView(); target.focus({ preventScroll: true }); return; }
    scrollTo(0, 0); if (focus) $('h1', view).focus({ preventScroll: true });
  }
  addEventListener('hashchange', () => { closeFound(); if (dialog.open) dialog.close(); show(true); });

  /* Contents sheet */
  const dialog = $('#contents'), opener = $('.open-index');
  opener.addEventListener('click', () => dialog.showModal());
  $('[data-close]', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); if (e.target.closest('a')?.hash === location.hash) dialog.close(); });
  $('#find-small').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase(); let any = false;
    $$('details', dialog).forEach(d => { const own = $('summary', d).textContent.toLowerCase().includes(q); let hit = false;
      $$('li', d).forEach(li => { li.hidden = !(own || li.textContent.toLowerCase().includes(q)); hit ||= !li.hidden; }); d.hidden = !hit; if (q && hit) d.open = true; any ||= hit; });
    $('#none-found').hidden = any;
  });

  /* Find a page */
  const routes = JSON.parse($('#routes').textContent), find = $('#find'), found = $('#found');
  const closeFound = () => { found.hidden = true; find.value = ''; };
  find.addEventListener('input', () => {
    const q = find.value.trim().toLowerCase(); found.hidden = !q; found.replaceChildren(); if (!q) return;
    const hits = routes.filter(r => (r[0] + ' ' + r[1]).toLowerCase().includes(q)).slice(0, 7);
    for (const [label, section, id] of hits) { const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span'); a.href = '#' + id; a.textContent = label; s.textContent = section; a.append(s); li.append(a); found.append(li); }
    if (!hits.length) { const li = document.createElement('li'); li.textContent = 'No page has that name. The Archive page searches records.'; found.append(li); }
  });
  $('.find').addEventListener('keydown', e => {
    const links = $$('a', found), i = links.indexOf(document.activeElement);
    if (e.key === 'Escape') { closeFound(); find.focus(); }
    if (e.key === 'ArrowDown' && links.length) { e.preventDefault(); links[Math.min(i + 1, links.length - 1)].focus(); }
    if (e.key === 'ArrowUp' && links.length) { e.preventDefault(); i > 0 ? links[i - 1].focus() : find.focus(); }
    if (e.key === 'Enter' && document.activeElement === find && links[0]) links[0].click();
  });
  document.addEventListener('click', e => { if (!e.target.closest('.find')) found.hidden = true; });
  $('.find').addEventListener('focusout', e => { if (!$('.find').contains(e.relatedTarget)) found.hidden = true; });

  /* Archive search */
  const form = $('#filters'), rows = $$('#results > li');
  function filter() {
    const words = form.elements.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), s = form.elements.state.value; let n = 0;
    rows.forEach(r => { r.hidden = !(words.every(w => r.dataset.text.includes(w)) && (!s || r.dataset.state === s)); if (!r.hidden) n++; });
    $('#count').textContent = `${n} of ${rows.length} records`; $('#empty').hidden = n > 0;
  }
  form.addEventListener('input', filter); form.addEventListener('submit', e => e.preventDefault());
  $('#clear').addEventListener('click', () => { form.reset(); filter(); form.elements.q.focus(); });

  /* The same invented record in five states */
  const cases = {
    supported: ['The shelf list matches the catalogue for all fourteen bays.', 'Shelf ledger, entries of 4 to 9 March 1974', 'Every bay was compared and the two agree.'],
    partial: ['The shelf list matches the catalogue for eleven of fourteen bays. Three bays have no list.', 'Shelf ledger, entries of 4 to 9 March 1974', 'Eleven bays are borne out. The remaining three cannot be checked from the documents found so far.'],
    disputed: ['The shelf ledger says the catalogue stopped at bay eleven.', 'Shelf ledger, entry of 9 March 1974', 'The two documents contradict each other. Neither has been preferred.'],
    unverified: ['No independent document has been found.', 'Searched: ledgers, minutes and letters, March 1974', 'The notice is the only source, and the claimant wrote it.'],
    'none-recorded': ['The March papers were read and do not mention the catalogue.', 'Searched: ledgers, minutes and letters, March 1974', 'Nothing is recorded either way. That is different from a finding that it did not happen.']
  };
  const meet = $('.meet');
  $$('[name="case-state"]').forEach(i => i.addEventListener('change', () => {
    const [rec, src, why] = cases[i.value]; meet.dataset.state = i.value;
    $('[data-record]').textContent = rec; $('[data-record-source]').textContent = src; $('[data-verdict]').textContent = why;
    const label = i.closest('label'); $('[data-verdict-state]').replaceChildren($('svg', label).cloneNode(true), label.textContent.trim());
  }));
  show(false);
})();
