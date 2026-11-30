'use strict';
const assert = require('node:assert/strict');

const DEBUG = process.env.ATLAS_CDP || 'http://127.0.0.1:9222';
const SITE = process.env.ATLAS_SITE || 'http://127.0.0.1:8765/';
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

class CDP {
  constructor(url) { this.url = url; this.id = 0; this.pending = new Map(); }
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
      const pending = this.pending.get(message.id); this.pending.delete(message.id);
      message.error ? pending.reject(new Error(message.error.message)) : pending.resolve(message.result || {});
    };
  }
  call(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  async eval(expression) {
    const output = await this.call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (output.result && output.result.subtype === 'error') throw new Error(output.result.description || 'Runtime error');
    return output.result && output.result.value;
  }
  close() { if (this.ws) this.ws.close(); }
}

async function waitFor(cdp, expression, timeout = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try { if (await cdp.eval(expression)) return; } catch (_) { /* navigation can replace the context */ }
    await sleep(100);
  }
  throw new Error(`timeout: ${expression}`);
}

async function setRoute(cdp, key) {
  await cdp.eval(`location.hash = window.AtlasPublicIA.routeHref(${JSON.stringify(key)}); true`);
  await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.routeKey === ${JSON.stringify(key)}`);
}

const PRESERVED_FACILITY_IDS = [
  'US-NSA-BHR', 'US-ARIFJAN', 'US-ALISALEM', 'US-BUEHRING', 'US-SHUAIBA-TOC', 'US-CAMPDOHA',
  'US-BUBIYAN', 'US-ALDHAFRA', 'US-JEBELALI', 'US-ERBIL', 'US-AINASAD', 'US-PRINCESULTAN',
  'US-MUWAFFAQ', 'US-INCIRLIK', 'US-ISA', 'US-RMELAN', 'US-QASRAK', 'US-TANF'
];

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
    await cdp.call('Page.navigate', { url: `${SITE}?phase6=map-${Date.now()}#/hormuz/overview` });
    await waitFor(cdp, `window.ATLAS_PUBLIC_STATE?.status === 'ready'`);
    await waitFor(cdp, `(() => {
      const view = document.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
      return view?.dataset.component === 'MapLibreView'
        ? view.querySelector('.atlas-maplibre-map')?.dataset.mapState === 'ready'
        : Boolean(view?.querySelector('.leaflet-container'));
    })()`);

    const local = await cdp.eval(`(() => {
      const view = document.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
      const maplibre = view?.dataset.component === 'MapLibreView';
      const map = maplibre ? view?._atlasMapLibre : null;
      const referenceBoundaryIds = ['guide-boundary-context', 'guide-boundary-regional', 'guide-boundary-hormuz'];
      const referenceFillIds = ['guide-land-context', 'guide-land-regional', 'guide-land-hormuz'];
      return {
        leaflet: window.L?.version,
        renderer: view?.dataset.mapRenderer || '',
        role: window.ATLAS_REFERENCE_GEOGRAPHY?.artifact_role,
        version: window.ATLAS_REFERENCE_GEOGRAPHY?.metadata?.version,
        layers: [...new Set(window.ATLAS_REFERENCE_GEOGRAPHY?.features.map(item => item.properties.layer))],
        map: maplibre
          ? view.querySelector('.atlas-maplibre-map')?.dataset.mapState === 'ready'
          : Boolean(view?.querySelector('.atlas-leaflet-map.leaflet-container')),
        coastPaths: maplibre
          ? referenceBoundaryIds.filter(id => map?.getLayer(id)).length
          : document.querySelectorAll('.leaflet-atlas-reference-pane path').length,
        filledLand: maplibre
          ? referenceFillIds.every(id => map?.getLayer(id)) && Number(map?.getPaintProperty('guide-land-context', 'fill-opacity')) > .5
          : [...document.querySelectorAll('.leaflet-atlas-reference-pane path')].some(path => { const style = getComputedStyle(path); return style.fill !== 'none' && Number.parseFloat(style.fillOpacity || '0') > .5; }),
        referenceLayers: view?.dataset.mapReferenceLayers || '',
        labels: [...document.querySelectorAll('.guide-map-label, .reference-map-label')].filter(node => !node.hidden).map(node => node.textContent.trim()),
        external: performance.getEntriesByType('resource').map(item => item.name).filter(url => new URL(url).origin !== location.origin)
      };
    })()`);
    assert.equal(local.leaflet, '1.9.4');
    assert.equal(local.role, 'PRESENTATION_REFERENCE_GEOGRAPHY');
    assert.equal(local.version, '5.1.1');
    assert.deepEqual(new Set(local.layers), new Set(['western_context_110m', 'regional_50m', 'hormuz_10m']));
    assert.equal(local.map, true);
    assert(local.coastPaths >= 3, 'Hormuz map lacks the signed context/regional/local reference boundaries');
    assert.equal(local.filledLand, true, 'reference geography renders only outlines instead of visible land masses');
    assert.match(local.referenceLayers, /western_context_110m/, 'wide Hormuz context map does not include western land context');
    assert(local.labels.some(label => /Strait of Hormuz/.test(label)), 'Hormuz reference label is missing');
    assert.deepEqual(local.external, [], `current map made an external runtime request: ${JSON.stringify(local.external)}`);

    await setRoute(cdp, 'hormuz.shipping');
    await waitFor(cdp, `(() => {
      const view = document.querySelector('[data-component="MapView"], [data-component="MapLibreView"]');
      return view?.dataset.component === 'MapLibreView'
        ? view.querySelector('.atlas-maplibre-map')?.dataset.mapState === 'ready'
        : Boolean(view?.querySelector('.leaflet-container'));
    })()`);
    const shipping = await cdp.eval(`(() => {
      const button = document.querySelector('.map-route-button');
      const routeMap = button?.closest('[data-component="MapView"], [data-component="MapLibreView"]');
      button?.click();
      const maplibre = routeMap?.dataset.component === 'MapLibreView';
      return {
        renderer: routeMap?.dataset.mapRenderer || '',
        routeButtons: document.querySelectorAll('.map-route-button').length,
        routes: maplibre ? Number(routeMap?.dataset.mapRouteCount || 0) : document.querySelectorAll('.leaflet-atlas-routes-pane path').length,
        flow: maplibre ? Boolean(routeMap?._atlasMapLibre?.getLayer('guide-route-flow')) : document.querySelectorAll('.route-flow-marker').length >= 1,
        card: routeMap?.querySelector('.map-selection-card')?.innerText || '',
        drawer: Boolean(routeMap?.querySelector('.map-selection-card details[data-component="SharedEvidenceDrawer"]')),
        equivalent: routeMap?.querySelector('[data-phase6-map-equivalent]')?.textContent || ''
      };
    })()`);
    assert(shipping.routeButtons >= 1 && shipping.routes >= 1 && shipping.flow, `stored maritime route did not render with its route controls and flow marker: ${JSON.stringify(shipping)}`);
    assert.match(shipping.card, /Schematic reference route/i);
    assert.match(shipping.card, /not live (?:vessel )?tracking/i);
    assert.equal(shipping.drawer, true, 'route card does not use the shared evidence drawer');
    assert.match(shipping.equivalent, /schematic reference route/i);
    await cdp.call('Emulation.setEmulatedMedia', { media: 'screen', features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const movingFlow = await cdp.eval(`(() => {
      const leaf = document.querySelector('.route-flow-marker');
      if (leaf) return getComputedStyle(leaf).animationName !== 'none';
      return false;
    })()`);
    assert.equal(movingFlow, false, 'reduced-motion mode retains route animation');
    await cdp.call('Emulation.setEmulatedMedia', { media: 'screen', features: [] });

    await setRoute(cdp, 'military.facilities');
    const facilityParity = await cdp.eval(`(() => ({
      ids: [...document.querySelectorAll('[data-facility-id]')].map(node => node.dataset.facilityId),
      auditDetails: document.querySelectorAll('.facility-claim-audit[data-facility-audit-id]').length,
      sourceLinks: [...document.querySelectorAll('[data-facility-id] .evidence-drawer a')].filter(link => /^https?:/.test(link.href)).length,
      page: document.querySelector('main')?.innerText || ''
    }))()`);
    const facilityOccurrenceCounts = facilityParity.ids.reduce((counts, facilityId) => counts.set(facilityId, (counts.get(facilityId) || 0) + 1), new Map());
    assert(facilityOccurrenceCounts.size >= 23, 'generated live facility cards dropped preserved baseline coverage');
    assert([...facilityOccurrenceCounts.values()].every(count => count === 2), 'each generated facility must retain its two legitimate linked card references without extra duplicates');
    assert(PRESERVED_FACILITY_IDS.every(facilityId => facilityParity.ids.includes(facilityId)), 'a preserved facility is not publicly reachable');
    assert.equal(facilityParity.auditDetails, 4, 'facility-linked claim audits are not reachable from facility cards');
    assert(facilityParity.sourceLinks > 0, 'restored facility cards do not expose source links');
    assert.match(facilityParity.page, /Map markers show the facility’s general location, not the exact point of impact/i);

    await setRoute(cdp, 'military.imagery');
    await waitFor(cdp, `(() => {
      const view = document.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
      return view?.dataset.component === 'MapLibreView'
        ? view.querySelector('.atlas-maplibre-map')?.dataset.mapState === 'ready'
        : Boolean(view?.querySelector('.leaflet-container'));
    })()`);
    const baselineBda = await cdp.eval(`(() => {
      const view = document.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
      const maplibre = view?.dataset.component === 'MapLibreView';
      return {
        renderer: view?.dataset.mapRenderer || '',
        buttons: document.querySelectorAll('.map-imagery-button').length,
        overlays: maplibre ? Number(view?.dataset.mapImageryOverlayCount || 0) : document.querySelectorAll('img.leaflet-image-layer').length,
        footprints: maplibre ? Number(view?.dataset.mapImageryFootprintCount || 0) : document.querySelectorAll('.leaflet-atlas-imagery-pane path').length,
        points: maplibre ? Number(view?.dataset.mapPointCount || 0) : document.querySelectorAll('.evidence-map-marker').length,
        damageObservationIds: [...document.querySelectorAll('[data-damage-observation-id]')].map(node => node.dataset.damageObservationId),
        facilityAuditCards: document.querySelectorAll('article[data-facility-audit-id]').length,
        facilityAuditDetails: document.querySelectorAll('article[data-facility-audit-id] .facility-claim-audit').length,
        evidenceLinks: [...document.querySelectorAll('[data-damage-observation-id] .evidence-drawer a, article[data-facility-audit-id] .evidence-drawer a')].filter(link => /^https?:/.test(link.href)).length,
        auditText: [...document.querySelectorAll('article[data-facility-audit-id] .facility-claim-audit')].map(node => node.textContent || '').join(' '),
        text: document.querySelector('[data-phase6-map-equivalent]')?.innerText || '',
        page: document.querySelector('main')?.innerText || ''
      };
    })()`);
    assert(baselineBda.buttons >= 1, 'baseline BDA records lack a keyboard imagery selector');
    assert.equal(baselineBda.overlays, 0, 'approximate baseline imagery was stretched into an unsupported image overlay');
    assert(baselineBda.points >= 1, 'location-linked baseline imagery lacks canonical markers');
    assert.match(baselineBda.page, /source material is linked in the record/i);
    assert.doesNotMatch(baselineBda.page, /precise image footprint|Tier [A-D]|georeferenced image overlay/i);
    assert.equal(new Set(baselineBda.damageObservationIds).size, 9, 'forensic damage observations are not publicly reachable');
    assert.equal(baselineBda.facilityAuditCards, 4, 'facility claim audits lack a visible imagery consumer');
    assert.equal(baselineBda.facilityAuditDetails, 4, 'facility claim-audit propositions are not exposed');
    assert(baselineBda.evidenceLinks > 0, 'damage observations or facility audits lost source provenance');
    assert.match(baselineBda.page, /A physical damage observation records what imagery or reporting shows/i);
    assert.match(baselineBda.page, /Fath Air Base, Karaj/i);
    assert.match(baselineBda.auditText, /Confirmed.*Was Al Udeid struck/is);
    assert.match(baselineBda.auditText, /Unresolved.*permanently destroyed beyond repair/is);

    const propagation = await cdp.eval(`(async () => {
      const model = await fetch('./data/public-current-state.json', { cache: 'no-store' }).then(response => response.json());
      const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+Av0mAAAAAElFTkSuQmCC';
      const sourceId = 'SRC-PHASE6-FUTURE';
      const locationId = 'LOC-PHASE6-FUTURE';
      const eventId = 'EV-PHASE6-FUTURE';
      const source = structuredClone(model.sources.records[0]);
      source.source_id = sourceId;
      source.record = { ...source.record, source_id: sourceId, title: 'Future imagery evidence source', url: 'https://example.test/future-imagery', records_supported: [eventId] };
      source.registry = { ...source.registry, source_id: sourceId, title: source.record.title, url: source.record.url, records_supported: [eventId] };
      source.variants = source.variants.map((variant, index) => ({ ...variant, variant_key: 'phase6:' + sourceId + ':' + index, record: { ...variant.record, ...source.record } }));
      model.sources.records.push(source);
      const location = structuredClone(model.entities.locations.find(item => Number.isFinite(item.record.latitude) && Number.isFinite(item.record.longitude)));
      location.location_id = locationId;
      location.record = { ...location.record, location_id: locationId, canonical_name: 'Future accepted imagery location', latitude: 26.51, longitude: 56.24, coordinate_precision: 'precise' };
      model.entities.locations.push(location);
      const future = structuredClone(model.chronology[0]);
      future.event_id = eventId; future.location_ids = [locationId]; future.source_ids = [sourceId]; future.source_references = [{ source_id: sourceId, variant_key: 'phase6:' + sourceId + ':0' }];
      future.timeline = { ...future.timeline, event_id: eventId, date: '2099-02-03', day: '2099-02-03', month: '2099-02', year: 2099, summary: 'Future accepted imagery evidence fixture', source_ids: [sourceId] };
      future.event = { ...future.event, event_id: eventId, event_date: '2099-02-03', first_reported: '2099-02-04', summary: 'Future accepted imagery evidence fixture', location_ids: [locationId], source_ids: [sourceId], evidence_status: 'SUPPORTED_WITH_LIMITATIONS', disputed_by: ['Recorded opposing party'], imagery: [{
        imagery_type: 'Satellite damage review', image_url: tinyPng, georeferenced_bounds: [[26.48, 56.20], [26.54, 56.28]], geolocation_reliable: true, geolocation_precision: 'precise', source_ids: [sourceId], limitations: 'Future accepted imagery limitation fixture'
      }, {
        imagery_type: 'Follow-up area-linked image', image_url: tinyPng, geolocation_reliable: true, geolocation_precision: 'area only', source_ids: [sourceId], limitations: 'Precise footprint not supplied.'
      }] };
      future.revisions = [{ known_at: '2099-02-05T12:00:00-04:00', change: 'Later accepted imagery metadata' }];
      model.chronology.push(future); model.counts.chronology_records += 1;

      const generalLocationId = 'LOC-PHASE6-GENERAL-AREA';
      const generalEventId = 'EV-PHASE6-GENERAL-AREA';
      const generalLocation = structuredClone(location);
      generalLocation.location_id = generalLocationId;
      generalLocation.record = { ...generalLocation.record, location_id: generalLocationId, canonical_name: 'Future supported Bandar Abbas general area', latitude: 27.18, longitude: 56.27, coordinate_precision: 'GENERAL_AREA' };
      model.entities.locations.push(generalLocation);
      const generalArea = structuredClone(future);
      generalArea.event_id = generalEventId; generalArea.location_ids = [generalLocationId];
      generalArea.timeline = { ...generalArea.timeline, event_id: generalEventId, summary: 'Future general-area imagery fixture' };
      generalArea.event = { ...generalArea.event, event_id: generalEventId, summary: 'Future general-area imagery fixture', location_ids: [generalLocationId], imagery: {
        imagery_type: 'General-area news imagery', image_url: tinyPng, geolocation_reliable: true, geolocation_precision: 'general area', source_ids: [sourceId], limitations: 'Associated only with the supported general area; precise footprint unavailable.'
      } };
      model.chronology.push(generalArea); model.counts.chronology_records += 1;

      const located = model.entities.locations.find(item => Number.isFinite(item.record.latitude) && Number.isFinite(item.record.longitude) && model.chronology.some(event => (event.location_ids || []).includes(item.location_id)) && item.location_id !== locationId);
      const retrofit = model.chronology.find(event => (event.location_ids || []).includes(located.location_id));
      const retrofitSourceId = retrofit.source_ids[0];
      const retrofitSource = model.sources.records.find(item => item.source_id === retrofitSourceId);
      located.record = { ...located.record, canonical_name: 'Refined retrofit location', latitude: 27.125, longitude: 55.875, coordinate_precision: 'refined footprint' };
      retrofit.timeline = { ...retrofit.timeline, summary: 'Retrofit accepted imagery evidence fixture' };
      retrofit.event = { ...retrofit.event, summary: 'Retrofit accepted imagery evidence fixture', evidence_status: 'DISPUTED', disputed_by: ['Later reviewed reporting'], imagery: {
        imagery_type: 'Retrofitted historical footprint', footprint: [[27.08, 55.82], [27.16, 55.82], [27.16, 55.93], [27.08, 55.93]], geolocation_reliable: true, geolocation_precision: 'refined footprint', source_ids: [retrofitSourceId], limitations: 'Image corners remain unavailable; accepted footprint only.'
      } };
      retrofit.revisions = [...(retrofit.revisions || []), { known_at: '2099-03-01T09:30:00-04:00', change: 'Accepted retrofit location and evidence status' }];
      if (retrofitSource) {
        retrofitSource.record = { ...retrofitSource.record, title: 'Updated retrofit source metadata' };
        retrofitSource.registry = { ...retrofitSource.registry, title: 'Updated retrofit source metadata' };
        retrofitSource.variants = retrofitSource.variants.map(variant => ({ ...variant, record: { ...variant.record, title: 'Updated retrofit source metadata' } }));
      }

      const runtime = window.AtlasPublicBoot.createRouteRuntime(model, { ia: window.AtlasPublicIA });
      const render = (key, query) => {
        const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-12000px;top:0;width:1100px;'; document.body.append(host);
        const fakeWindow = { location: { hash: window.AtlasPublicIA.routeHref(key) }, history: { replaceState() {} }, addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, CustomEvent: window.CustomEvent };
        const controller = window.AtlasPublicIA.mount({ rootElement: host, routeRuntime: runtime, state: {}, documentObject: document, windowObject: fakeWindow });
        const unfilteredSourceCount = host.querySelector('.source-controls .filter-result-count')?.textContent || '';
        const search = host.querySelector('.source-controls input');
        if (search && query) { search.value = query; search.dispatchEvent(new Event('input', { bubbles: true })); }
        const chronologySearch = host.querySelector('.chronology-controls input');
        if (chronologySearch && query) { chronologySearch.value = query; chronologySearch.dispatchEvent(new Event('input', { bubbles: true })); }
        const sourceCards = [...host.querySelectorAll('[data-source-id]')];
        const matchedSource = query ? sourceCards.find(node => node.dataset.sourceId === query) : null;
        let sourcePath = null;
        if (matchedSource) {
          const family = matchedSource.closest('.source-family');
          const origin = matchedSource.closest('.source-origin');
          const outlet = matchedSource.closest('details.source-outlet');
          const summary = outlet?.querySelector(':scope > summary');
          const summaryVisible = Boolean(summary && summary.getClientRects().length && getComputedStyle(summary).display !== 'none' && getComputedStyle(summary).visibility !== 'hidden');
          summary?.focus();
          const summaryFocusable = document.activeElement === summary;
          summary?.click();
          const revealed = Boolean(outlet?.open && matchedSource.getClientRects().length && getComputedStyle(matchedSource).display !== 'none' && getComputedStyle(matchedSource).visibility !== 'hidden');
          sourcePath = {
            count: host.querySelector('.source-controls .filter-result-count')?.textContent || '',
            unfilteredCount: unfilteredSourceCount,
            familyHidden: Boolean(family?.hidden),
            originHidden: Boolean(origin?.hidden),
            outletHidden: Boolean(outlet?.hidden),
            summaryText: summary?.innerText || '',
            summaryVisible,
            summaryFocusable,
            revealed
          };
        }
        const mapView = host.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
        const maplibre = mapView?.dataset.component === 'MapLibreView';
        const result = {
          text: host.innerText,
          allText: host.textContent,
          html: host.innerHTML,
          sourceIds: sourceCards.map(node => node.dataset.sourceId),
          sourcePath,
          overlays: maplibre ? Number(mapView?.dataset.mapImageryOverlayCount || 0) : host.querySelectorAll('img.leaflet-image-layer').length,
          footprints: maplibre ? Number(mapView?.dataset.mapImageryFootprintCount || 0) : host.querySelectorAll('.leaflet-atlas-imagery-pane path').length,
          imageryButtons: [...host.querySelectorAll('.map-imagery-button')].map(button => button.textContent),
          equivalent: host.querySelector('[data-phase6-map-equivalent]')?.textContent || '',
          drawers: host.querySelectorAll('details[data-component="SharedEvidenceDrawer"]').length
        };
        controller.destroy(); host.remove(); return result;
      };
      const generalDescriptor = window.AtlasPublicIA.MapView.imageryDescriptor({ ...generalArea.event.imagery, location_id: generalLocationId }, { resolve: id => id === generalLocationId ? { latitude: 27.18, longitude: 56.27, label: 'Future supported Bandar Abbas general area', precision: 'General area' } : null }, []);
      return { timeline: render('timeline.chronology'), retrofitTimeline: render('timeline.chronology', retrofit.event_id), imagery: render('military.imagery'), sources: render('evidence.sources', sourceId), retrofitSources: render('evidence.sources', retrofitSourceId), generalTier: generalDescriptor.tier, generalBounds: generalDescriptor.bounds, generalFootprint: generalDescriptor.footprint, eventId, sourceId, retrofitSourceId };
    })()`);
    assert.match(propagation.timeline.text, /Future accepted imagery evidence fixture/);
    assert.match(propagation.timeline.allText, /Future imagery evidence source/);
    assert.match(propagation.timeline.text, /Supported With Limitations/i);
    assert.match(propagation.imagery.text, /Future accepted imagery evidence fixture/);
    assert(propagation.imagery.overlays >= 1, 'new reliable bounds did not produce a generic image overlay');
    assert(propagation.imagery.imageryButtons.some(label => /Satellite damage review/.test(label)) && propagation.imagery.imageryButtons.some(label => /Follow-up area-linked image/.test(label)), 'multiple imagery items at one accepted location are not distinguishable');
    assert.match(propagation.imagery.equivalent, /Future accepted imagery location/);
    assert.match(propagation.imagery.text, /Future general-area imagery fixture/);
    assert.match(propagation.imagery.equivalent, /Future supported Bandar Abbas general area/);
    assert.match(propagation.imagery.equivalent, /General Area/i);
    assert.match(propagation.imagery.equivalent, /location confirmed; source links available/i);
    assert.doesNotMatch(propagation.imagery.equivalent, /precise footprint unavailable|Tier [A-D]|georeferenced image overlay/i);
    assert.equal(propagation.generalTier, 'C', 'future general-area imagery did not remain Tier C');
    assert.equal(propagation.generalBounds, null, 'future general-area imagery invented rectangular bounds');
    assert.equal(propagation.generalFootprint, null, 'future general-area imagery invented a footprint');
    assert(propagation.imagery.drawers >= 1, 'new imagery record did not retain shared evidence actions');
    for (const path of [propagation.sources.sourcePath, propagation.retrofitSources.sourcePath]) {
      const unfiltered = path?.unfilteredCount?.match(/^([\d,]+) of ([\d,]+) sources shown$/i);
      const filtered = path?.count?.match(/^1 of ([\d,]+) sources shown$/i);
      assert(unfiltered && filtered, 'source count must retain its total across filtering');
      assert.equal(unfiltered[1].replaceAll(',', ''), unfiltered[2].replaceAll(',', ''), 'unfiltered directory must report all sources');
      assert.equal(filtered[1].replaceAll(',', ''), unfiltered[2].replaceAll(',', ''), 'filtered total must equal the original directory total');
    }
    assert.deepEqual(propagation.sources.sourceIds, [propagation.sourceId], 'source search did not retain the injected source record in the directory');
    assert.match(propagation.sources.sourcePath?.count || '', /^1 of (?:\d{1,3}(?:,\d{3})*|\d+) sources shown$/i, 'source search count does not report the single injected match');
    assert.deepEqual({ familyHidden: propagation.sources.sourcePath?.familyHidden, originHidden: propagation.sources.sourcePath?.originHidden, outletHidden: propagation.sources.sourcePath?.outletHidden }, { familyHidden: false, originHidden: false, outletHidden: false }, 'matched source is contained by a hidden filtered-result group');
    assert(propagation.sources.sourcePath?.summaryText, 'matched source outlet summary disappeared during filtering');
    assert.equal(propagation.sources.sourcePath?.summaryVisible, true, 'matched source outlet summary is not visible after filtering');
    assert.equal(propagation.sources.sourcePath?.summaryFocusable, true, 'matched source outlet summary is not keyboard focusable');
    assert.equal(propagation.sources.sourcePath?.revealed, true, 'matched source cannot be revealed through its filtered outlet disclosure');
    assert.match(propagation.sources.allText, /Future imagery evidence source/);
    assert.match(propagation.retrofitTimeline.text, /Retrofit accepted imagery evidence fixture/);
    assert.match(propagation.retrofitTimeline.allText, /Refined retrofit location/);
    assert.match(propagation.retrofitTimeline.allText, /Updated retrofit source metadata/);
    assert.match(propagation.retrofitTimeline.text, /Disputed/i);
    assert(propagation.imagery.footprints >= 1, 'retrofit accepted footprint did not render through the generic imagery path');
    assert.match(propagation.imagery.equivalent, /Refined retrofit location/);
    assert.deepEqual(propagation.retrofitSources.sourceIds, [propagation.retrofitSourceId], 'source search did not retain the updated source record in the directory');
    assert.match(propagation.retrofitSources.sourcePath?.count || '', /^1 of (?:\d{1,3}(?:,\d{3})*|\d+) sources shown$/i, 'updated source search count does not report the single match');
    assert.deepEqual({ familyHidden: propagation.retrofitSources.sourcePath?.familyHidden, originHidden: propagation.retrofitSources.sourcePath?.originHidden, outletHidden: propagation.retrofitSources.sourcePath?.outletHidden }, { familyHidden: false, originHidden: false, outletHidden: false }, 'updated matched source is contained by a hidden filtered-result group');
    assert(propagation.retrofitSources.sourcePath?.summaryText, 'updated source outlet summary disappeared during filtering');
    assert.equal(propagation.retrofitSources.sourcePath?.summaryVisible, true, 'updated source outlet summary is not visible after filtering');
    assert.equal(propagation.retrofitSources.sourcePath?.summaryFocusable, true, 'updated source outlet summary is not keyboard focusable');
    assert.equal(propagation.retrofitSources.sourcePath?.revealed, true, 'updated source cannot be revealed through its filtered outlet disclosure');
    assert.match(propagation.retrofitSources.allText, /Updated retrofit source metadata/);

    await setRoute(cdp, 'military.imagery');
    await waitFor(cdp, `(() => {
      const view = document.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
      return view?.dataset.component === 'MapLibreView'
        ? view.querySelector('.atlas-maplibre-map')?.dataset.mapState === 'ready'
        : Boolean(view?.querySelector('.leaflet-container'));
    })()`);
    const keyboard = await cdp.eval(`(() => {
      const view = document.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
      const maplibre = view?.dataset.component === 'MapLibreView';
      if (maplibre) {
        const button = view.querySelector('.map-imagery-button');
        button?.focus();
        button?.click();
        const opened = !view.querySelector('.map-selection-card')?.hidden;
        button?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        return {
          renderer: 'maplibre',
          control: Boolean(button),
          nativeButton: button?.tagName === 'BUTTON',
          focused: document.activeElement === button,
          opened,
          closed: view.querySelector('.map-selection-card')?.hidden
        };
      }
      const marker = view?.querySelector('.evidence-map-marker[tabindex="0"], .leaflet-marker-icon[tabindex="0"]');
      marker?.focus(); marker?.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      const opened = !view?.querySelector('.map-selection-card')?.hidden;
      const map = view?.querySelector('.atlas-leaflet-map');
      map?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      return { renderer: 'leaflet', control: Boolean(marker), nativeButton: false, focused: document.activeElement === marker, opened, closed: view?.querySelector('.map-selection-card')?.hidden };
    })()`);
    assert.equal(keyboard.control, true, 'imagery map lacks a keyboard selection control');
    if (keyboard.renderer === 'maplibre') assert.equal(keyboard.nativeButton, true, 'MapLibre imagery selection is not a native keyboard button');
    assert.equal(keyboard.focused, true, 'imagery selection control did not receive keyboard focus');
    assert.equal(keyboard.opened, true, 'imagery selection did not open a readable card');
    assert.equal(keyboard.closed, true, 'Escape did not close the map card');

    // Every accepted region-level incident must remain visible with its
    // source drawer beside the appropriate map; no source-less point pins.
    for (const [routeKey, group, minimum] of [
      ['military.campaigns', 'military', 9],
      ['hormuz.shipping', 'maritime', 6]
    ]) {
      await setRoute(cdp, routeKey);
      await waitFor(cdp, `Boolean(document.querySelector('[data-map-unplotted-group="${group}"]'))`);
      const parity = await cdp.eval(`(() => {
        const panel = document.querySelector('[data-map-unplotted-group="${group}"]');
        const historical = [...(panel?.querySelector(':scope > .record-list')?.querySelectorAll('[data-map-unplotted-event]') || [])];
        const details = panel?.querySelector('[data-map-unplotted-recent]');
        const recent = [...(details?.querySelectorAll('[data-map-unplotted-event]') || [])];
        const all = [...historical, ...recent];
        return {
          count: historical.length,
          unique: new Set(historical.map(card => card.dataset.mapUnplottedEvent)).size,
          sourceDrawers: historical.filter(card => card.querySelector('details.evidence-drawer')).length,
          linkedChronology: historical.filter(card => card.querySelector('a[href*="events"]')).length,
          recentCount: recent.length,
          recentSourceDrawers: recent.filter(card => card.querySelector('details.evidence-drawer')).length,
          recentLinkedChronology: recent.filter(card => card.querySelector('a[href*="events"]')).length,
          allUnique: new Set(all.map(card => card.dataset.mapUnplottedEvent)).size === all.length,
          recentCollapsible: Boolean(details) && details.tagName === 'DETAILS' && !details.open,
          sourceIds: all.map(card => card.dataset.mapUnplottedEvent)
        };
      })()`);
      assert.equal(parity.count, minimum, `Missing source-linked regional observations on ${routeKey}: ${JSON.stringify(parity)}`);
      assert.equal(parity.unique, minimum);
      assert.equal(parity.sourceDrawers, minimum);
      assert.equal(parity.linkedChronology, minimum);
      const expectedRecent = group === 'military' ? 9 : 2;
      assert.equal(parity.recentCount, expectedRecent, 'Accepted recent incident count missing beside '+routeKey);
      assert.equal(parity.recentSourceDrawers, expectedRecent, 'Recent incident provenance missing beside '+routeKey);
      assert.equal(parity.recentLinkedChronology, expectedRecent, 'Recent incidents lack chronology links on '+routeKey);
      assert.equal(parity.allUnique, true, 'Duplicate historical or recent incident appeared beside '+routeKey);
      assert.equal(parity.recentCollapsible, true, 'New context must remain collapsible without changing established map spacing');
    }
    await setRoute(cdp, 'hormuz.overview');

    for (const width of [320, 390, 768, 1440]) {
      await cdp.call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
      await setRoute(cdp, 'hormuz.overview');
      await waitFor(cdp, `(() => {
        const view = document.querySelector('[data-component="MapLibreView"], [data-component="MapView"]');
        return view?.dataset.component === 'MapLibreView'
          ? view.querySelector('.atlas-maplibre-map')?.dataset.mapState === 'ready'
          : Boolean(view?.querySelector('.leaflet-container'));
      })()`);
      const responsive = await cdp.eval(`(() => {
        const mapViewport = document.querySelector('.atlas-maplibre-map, .atlas-leaflet-map');
        const controls = [...document.querySelectorAll('.leaflet-control-zoom a, .visualization-mode-button, .map-route-button, .map-imagery-button')];
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          mapOverflow: Math.max(0, mapViewport.getBoundingClientRect().right - innerWidth),
          controls44: controls.length > 0 && controls.every(node => node.getBoundingClientRect().height >= 44)
        };
      })()`);
      assert(responsive.overflow <= 1, `${width}px viewport has page horizontal overflow: ${responsive.overflow}`);
      assert(responsive.mapOverflow <= 1, `${width}px map overflows its viewport: ${responsive.mapOverflow}`);
      assert.equal(responsive.controls44, true, `${width}px map control is below 44px`);
    }
    await cdp.call('Emulation.clearDeviceMetricsOverride');
    console.log('browser public map Phase 6: PASS - local Leaflet geography, routes, BDA tiers, evidence propagation, keyboard, and responsive behavior verified');
  } finally {
    cdp.close();
  }
})().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
