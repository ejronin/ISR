'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ia = require('../js/public-ia.js');
const publicModel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/public-current-state.json'), 'utf8'));
const hasSeq46NuclearRecord = (publicModel.datasets?.['gate3.diplomacy']?.payload?.records || [])
  .some(item => item.diplomacy_id === 'DIP-IAEA-IRAN-SAFEGUARDS-20261119');
const { assertFinalReaderHeading, expectedFinalReaderLabel, runFinalReaderTitleFixtures } = require('./public-reader-title-authority.js');

const DEBUG = process.env.ATLAS_CDP || 'http://127.0.0.1:9222';
const SITE = process.env.ATLAS_SITE || 'http://127.0.0.1:8765/';
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

runFinalReaderTitleFixtures();

class CDP {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
  }
  async open() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('CDP open timeout')), 10000);
      this.ws.onopen = () => { clearTimeout(timer); resolve(); };
      this.ws.onerror = () => reject(new Error('CDP websocket error'));
    });
    this.ws.onmessage = event => {
      const message = JSON.parse(String(event.data));
      if (!message.id || !this.pending.has(message.id)) return;
      const pending = this.pending.get(message.id);
      this.pending.delete(message.id);
      message.error ? pending.reject(new Error(message.error.message)) : pending.resolve(message.result || {});
    };
  }
  call(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const out = await this.call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (out.result && out.result.subtype === 'error') throw new Error(out.result.description || 'Runtime error');
    return out.result && out.result.value;
  }
  close() { if (this.ws) this.ws.close(); }
}

async function waitFor(cdp, expression, timeout = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      const value = await cdp.eval(expression);
      if (value) return value;
    } catch (_) { /* navigation may replace the execution context */ }
    await sleep(75);
  }
  throw new Error(`timeout: ${expression}`);
}

async function routeView(cdp) {
  return cdp.eval(`(() => ({
    routeKey: window.ATLAS_PUBLIC_STATE.routeKey,
    owner: document.querySelector('[data-page-owner]')?.dataset.pageOwner,
    h1: [...document.querySelectorAll('main h1')].map(node => node.textContent.trim()),
    publicProductVersion: document.querySelector('.public-page')?.dataset.publicProduct || '',
    machineTokens: ['CURRENT_OVERLAY','HISTORICAL_RECONCILIATION','NOT_YET_ADJUDICABLE'].filter(token => document.body.innerText.includes(token)),
    currentSecondary: document.querySelector('.context-route[aria-current="page"]')?.textContent.trim()
  }))()`);
}

async function setRoute(cdp, route) {
  await cdp.eval(`location.hash=${JSON.stringify(ia.routeHref(route.key))};true`);
  await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.routeKey === ${JSON.stringify(route.key)}`);
  return routeView(cdp);
}

async function loadDirectRoute(cdp, route) {
  await cdp.call('Page.navigate', { url: new URL(ia.routeHref(route.key), SITE).href });
  try {
    await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.status === 'ready' && window.ATLAS_PUBLIC_STATE?.routeKey === ${JSON.stringify(route.key)}`);
  } catch (error) {
    const diagnostic = await cdp.eval(`(() => ({
      hash: location.hash,
      state: window.ATLAS_PUBLIC_STATE || null,
      bootstrap: window.ATLAS_BOOTSTRAP_STATE || null,
      rootStatus: document.getElementById('atlas-root')?.dataset?.status || null,
      title: document.title,
      h1: document.querySelector('main h1, .error-state h1')?.textContent?.trim() || null,
      errorCode: document.querySelector('.error-code')?.textContent?.trim() || null
    }))()`);
    throw new Error(`${error.message}; route=${route.key}; diagnostic=${JSON.stringify(diagnostic)}`);
  }
  return routeView(cdp);
}

