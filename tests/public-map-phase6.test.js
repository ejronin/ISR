'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ia = require('../js/public-ia.js');
const geography = JSON.parse(fs.readFileSync(path.join(root, 'assets/geography/atlas-reference-geography.geojson'), 'utf8'));
const routes = JSON.parse(fs.readFileSync(path.join(root, 'data/oil-routes-r1.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/public-release.json'), 'utf8'));
const publicState = JSON.parse(fs.readFileSync(path.join(root, 'data/public-current-state.json'), 'utf8'));

assert.equal(geography.artifact_role, 'PRESENTATION_REFERENCE_GEOGRAPHY');
assert.equal(geography.metadata.version, '5.1.1');
assert.equal(geography.metadata.runtime_network_required, false);
assert.deepEqual(new Set(geography.features.map(feature => feature.properties.layer)), new Set(['western_context_110m', 'regional_50m', 'hormuz_10m']));
assert(fs.statSync(path.join(root, 'assets/geography/atlas-reference-geography.geojson')).size < 300_000);
assert(geography.features.some(feature => feature.properties.layer === 'western_context_110m'), 'reference geography lacks western context land');

for (const route of routes.routes) {
  assert(['DOCUMENTED_TRACK', 'DOCUMENTED_CORRIDOR', 'SCHEMATIC_REFERENCE_ROUTE'].includes(route.authority_class), `route class missing: ${route.id}`);
  assert(ia.MapView.routeGeometry(route).length > 1, `explicit route geometry missing: ${route.id}`);
}
assert.deepEqual(ia.MapView.routeGeometry({ coords: [[1, 2], [3, 4]] }), [], 'unclassified origin/destination geometry must not render');
assert.deepEqual(ia.MapView.pointAlongPolyline([[0, 0], [0, 10], [10, 10]], .75), [5, 10], 'flow marker must follow stored polyline length');

const locations = new Map([
  ['LOC-PRECISE', { latitude: 26.5, longitude: 56.2, label: 'Canonical Strait fixture', precision: 'Exact' }],
  ['LOC-GENERAL', { latitude: 27.18, longitude: 56.27, label: 'Bandar Abbas general area', precision: 'General area' }],
  ['LOC-UNKNOWN', { latitude: null, longitude: null, label: 'Unknown canonical fixture', precision: 'Unknown' }]
]);
const resolver = { resolve(id) { return locations.get(id) || null; } };
const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+Av0mAAAAAElFTkSuQmCC';
assert.equal(ia.MapView.imageryDescriptor({ location_id: 'LOC-PRECISE', image_url: tinyPng, georeferenced_bounds: [[26.4, 56.1], [26.6, 56.3]], geolocation_reliable: true }, resolver, []).tier, 'A');
assert.equal(ia.MapView.imageryDescriptor({ location_id: 'LOC-PRECISE', footprint: [[26.4, 56.1], [26.5, 56.3], [26.6, 56.1]], geolocation_reliable: true }, resolver, []).tier, 'B');
assert.equal(ia.MapView.imageryDescriptor({ location_id: 'LOC-PRECISE', image_url: tinyPng }, resolver, []).tier, 'C');
assert.equal(ia.MapView.imageryDescriptor({ title: 'Unlocated imagery fixture', image_url: tinyPng }, resolver, []).tier, 'D');
const generalArea = ia.MapView.imageryDescriptor({ location_id: 'LOC-GENERAL', image_url: tinyPng, geolocation_precision: 'general area' }, resolver, []);
assert.equal(generalArea.tier, 'C', 'general-area imagery must remain location/area-linked');
assert.equal(generalArea.bounds, null, 'general-area imagery must not invent rectangular bounds');
assert.equal(generalArea.footprint, null, 'general-area imagery must not invent a polygon');
assert.equal(generalArea.point.precision, 'General area', 'general-area imagery must retain approximate precision');
assert.equal(ia.MapView.pointFromRecord({ location_id: 'LOC-UNKNOWN', location: { lat: 0, lon: 0, name: 'Stale embedded point' } }, resolver), null, 'stale embedded coordinates must not outrank a canonical unknown location');

const facilityRecords = publicState.datasets['ledger.facilities'].payload.facilities;
const facilityIds = new Set(facilityRecords.map(record => record.facility_id));
const bdaRecords = publicState.datasets['ledger.bda_overlays'].payload.overlays;
assert(bdaRecords.every(record => facilityIds.has(record.facility_ref)), 'current BDA facility reference is dangling');
const bdaDescriptors = bdaRecords.map(record => ia.MapView.imageryDescriptor(record, resolver, facilityRecords));
assert(bdaDescriptors.every(item => ['C', 'D'].includes(item.tier)), 'facility reference restoration upgraded BDA to a footprint or image overlay');
assert(bdaDescriptors.every(item => item.bounds === null && item.footprint === null), 'facility reference point was emitted as precise imagery geometry');
const restoredBda = bdaRecords.find(record => record.facility_ref === 'US-NSA-BHR');
const restoredDescriptor = ia.MapView.imageryDescriptor(restoredBda, resolver, facilityRecords);
assert.equal(restoredDescriptor.tier, 'C', 'restored preserved facility did not provide general BDA context');
assert.equal(restoredDescriptor.point.precision, 'Coarse Existing Atlas Point');
assert.equal(restoredDescriptor.bounds, null, 'facility reference point became a damage rectangle');
assert.equal(restoredDescriptor.footprint, null, 'facility reference point became a damage footprint');

const damageObservations = publicState.datasets['forensic.damage_observations'].payload.records;
const locatedObservation = damageObservations.find(record => record.coordinate);
const unlocatedObservation = damageObservations.find(record => !record.coordinate);
const locatedDamage = ia.MapView.imageryDescriptor(locatedObservation, resolver, facilityRecords);
assert.equal(locatedDamage.tier, 'C', 'located forensic damage observation should remain a location-linked card');
assert.equal(locatedDamage.point.precision, 'Complex Reference Point Low Confidence Public Map');
assert.equal(locatedDamage.bounds, null, 'damage observation invented image bounds');
assert.equal(locatedDamage.footprint, null, 'damage observation invented a footprint');
assert.equal(ia.MapView.imageryDescriptor(unlocatedObservation, resolver, facilityRecords).tier, 'D', 'unlocated forensic observation should remain evidence-only');

const releaseRoles = new Set(manifest.application.assets.map(asset => asset.role));
const fixedRoles = ['map_runtime', 'graph_runtime', 'base_runtime', 'visualization_runtime', 'reader_support', 'page_registry', 'map_stylesheet', 'stylesheet', 'reader_stylesheet', 'reference_geography', 'entrypoint'];
const capabilityRoles = ['maplibre_runtime', 'maplibre_shared', 'maplibre_worker', 'maplibre_stylesheet', 'echarts_runtime'];
for (const role of [...fixedRoles, ...capabilityRoles]) assert(releaseRoles.has(role), `required release role missing: ${role}`);
assert([...releaseRoles].every(role => [...fixedRoles, ...capabilityRoles, 'evidence_image', 'font', 'state_flag'].includes(role)), 'release contains an unsupported role');
const byRole = Object.fromEntries(manifest.application.assets.filter(asset => fixedRoles.includes(asset.role)).map(asset => [asset.role, asset]));
assert.equal(byRole.reader_support.source_path, 'src/public-reader-layer.js');
assert.equal(byRole.reader_stylesheet.source_path, 'src/public-reader-layer.css');
assert.equal(manifest.application.reference_geography, byRole.reference_geography.path);
assert.deepEqual(manifest.application.runtime, [byRole.map_runtime.path, byRole.graph_runtime.path, byRole.base_runtime.path, byRole.visualization_runtime.path, byRole.reader_support.path, byRole.page_registry.path]);
assert.equal(manifest.application.capabilities.maplibre.version, '6.11.2');
assert.equal(manifest.application.capabilities.maplibre.fallback, 'leaflet');
assert.equal(manifest.application.capabilities.maplibre.same_origin_only, true);
assert.deepEqual(manifest.application.stylesheets, [byRole.map_stylesheet.path, byRole.stylesheet.path, byRole.reader_stylesheet.path]);
assert.equal(manifest.application.stylesheet, byRole.stylesheet.path, 'reader CSS must augment rather than replace the primary shell stylesheet');