(async () => {
  const targets = await (await fetch(`${DEBUG}/json`)).json();
  const target = targets.find(item => item.type === 'page');
  assert(target && target.webSocketDebuggerUrl, 'Atlas browser target missing');
  const cdp = new CDP(target.webSocketDebuggerUrl);
  await cdp.open();
  try {
    await cdp.call('Runtime.enable');
    await cdp.call('Page.enable');
    await cdp.call('Network.enable');
    await cdp.call('Network.setCacheDisabled', { cacheDisabled: true });

    await cdp.call('Page.navigate', { url: `${SITE}#/military/facilities` });
    await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.status === 'ready' && window.ATLAS_PUBLIC_STATE?.routeKey === 'military.facilities'`);
    const direct = await cdp.eval(`(() => ({
      owner: document.querySelector('[data-page-owner]')?.dataset.pageOwner,
      h1: document.querySelector('main h1')?.textContent.trim(),
      navs: [...document.querySelectorAll('nav')].map(nav => nav.getAttribute('aria-label')),
      tabs: document.querySelectorAll('[role="tab"], [role="tablist"]').length,
      skipTag: document.querySelector('.skip-link')?.tagName,
      skipHref: document.querySelector('.skip-link')?.getAttribute('href'),
      scripts: performance.getEntriesByType('resource').map(entry => entry.name).filter(name => /\.js(?:[?#]|$)/.test(name)),
      oldGlobals: [
        window.ATLAS_CURRENT_UPDATE,
        window.ATLAS_CURRENT_UPDATE_20260825,
        window.ATLAS_CURRENT_UPDATE_20260825_LATE,
        window.ATLAS_CURRENT_UPDATE_20260826,
        window.ATLAS_WIKI_RECON_20260826,
        window.ATLAS_CURRENT_UPDATE_20260827
      ].some(Boolean)
    }))()`);
    assert.equal(direct.owner, 'FacilitiesPage');
    assert.equal(direct.h1, 'Bases & Infrastructure');
    assert(direct.navs.includes('Primary'));
    assert(direct.navs.includes('War navigation'));
    assert.equal(direct.tabs, 0, 'global navigation must not use tab semantics');
    assert.equal(direct.skipTag, 'BUTTON', 'skip control must not enter the hash-router namespace');
    assert.equal(direct.skipHref, null, 'skip control must not create a fragment route');
    assert.equal(direct.oldGlobals, false);
    assert(!direct.scripts.some(url => /current-update|wiki-map-reconciliation|public-housekeeping|status-identity|js\/app\.js/.test(url)), 'legacy renderer entered Phase 3 navigation');

    await cdp.eval(`document.querySelector('.skip-link').focus();true`);
    await cdp.call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
    await cdp.call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
    await waitFor(cdp, `document.activeElement === document.getElementById('main-content')`);
    const skipped = await cdp.eval(`(() => ({
      hash: location.hash,
      routeKey: window.ATLAS_PUBLIC_STATE.routeKey,
      owner: document.querySelector('[data-page-owner]')?.dataset.pageOwner,
      mainFocused: document.activeElement === document.getElementById('main-content')
    }))()`);
    assert.equal(skipped.hash, '#/war/facilities/', 'legacy alias should canonicalize after successful route qualification');
    assert.equal(skipped.routeKey, 'military.facilities');
    assert.equal(skipped.owner, 'FacilitiesPage');
    assert.equal(skipped.mainFocused, true);

    for (const route of ia.ROUTES.values()) {
      const view = await loadDirectRoute(cdp, route);
      assert.equal(view.routeKey, route.key);
      assert.equal(view.owner, route.owner, `wrong owner for ${route.key}`);
      assertFinalReaderHeading(route, view.h1, view.publicProductVersion, `heading structure failed for ${route.key}`);
      assert.deepEqual(view.machineTokens, [], `machine token exposed by ${route.key}`);
      // The visible source-linked panel is populated from the newest accepted
      // public records, so later append-only packets must not break this test
      // merely by pushing November 23 records out of the top three cards.
      const acceptedEvidenceRoutes = new Set([
        'start.overview', 'timeline.war', 'timeline.chronology',
        'hormuz.overview', 'hormuz.economy', 'hormuz.sanctions', 'hormuz.shipping',
        'hormuz.talks', 'talks.overview', 'talks.regional', 'objectives.outcomes',
        'objectives.positions', 'objectives.iran'
      ]);
      if (acceptedEvidenceRoutes.has(route.key)) {
        const cards = await cdp.eval(`(() => ({
          panel: document.querySelector('[data-recent-accepted-evidence="source-linked"]')?.dataset.acceptedRoute || '',
          ids: [...document.querySelectorAll('[data-accepted-evidence-id]')].map(n => n.dataset.acceptedEvidenceId),
          evidenceDrawerCount: document.querySelectorAll('[data-accepted-evidence-id] details').length,
          text: document.querySelector('[data-recent-accepted-evidence="source-linked"]')?.innerText || ''
        }))()`);
        assert.equal(cards.panel, route.key, `recent accepted evidence panel absent from ${route.key}`);
        assert(cards.ids.length >= 1 && cards.ids.length <= 3, `accepted records missing on ${route.key}`);
        assert.equal(new Set(cards.ids).size, cards.ids.length, `duplicate public accepted record on ${route.key}`);
        assert(cards.evidenceDrawerCount > 0, `source evidence missing from ${route.key}`);
        assert(!/full evidence-review cutoff|gaps in the intervening dates|source-linked report|await review|being added individually/i.test(cards.text),
          `internal update notation leaked into ${route.key}`);
        assert(!cards.text.includes('CORE_WARTIME_EVENT'), `machine event type leaked into ${route.key}`);
      }
      if (route.key === 'hormuz.economy') {
        const futures = await cdp.eval(`(() => ({
          date: document.querySelector('[data-recent-oil-futures]')?.dataset.recentOilFutures || '',
          hasSource: Boolean(document.querySelector('[data-recent-oil-futures] details')),
          content: document.querySelector('[data-recent-oil-futures]')?.innerText || ''
        }))()`);
        assert(/^2026-/.test(futures.date), 'dated futures comparison is missing');
        assert(futures.hasSource, 'oil futures comparison must retain source link');
        assert(/Brent/.test(futures.content) && /WTI/.test(futures.content), 'oil benchmarks must be separate');
      }
      if (hasSeq46NuclearRecord && ['talks.nuclear','talks.regional'].includes(route.key)) {
        const report = await cdp.eval(`(() => ({
          section: document.querySelector('[data-recent-accepted-evidence="source-linked"]')?.dataset.acceptedRoute || '',
          ids: [...document.querySelectorAll('[data-accepted-evidence-id]')].map(el => el.dataset.acceptedEvidenceId),
          sourceCount: document.querySelectorAll('[data-accepted-evidence-id] details').length,
        }))()`);
        assert.equal(report.section, route.key, 'qualifying November diplomacy record not shown on '+route.key);
        assert(report.sourceCount > 0, 'current nuclear/regional source links missing on '+route.key);
        if (route.key === 'talks.nuclear') {
          assert(report.ids.includes('DIP-IAEA-IRAN-SAFEGUARDS-20261119'), 'IAEA status absent from current Nuclear Talks reader');
        }
        if (route.key === 'talks.regional') {
          assert(report.ids.includes('DIP-IRAQ-JURF-SAKHAR-COMMAND-COMPROMISE-20261119'), 'Iraq regional security update absent from current Regional Diplomacy reader');
        }
      }
      if (route.hiddenNav) {
        assert.equal(view.currentSecondary, undefined, `buried route leaked into secondary navigation: ${route.key}`);
      } else {
        assert.equal(view.currentSecondary, expectedFinalReaderLabel(route, view.publicProductVersion), `secondary location not obvious for ${route.key}`);
      }
      if (route.key === 'evidence.web_of_lies') {
        await waitFor(cdp, `document.querySelector('.wol-cytoscape-host')?.dataset.graphState === 'ready'`);
        const wolGraph = await cdp.eval(`(() => {
          const host = document.querySelector('.wol-cytoscape-host');
          const rect = host?.getBoundingClientRect();
          return {
            stories: document.querySelectorAll('.wol-cytoscape-host .handover-column').length,
            unnamedStories: [...document.querySelectorAll('.wol-cytoscape-host .handover-column')].filter(node => !/Open this story/.test(node.getAttribute('aria-label') || '')).length,
            linksShown: new Set([...document.querySelectorAll('.wol-cytoscape-host .handover-stack > i')].map(node => node.dataset.edge).filter(Boolean)).size,
            status: document.querySelector('.wol-graph-status')?.textContent || '',
            nodes: document.querySelector('.wol-node-picker')?.options.length || 0,
            renderedNodes: Number(host?.dataset.graphNodes || 0),
            renderedEdges: Number(host?.dataset.graphEdges || 0),
            width: rect?.width || 0,
            height: rect?.height || 0,
            flags: document.querySelectorAll('.wol-node-flag').length,
            markers: document.querySelectorAll('.wol-node-markers').length,
            flagOrder: [...document.querySelectorAll('.wol-node-identity')].filter(node => node.querySelector('.wol-node-flag')).every(node => {
              const flag = node.querySelector('.wol-node-flag');
              const label = node.querySelector('.wol-node-identity-label');
              return Boolean(flag && label && (flag.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING));
            }),
            hallTitle: document.querySelector('.wol-hall-of-shame h2')?.textContent || '',
            crowns: [...document.querySelectorAll('.wol-hall-rank')].filter(node => /👑/.test(node.textContent || '')).length
          };
        })()`);
        assert(wolGraph.stories > 1, 'WOL connections board shows no stories');
        assert.equal(wolGraph.unnamedStories, 0, 'WOL connections board has a story without a text name');
        assert.equal(wolGraph.linksShown, wolGraph.renderedEdges, 'WOL connections board does not show every recorded link');
        assert(wolGraph.nodes > 1, 'WOL graph exposes no selectable source nodes');
        assert(wolGraph.renderedNodes >= 16, 'WOL graph did not render the compiled awardee + megaphone network (dual-role identities must remain one node)');
        assert(wolGraph.renderedEdges >= 9, 'WOL graph rendered no meaningful propagation web');
        assert(wolGraph.width > 0 && wolGraph.height >= 480, 'WOL connections board has no usable rendered area');
        assert(wolGraph.flags > 0, 'WOL rendered no receipt-backed country flag assets');
        assert.equal(wolGraph.flagOrder, true, 'WOL country flags must precede identity text consistently');
        assert(wolGraph.markers > 0, 'WOL rendered no role/authenticity markers');
        assert(/🏆 Hall of Shame/.test(wolGraph.hallTitle), 'WOL Hall of Shame trophy treatment is missing');
        assert(wolGraph.crowns > 0, 'WOL Hall of Shame king crown treatment is missing');
        assert(/Showing all \d+ stories|connected to|passed on/.test(wolGraph.status), 'WOL graph status did not initialize');

        const onRecord = await cdp.eval(`(() => [...document.querySelectorAll('.wol-on-record-account')].map(node => ({
          id: node.dataset.sourceId,
          cards: node.querySelectorAll('.wol-award-evidence-card').length,
          receipts: [...node.querySelectorAll('.wol-award-evidence-card')].map(card => card.querySelectorAll('.wol-receipt-list a').length),
          titles: node.querySelectorAll('.wol-earned-title, .wol-incident-tag').length
        })))()`);
        for (const [id, cards] of [['WOL-SRC-EUGENE-CHINEMEREM-UGURU', 2], ['WOL-SRC-ZAHARADEEN-SULEIMAN', 1]]) {
          const account = onRecord.find(row => row.id === id);
          assert(account, `${id} is not shown among accounts on record`);
          assert.equal(account.cards, cards, `${id} must show each checked claim`);
          assert(account.receipts.every(count => count >= 2), `${id} must link the post and the contrary reporting on every claim`);
          assert.equal(account.titles, 0, `${id} has no award and must not show a title`);
        }
        assert(onRecord.every(row => row.titles === 0), 'an account without the award must not carry its tag');
        assert(onRecord.every(row => row.cards < 6), 'an account with six checked claims belongs with the awardees');

        const awardeeEvidence = await cdp.eval(`(() => {
          const buttons = [...document.querySelectorAll('.wol-awardee-button')];
          const button = buttons.find(node => /Ethan Levins/i.test(node.textContent || '')) || buttons[0];
          if (!button) return { missing: true };
          button.click();
          const host = document.querySelector('.wol-awardee-evidence-host');
          const text = host?.innerText || '';
          const evidenceText = [...(host?.querySelectorAll('.wol-award-evidence-card') || [])]
            .map(node => node.textContent || '')
            .join('\\n');
          return {
            missing: false,
            pressed: button.getAttribute('aria-pressed'),
            cards: host?.querySelectorAll('.wol-award-evidence-card').length || 0,
            bullshitItems: host?.querySelectorAll('.wol-bullshit-list li').length || 0,
            receipts: host?.querySelectorAll('.wol-receipt-list a').length || 0,
            tags: [...(host?.querySelectorAll('.wol-incident-tag') || [])].map(node => node.textContent || ''),
            text,
            evidenceText
          };
        })()`);
        assert.equal(awardeeEvidence.missing, false, 'WOL exposes no Bullshitter awardee controls');
        assert.equal(awardeeEvidence.pressed, 'true', 'selected WOL awardee is not exposed to assistive technology');
        assert(awardeeEvidence.cards > 1, 'selected WOL awardee must expose the full multi-incident evidence record, not one example');
        assert(awardeeEvidence.bullshitItems > 1, 'selected WOL awardee must show a visible list of qualifying bullshit');
        assert.equal(awardeeEvidence.bullshitItems, awardeeEvidence.cards, 'visible bullshit list and claim-by-claim evidence must cover the same award record');
        assert(awardeeEvidence.receipts > 0, 'selected WOL awardee evidence exposes no public receipts');
        assert.match(awardeeEvidence.text, /Award and earned titles/);
        assert.match(awardeeEvidence.text, /earned Bullshitter because WOL documented a repeated pattern/);
        assert.doesNotMatch(awardeeEvidence.text, /award earned after \d+ cumulative qualifying/i);
        assert.match(awardeeEvidence.text, /What was bullshit/);
        assert.match(awardeeEvidence.text, /What the evidence actually supports/);
        assert.match(awardeeEvidence.evidenceText, /What this record establishes/);
        assert.match(awardeeEvidence.evidenceText, /How we checked/);
        assert.match(awardeeEvidence.evidenceText, /Sources used/);
        if (/Ethan Levins/i.test(awardeeEvidence.text)) {
          assert.match(awardeeEvidence.text, /WOL rates the documented pattern as Fake analyst/);
          assert.match(awardeeEvidence.text, /WOL rates the documented pattern as Yellow journalism/);
          assert(awardeeEvidence.tags.includes('Bullshitter'), 'award ledger incidents are missing Bullshitter tags');
          assert(awardeeEvidence.tags.includes('Fake analyst'), 'Ethan award ledger is missing Fake analyst incident tags');
          assert(awardeeEvidence.tags.includes('Yellow journalism'), 'Ethan award ledger is missing Yellow journalism incident tags');
          assert.doesNotMatch(awardeeEvidence.text, /minimum tagged|at least three distinct qualifying|at least two must document/i);
        }
        assert.doesNotMatch(awardeeEvidence.text, /does not by itself prove what the publisher privately understood/i);

        const valentiRoleEvidence = await cdp.eval(`(() => {
          const buttons = [...document.querySelectorAll('.wol-awardee-button')];
          const button = buttons.find(node => /Valenti/i.test(node.textContent || ''));
          if (!button) return { missing: true };
          button.click();
          const host = document.querySelector('.wol-awardee-evidence-host');
          const roleSection = host?.querySelector('.wol-role-failure-evidence');
          const text = host?.innerText || '';
          const roleText = [...(roleSection?.querySelectorAll('.wol-role-evidence-card') || [])]
            .map(node => node.textContent || '')
            .join('\\n');
          return {
            missing: false,
            pressed: button.getAttribute('aria-pressed'),
            titleText: text,
            roleItems: roleSection?.querySelectorAll('.wol-role-failure-list li').length || 0,
            roleCards: roleSection?.querySelectorAll('.wol-role-evidence-card').length || 0,
            bullshitterItems: host?.querySelectorAll('.wol-bullshit-list li').length || 0,
            roleTags: [...(roleSection?.querySelectorAll('.wol-incident-tag') || [])].map(node => node.textContent || ''),
            roleReceipts: roleSection?.querySelectorAll('.wol-receipt-list a').length || 0,
            roleText
          };
        })()`);
        assert.equal(valentiRoleEvidence.missing, false, 'Valenti awardee control is missing');
        assert.equal(valentiRoleEvidence.pressed, 'true', 'Valenti awardee selection is not exposed to assistive technology');
        assert.match(valentiRoleEvidence.titleText, /WOL applies the Fake historian label because/);
        assert.match(valentiRoleEvidence.titleText, /wrong events, wrong offices, wrong chronology, and materially distorted historical context/);
        assert.match(valentiRoleEvidence.titleText, /Why Fake historian/);
        assert.match(valentiRoleEvidence.titleText, /9 source-recovered historical failures support this title/);
        assert.match(valentiRoleEvidence.titleText, /These checks are separate from the Bullshitter award count below/);
        assert.equal(valentiRoleEvidence.roleItems, 9, 'Fake historian must show all nine visible historian failures');
        assert.equal(valentiRoleEvidence.roleCards, 9, 'Fake historian must expose nine claim-by-claim evidence cards');
        assert.equal(valentiRoleEvidence.bullshitterItems, 25, 'role-only historian evidence must not change Valenti Bullshitter incident count');
        assert(valentiRoleEvidence.roleReceipts >= 18, 'historian evidence must expose direct-source and contrary-history receipts');
        assert(valentiRoleEvidence.roleTags.includes('Fake historian'), 'historian evidence is missing the Fake historian tag');
        assert(valentiRoleEvidence.roleTags.includes('Historical fact error'), 'historian evidence is missing historical fact-error tags');
        assert(valentiRoleEvidence.roleTags.includes('Historical context distortion'), 'historian evidence is missing context-distortion tags');
        assert(!valentiRoleEvidence.roleTags.includes('Bullshitter'), 'role-only historian evidence must not masquerade as Bullshitter-award incidents');
        assert.match(valentiRoleEvidence.roleText, /Claim/);
        assert.match(valentiRoleEvidence.roleText, /Fact/);
        assert.match(valentiRoleEvidence.roleText, /How we checked/);
        assert.match(valentiRoleEvidence.roleText, /Sources used/);
        assert.doesNotMatch(valentiRoleEvidence.titleText, /minimum tagged|at least three distinct qualifying|minimum.*incidents/i);
      }
    }

    await setRoute(cdp, ia.ROUTES.get('evidence.information'));
    const webOfLiesDiscovery = await cdp.eval(`(() => ({
      landingLinks: [...document.querySelectorAll('main a')].filter(node => /Open Web of Lies/i.test(node.textContent || '')).map(node => node.getAttribute('href')),
      traceLinks: [...document.querySelectorAll('main a.reader-wol-trace')].map(node => node.getAttribute('href'))
    }))()`);
    assert(webOfLiesDiscovery.landingLinks.some(href => href === '#/intelligence/wol/'), 'buried Web of Lies route is not discoverable from Lie Ledger');
    assert(webOfLiesDiscovery.traceLinks.length > 0, 'Lie Ledger exposes no claim-level TRACE links');
    assert(webOfLiesDiscovery.traceLinks.every(href => /^#\/intelligence\/wol\/\?claim_family=/.test(href || '')), 'TRACE links do not resolve to claim-family Web of Lies views');
    const refreshRoute = [...ia.ROUTES.values()].at(-1);
    await setRoute(cdp, refreshRoute);
    await cdp.call('Page.reload', { ignoreCache: true });
    await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.status === 'ready' && window.ATLAS_PUBLIC_STATE?.routeKey === ${JSON.stringify(refreshRoute.key)}`);
    const refreshed = await routeView(cdp);
    assert.equal(refreshed.owner, refreshRoute.owner, 'direct route must retain its owner after refresh');
    assertFinalReaderHeading(refreshRoute, refreshed.h1, refreshed.publicProductVersion, 'direct route must retain one authoritative H1 after refresh');
    assert.equal(await cdp.eval(`document.querySelectorAll('a[href*="snapshots/"]').length`), 0, 'current public application must not link to repository-only snapshots');

    await setRoute(cdp, ia.ROUTES.get('start.overview'));
    const overview = await cdp.eval(`(() => ({
      text: document.querySelector('main')?.innerText || '',
      pathways: document.querySelectorAll('.pathway-card').length,
      latest: document.querySelectorAll('.compact-record-list .chronology-card').length,
      metrics: document.querySelectorAll('.metric-card').length
    }))()`);
    const opening = await cdp.eval(`(() => {
      const section = document.querySelector('[data-road-to-war]');
      return section ? {
        title: section.querySelector('h2')?.textContent,
        id: section.id,
        eventIds: [...section.querySelectorAll('.road-to-war-event')].map(row => row.dataset.eventId),
        drawerCount: section.querySelectorAll('.road-to-war-event .evidence-drawer').length,
        missingSourceLinks: [...section.querySelectorAll('.road-to-war-event')].filter(row => !row.querySelector('.evidence-drawer .source-link-list a[href^="https://"], .evidence-drawer .source-link-list a[href^="http://"]')).map(row => row.dataset.eventId)
      } : null;
    })()`);
    assert(opening, 'registered road-to-war chronology must render on the overview');
    assert.equal(opening.title, 'How the war started');
    assert.equal(opening.id, 'conflict-opening', 'opening section must retain its deep link');
    for (const id of ['PRE-20260130-CENTCOM-NAVIGATION-WARNING', 'PRE-20260203-IRGC-STENA-IMPERATIVE-THREAT', 'PRE-20260217-HORMUZ-RESTRICTION-ANNOUNCEMENT', 'PRE-20260219-US-NEGOTIATION-WINDOW', 'EV-20260228-001']) {
      assert(opening.eventIds.includes(id), 'road-to-war event missing: ' + id);
    }
    assert.equal(opening.drawerCount, opening.eventIds.length, 'each opening event must expose evidence');
    assert.equal(opening.eventIds.length, 20, 'full road-to-war chronology must render');
    assert.deepEqual(opening.missingSourceLinks, [], 'each event must contain a resolved external source link');
    assert.equal(new Set(opening.eventIds).size, opening.eventIds.length, 'opening chain contains a duplicate event');
    assert.match(overview.text, /Where things stand now/);
    assert.match(overview.text, /Where to go next/);
    assert.match(overview.text, /The June MOU is no longer in force; negotiations continue/);
    assert.equal(overview.pathways, 6);
    assert.equal(overview.latest, 3);
    assert(overview.metrics >= 4);

    await setRoute(cdp, ia.ROUTES.get('timeline.war'));
    await waitFor(cdp, `Boolean(document.querySelector('.timeline-map-host [data-component="MapLibreView"] .atlas-maplibre-map[data-map-state="ready"], .timeline-map-host [data-component="MapView"] .leaflet-container'))`);
    const timeline = await cdp.eval(`(() => ({
      controller: document.querySelector('[data-timeline-controller]')?.dataset.timelineController,
      clusters: document.querySelectorAll('.timeline-marker.cluster').length,
      eventMarkers: document.querySelectorAll('.timeline-marker.event').length,
      map: Boolean(document.querySelector('.timeline-map-host [data-component="MapLibreView"] .atlas-maplibre-map[data-map-state="ready"], .timeline-map-host [data-component="MapView"] .leaflet-container')),
      controls: [...document.querySelectorAll('.timeline-controls input, .timeline-controls select, .timeline-navigation button')].map(node => node.getBoundingClientRect().height),
      prewar: document.querySelector('[data-timeline-prewar]')?.dataset.timelinePrewar,
      text: document.querySelector('main')?.innerText || ''
    }))()`);
    const expectedTimelineCount = await cdp.eval(`window.ATLAS_PUBLIC_STATE.chronologyCount`);
    assert.equal(timeline.controller, 'current-state');
    assert(timeline.clusters > 0, 'broad timeline must cluster the full wartime record');
    assert.equal(timeline.eventMarkers, 0, 'full-war view should not flatten every record into individual markers');
    assert.equal(timeline.map, true, 'active timeline window must expose spatial context');
    assert(timeline.controls.every(height => height >= 44), 'timeline controls must retain 44px touch targets');
    assert.equal(timeline.prewar, 'distinct', 'prewar context must remain distinct from wartime duration');
    assert(timeline.text.includes(`All Events contains all ${expectedTimelineCount} records.`), 'timeline copy does not match the current model count');

    const narrowedTimeline = await cdp.eval(`(() => {
      const clickCluster = () => document.querySelector('.timeline-marker.cluster')?.click();
      clickCluster();
      if (!document.querySelector('.timeline-marker.event')) clickCluster();
      return {
        eventMarkers: document.querySelectorAll('.timeline-marker.event').length,
        count: document.querySelector('.timeline-navigation .filter-result-count')?.textContent || ''
      };
    })()`);
    assert(narrowedTimeline.eventMarkers > 0, 'selecting a cluster must expose individual event markers');
    assert.match(narrowedTimeline.count, /wartime record/);
    const selectedTimeline = await cdp.eval(`(() => {
      const marker = document.querySelector('.timeline-marker.event');
      marker.click();
      return {
        pressed: marker.getAttribute('aria-pressed'),
        card: Boolean(document.querySelector('.timeline-selection .chronology-card')),
        spatial: Boolean(document.querySelector('.timeline-map-host [data-component="MapLibreView"], .timeline-map-host [data-component="MapView"], .timeline-map-host .empty-state'))
      };
    })()`);
    assert.deepEqual(selectedTimeline, { pressed: 'true', card: true, spatial: true }, 'event selection must coordinate marker, record and spatial state');

    const changedModelTimeline = await cdp.eval(`(async () => {
      const model = await fetch('./data/public-current-state.json', { cache: 'no-store' }).then(response => response.json());
      model.counts.chronology_records += 1;
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-10000px;top:0;width:1024px;';
      document.body.append(host);
      const testWindow = {
        location: { hash: '#/war/timeline/' },
        history: { replaceState() {} },
        addEventListener() {},
        removeEventListener() {},
        dispatchEvent() {},
        CustomEvent: window.CustomEvent
      };
      const routeRuntime = window.AtlasPublicBoot.createRouteRuntime(model, { ia: window.AtlasPublicIA });
      const controller = window.AtlasPublicIA.mount({
        rootElement: host,
        routeRuntime,
        state: {},
        documentObject: document,
        windowObject: testWindow
      });
      const text = host.querySelector('.page-host')?.innerText || '';
      controller.destroy();
      host.remove();
      return { count: model.counts.chronology_records, text };
    })()`);
    assert(
      changedModelTimeline.text.includes(`All Events contains all ${changedModelTimeline.count} records.`),
      `timeline copy does not advance when the supplied model count changes: ${JSON.stringify(changedModelTimeline)}`
    );

    await setRoute(cdp, ia.ROUTES.get('timeline.war'));
    await cdp.eval('history.back();true');
    await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.routeKey === 'start.overview'`);
    await cdp.eval('history.forward();true');
    await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.routeKey === 'timeline.war'`);

    await setRoute(cdp, ia.ROUTES.get('start.actors'));
    const actors = await cdp.eval(`(() => ({
      hezbollahFlag: Boolean(document.querySelector('[data-actor-kind="non-state"] .actor-flag')),
      houthiFlag: Boolean(document.querySelector('[data-actor-affiliation="Houthis / Ansar Allah"] .actor-flag')),
      stateFlag: document.querySelector('[data-actor-kind="state"] .actor-flag')?.alt || '',
      qalibaf: (() => {
        const node = document.querySelector('[data-actor-name="Mohammad Baqer Qalibaf"]');
        return node && {
          entityType: node.dataset.actorEntityType,
          role: node.dataset.actorRole,
          affiliation: node.dataset.actorAffiliation,
          affiliationType: node.dataset.actorAffiliationType,
          parentState: node.dataset.actorParentState,
          flag: node.querySelector('.actor-flag')?.alt || '',
          subtitle: node.querySelector('.actor-subtitle')?.textContent || ''
        };
      })(),
      parliament: (() => {
        const node = document.querySelector('[data-actor-name="Iranian parliament"]');
        return node && {
          entityType: node.dataset.actorEntityType,
          affiliationType: node.dataset.actorAffiliationType,
          parentState: node.dataset.actorParentState,
          flag: node.querySelector('.actor-flag')?.alt || ''
        };
      })()
    }))()`);
    assert.equal(actors.hezbollahFlag, false, 'non-state actor must not receive a host-country flag');
    assert.equal(actors.houthiFlag, false, 'Houthi actor must not receive a Yemeni state flag');
    assert(actors.stateFlag, 'state actors should retain their state identity');
    assert.deepEqual(actors.qalibaf, {
      entityType: 'person',
      role: 'Parliament speaker',
      affiliation: 'Iranian parliament',
      affiliationType: 'state-institution',
      parentState: 'Iran',
      flag: 'Iran flag',
      subtitle: 'Parliament speaker · Iranian parliament'
    });
    assert.deepEqual(actors.parliament, {
      entityType: 'entity',
      affiliationType: 'state-institution',
      parentState: 'Iran',
      flag: 'Iran flag'
    });

    for (const key of ['military.campaigns', 'military.facilities', 'military.imagery', 'hormuz.overview', 'hormuz.shipping']) {
      await setRoute(cdp, ia.ROUTES.get(key));
      assert.equal(await cdp.eval(`Boolean(document.querySelector('[data-component="MapView"] .leaflet-container, [data-component="MapLibreView"] .atlas-maplibre-map'))`), true, `map-first page lacks rendered contextual map: ${key}`);
    }
    for (const key of ['talks.mou', 'objectives.outcomes', 'objectives.positions', 'evidence.method']) {
      await setRoute(cdp, ia.ROUTES.get(key));
      assert.equal(await cdp.eval(`Boolean(document.querySelector('[data-component="MapView"]'))`), false, `text-first page requires a map: ${key}`);
    }

    await setRoute(cdp, ia.ROUTES.get('military.losses'));
    const losses = await cdp.eval(`(() => {
      const method = document.querySelector('.casualty-method');
      if (method) method.open = true;
      return document.querySelector('main')?.innerText || '';
    })()`);
    assert.match(losses, /18\s+Total military dead/);
    assert.match(losses, /757\s+Wounded in action/i);
    assert.match(losses, /1\s+Missing in action/i);
    assert.match(losses, /2,008\s+military-death subtotal/);
    const expectedMaterialLossRecords = await cdp.eval(`fetch('./data/public-current-state.json', { cache: 'no-store' }).then(response => response.json()).then(model => model.counts.material_loss_records)`);
    assert.match(losses, new RegExp(`${expectedMaterialLossRecords}\\s+loss records`));
    assert(!/\b\d[\d,]*\s+total casualties\b/i.test(losses), 'loss page displays an invalid unique-person grand total');
    assert.match(losses, /does not add dead\s*\+\s*wounded\s*\+\s*missing/i, 'loss page omits the anti-double-counting warning');

    await setRoute(cdp, ia.ROUTES.get('talks.mou'));
    const mou = await cdp.eval(`document.querySelector('main')?.innerText || ''`);
    for (const heading of ['What each side wanted', 'What the MOU actually did', 'What the agreement required', 'What happened afterward', 'Where it stands now', 'How it still shapes current talks', 'Read the agreement clause by clause']) assert(mou.includes(heading), `MOU presentation section missing: ${heading}`);
    assert.match(mou, /Read all 14 clauses/);
    assert.match(mou, /The June MOU no longer controls what either side has to do/);
    assert(!/currently binding/i.test(mou), 'MOU page implies the expired instrument remains binding');

    await setRoute(cdp, ia.ROUTES.get('objectives.iran'));
    const positions = await cdp.eval(`document.querySelector('main')?.innerText || ''`);
    assert.match(positions, /What Iran said/);
    assert.match(positions, /What happened/);
    assert.match(positions, /What Iran said or did later/);
    assert.match(positions, /Finding/i);

    await setRoute(cdp, ia.ROUTES.get('evidence.claims'));
    const evidence = await cdp.eval(`(() => ({
      claims: document.querySelectorAll('.claim-case').length,
      support: document.querySelectorAll('.support-column').length,
      contrary: document.querySelectorAll('.contrary-column').length,
      sourceLinks: [...document.querySelectorAll('.evidence-drawer a')].filter(link => /^https?:/.test(link.href)).length,
      recordLinks: [...document.querySelectorAll('.record-reference-list a')].every(link => link.getAttribute('href')?.startsWith('#/war/events/?event=')),
      text: document.querySelector('main')?.innerText || ''
    }))()`);
    const expectedClaimCount = await cdp.eval(`fetch('./data/public-current-state.json', { cache: 'no-store' })
      .then(response => response.json())
      .then(model => model.datasets['current.claims'].payload.claims.length)`);
    assert.equal(evidence.claims, expectedClaimCount, 'claim page must render every current claim record');
    assert.equal(evidence.support, expectedClaimCount, 'claim page must retain one support column per current claim');
    assert.equal(evidence.contrary, expectedClaimCount, 'claim page must retain one contrary column per current claim');
    assert(evidence.sourceLinks > 0, 'claim evidence drawers do not resolve source links');
    assert.equal(evidence.recordLinks, true, 'claim evidence drawer contains an unresolved internal record link');
    assert.match(evidence.text, /False — causation not supported/i);

    await setRoute(cdp, ia.ROUTES.get('evidence.sources'));
    const sourceVariants = await cdp.eval(`document.querySelectorAll('.source-variants').length`);
    assert(sourceVariants > 0, 'provenance-scoped source variants are not exposed');

    for (const width of [320, 390]) {
      await cdp.call('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: true });
      await setRoute(cdp, ia.ROUTES.get('evidence.method'));
      const mobile = await cdp.eval(`(() => {
        const primary = document.querySelector('.primary-nav');
        const context = document.querySelector('.context-nav');
        const link = primary?.querySelector('a');
        link?.focus();
        return {
          width: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          primaryVisible: Boolean(primary && getComputedStyle(primary).display !== 'none'),
          contextVisible: Boolean(context && getComputedStyle(context).display !== 'none'),
          focusedLink: document.activeElement === link,
          touchTarget: link?.getBoundingClientRect().height || 0,
          primaryCurrent: primary?.querySelector('a[aria-current="page"]')?.textContent.trim(),
          secondaryCurrent: context?.querySelector('.context-route[aria-current="page"]')?.textContent.trim()
        };
      })()`);
      assert.equal(mobile.primaryVisible, true, `primary rail hidden at ${width}px`);
      assert.equal(mobile.contextVisible, true, `context rail hidden at ${width}px`);
      assert(mobile.scrollWidth <= mobile.width, `page-level horizontal overflow at ${width}px`);
      assert.equal(mobile.focusedLink, true, `mobile primary navigation link not keyboard focusable at ${width}px`);
      assert(mobile.touchTarget >= 44, `mobile primary navigation target below 44px at ${width}px`);
      assert.equal(mobile.primaryCurrent, 'Sources');
      assert.equal(mobile.secondaryCurrent, 'Methodology');

      await setRoute(cdp, ia.ROUTES.get('evidence.claims'));
      const mobileTargets = await cdp.eval(`(() => ({
        skip: document.querySelector('.skip-link')?.getBoundingClientRect().height || 0,
        drawers: [...document.querySelectorAll('.evidence-drawer summary')].map(summary => summary.getBoundingClientRect().height),
        scrollWidth: document.documentElement.scrollWidth,
        width: document.documentElement.clientWidth
      }))()`);
      assert(mobileTargets.skip >= 44, `skip target below 44px at ${width}px`);
      assert(mobileTargets.drawers.length > 0 && mobileTargets.drawers.every(height => height >= 44), `evidence disclosure target below 44px at ${width}px`);
      assert(mobileTargets.scrollWidth <= mobileTargets.width, `claim page has page-level horizontal overflow at ${width}px`);
    }
    await cdp.call('Emulation.clearDeviceMetricsOverride');

    console.log('browser public IA smoke: PASS — 25 direct artifact entries plus refresh, skip-link route isolation, actor affiliation/role identity, back/forward, legacy isolation, contextual map boundary, semantic navigation, and always-visible 320/390px mobile navigation accessibility verified');
  } finally {
    cdp.close();
  }
})().catch(error => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