const mapSource = fs.readFileSync(path.join(root, 'js/public-ia.js'), 'utf8');
const recentUnplottedAcceptedIds = [
  'EVT-20261115-YEMEN-DHUBAB-BAB-MANDEB-GOV-REDEPLOYMENT',
  'EVT-20261119-RIYADH-PIF-TOWER-MATERIAL-DAMAGE',
  'EVT-20261121-BAHRAIN-CIVILIAN-INDUSTRIAL-FIRE-REPORTED',
  'EVT-20261122-HOUTHI-RABIGH-REFINERY-DIRECT-HIT-CLAIM',
  'EVT-20261122-SAUDI-INTERCEPTION-CLAIMS',
  'EVT-20261120-SAUDI-COALITION-HODEIDAH-PORT-STRIKE',
  'EVT-20261120-HOUTHI-JAZAN-PORTS-AIRSPACE-THREATS',
  'EVT-20261119-ISRAEL-HEZBOLLAH-BEQAA-REBUILD-CLAIM',
  'EVT-20261123-YEMEN-HODEIDAH-LAHJ-HOUTHI-CASUALTY-ALLEGATIONS',
  'EVT-20261121-HORMUZ-KHASAB-TANKER-PROJECTILE-REPORTS',
  'EVT-20261123-JMIC-SEVEN-HORMUZ-TANKER-INCIDENTS-SNAPSHOT'
];
for (const id of recentUnplottedAcceptedIds) {
  const item = publicState.chronology.find(record => record.event_id === id);
  assert(item, 'recent regional unplotted report missing from accepted chronology: '+id);
  assert((item.source_ids || []).length > 0, 'region-only report is not source-linked: '+id);
  assert(mapSource.includes("'"+id+"'"), 'accepted region-only incident not presented near maps: '+id);
}
assert(mapSource.includes('RECENT_UNPLOTTED_REGION_GROUPS'), 'later reports were inserted into old map eligibility authority');
assert(mapSource.includes('.filter(Boolean).filter(event => !pointFromRecord(event, context.services.locationResolver))'),
  'region-only reports may be converted to invented precise markers');
assert(mapSource.includes("details.dataset.mapUnplottedRecent = group"),
  'recent region-only incidents must be collapsed, preserving earlier map presentation');
assert(mapSource.includes("const historical = resolve(oldIds)"),
  'previously accepted map-context incident list was not preserved');
assert(mapSource.includes("const latest = resolve(laterIds.filter(id => !oldIds.includes(id)))"),
  'new region-only events must not alter the historical map-context lookup');
const historicalMapBlock = mapSource.slice(
  mapSource.indexOf('  function renderUnplottedRegionalEvents('),
  mapSource.indexOf('  function renderRelatedLinks(')
);
assert(!historicalMapBlock.slice(
  historicalMapBlock.indexOf('const resolve = ids =>'),
  historicalMapBlock.indexOf('const historical = resolve(oldIds)')
).includes('.sort('), 'historical regional incident order must not be resorted');
assert(historicalMapBlock.slice(historicalMapBlock.indexOf('const latest = resolve(')).includes('.sort('),
  'only new accepted regional reports should use recent-first ordering');

for (const forbidden of ['bda-map-data.json', 'map-only source index', 'image_id ===', 'facility ===']) assert(!mapSource.includes(forbidden), `map runtime contains a separate or record-specific path: ${forbidden}`);
assert(!/L\.tileLayer|tile\.openstreetmap|api\.mapbox|maps\.google/i.test(mapSource), 'current MapView depends on an external tile or map API');
assert(mapSource.includes('_atlasHasRecord'), 'MapView does not expose generic record-to-map matching');
assert(mapSource.includes('_atlasFocusRecord'), 'MapView does not expose generic selected-record focus');
assert(mapSource.includes('Where recorded losses occurred'), 'loss reader has no evidence-linked map view');
assert(mapSource.includes("section.dataset.mapReferenceSurface = 'filled-land'"), 'MapView does not explicitly render filled reference land');
assert(mapSource.includes("fillOpacity: 1"), 'reference land is not rendered as an opaque surface');
for (const forbiddenPath of ['data/bda-map-data.json', 'data/map-source-index.json']) assert(!fs.existsSync(path.join(root, forbiddenPath)), `separate map pipeline artifact exists: ${forbiddenPath}`);

console.log('public map Phase 6: PASS - local geography, explicit route authority, polyline flow, generic imagery tiers, canonical precedence, and explicit signed reader assets verified');
