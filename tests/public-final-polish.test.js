'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const source = read('js/public-ia.js');
const appSource = read('js/public-app.js');
const css = read('css/public-shell.css');
const readerLayerSource = read('src/public-reader-layer.js');
const readerRegistrySource = read('src/public-reader-registry.js');
const readModelRegistry = JSON.parse(read('data/public-read-model-registry.json'));
const facilityOperationalAdjudication = JSON.parse(read('data/evidence-integration/facility-operational-status-adjudication-20261007.json'));
const releaseBuilder = read('scripts/build_public_release.py');
const releaseCore = read('scripts/build_public_release_core.py');
const retirementScript = path.join(root, 'scripts', 'retire_privileged_narrative_runtime.py');

assert.equal(fs.existsSync(path.join(root, 'config', 'rook-narrative-current.json')), false, 'retired persona narrative config remains active');
assert.equal(fs.existsSync(path.join(root, 'scripts', 'sync_rook_narrative.py')), false, 'retired persona narrative sync script remains active');
assert.equal(fs.existsSync(retirementScript), false, 'release-time public-entrypoint transform remains active');
assert(!releaseBuilder.includes('retire_privileged_narrative_runtime'), 'release wrapper still imports the retired entrypoint transform');
assert(!releaseBuilder.includes('entrypoint_preparation'), 'release wrapper still mutates the tracked entrypoint before signing');
assert(!releaseBuilder.includes('_promote_reader_assets'), 'release wrapper still post-processes the reader asset graph');
assert(!releaseBuilder.includes('_rebind_release_identity'), 'release wrapper still recomputes release identity after core assembly');
assert(!releaseBuilder.includes('materialize_asset('), 'release wrapper still materializes application assets');
assert(releaseBuilder.includes('from build_public_release_core import *'), 'release wrapper is not a stable compatibility entrypoint over the core builder');
assert(releaseCore.includes('graph_runtime') && releaseCore.includes('vendor/cytoscape/cytoscape.min.js'), 'single-pass core does not publish the Cytoscape graph runtime explicitly');
assert(releaseCore.includes('reader_support') && releaseCore.includes('reader_stylesheet'), 'single-pass core does not publish reader assets explicitly');
assert(releaseCore.includes('src/public-reader-layer.js') && releaseCore.includes('src/public-reader-layer.css'), 'single-pass core does not source the reader modules directly');
assert(releaseCore.includes('2.8-phase1-visualization-capabilities'), 'Phase 1 visualization release generator contract is missing');
assert(!releaseCore.includes('compose_reader_sources'), 'single-pass core still concatenates reader source into base assets');

assert(!appSource.includes('ROOK_NARRATIVE_CURRENT'), 'tracked public entrypoint still contains persona narrative payload');
assert(!appSource.includes('FINAL_NARRATIVE_GATES'), 'tracked public entrypoint still contains retired narrative contract');
assert(!appSource.includes('narrativeContract: FINAL_NARRATIVE_GATES'), 'tracked public entrypoint still supplies retired narrative contract');
assert(appSource.includes('narrativeContract: null'), 'tracked public entrypoint does not explicitly disable the retired narrative hook');
assert(appSource.includes('ATLAS_PRIVILEGED_NARRATIVE_RETIRED'), 'tracked public entrypoint lacks retirement marker');
assert(appSource.includes("assetForRole(manifest, 'graph_runtime')"), 'tracked public entrypoint does not authorize graph runtime');
assert(appSource.includes("assetForRole(manifest, 'reader_support')"), 'tracked public entrypoint does not authorize reader runtime');
assert(appSource.includes("assetForRole(manifest, 'reader_stylesheet')"), 'tracked public entrypoint does not authorize reader stylesheet');
assert(appSource.includes('authorization.runtimeAssets.length === 6'), 'tracked public entrypoint does not require all six runtime assets');
assert(appSource.includes('authorization.stylesheetAssets.length === 3'), 'tracked public entrypoint does not require all three stylesheet assets');

for (const phrase of [
  'Final polish semantic state notices',
  'Where things stand now',
  'Economic pressure on Iran is severe; regime collapse is not established',
  'The Strait remains physically traversable but commercially contested',
  'The June MOU no longer controls either side, but talks remain active',
  'Current diplomatic state',
  'Wartime agreements and negotiations',
  'Earlier agreements relevant to the war',
  'Four strategic transport corridors are shown in one continuous map from the wider transport network to the Gulf and the Strait, without changing the accepted route geometry.'
]) assert(source.includes(phrase), `missing final-polish public contract: ${phrase}`);

assert(source.includes("now.dataset.currentStateSummary = 'four-domain'"), 'Home current-state summary is not explicitly four-domain');
for (const domain of ['Military', 'Hormuz', 'Economy', 'Diplomacy']) assert(source.includes(`domain: '${domain}'`), `Home missing ${domain} orientation card`);
assert(source.includes("const firstWar = context.model.chronology.find"), 'Home opening-war context is not derived from chronology');
assert(source.includes("const diplomaticEvents = context.model.chronology.filter"), 'Home diplomacy context is not derived from chronology');
assert(source.includes("const publicView = modelData(context.model, 'analysis.endgame_public_view')"), 'Home does not consume its neutral public evidence view');
assert(source.includes("wartime.dataset.agreementGroup = 'wartime'"), 'wartime agreements group is absent');
const diplomacyPageSource = source.slice(source.indexOf('function DiplomacyPage'), source.indexOf('function MouPage'));
assert(!diplomacyPageSource.includes("'analysis.endgame_public_view'"), 'Talks overview reaches outside its mapped agreements/diplomacy evidence contract');
assert(source.includes("earlier.dataset.agreementGroup = 'historical'"), 'historical agreements group is absent');
assert(source.includes("notice.dataset.stateNotice = variant"), 'State Notice component lacks deterministic variant metadata');
assert(source.includes("variant: 'no-geolocated-records'"), 'Shipping zero geography does not use the semantic State Notice');
assert(source.includes("variant: 'dependency-unavailable'"), 'dependency unavailable State Notice is not used');

for (const phrase of [
  'SPARSE ACCEPTED POINTS',
  'Tier ${item.tier}',
  'Precise image footprint unavailable',
  'no map overlay is created',
  'support a geographic overlay'
]) assert(!source.includes(phrase), `reader-facing implementation notation leaked into public IA: ${phrase}`);
for (const phrase of [
  'Imagery and source links',
  'no established date',
  'The terms are being negotiated.',
  'Inoperable base (whole)',
  'Damaged; parts inoperable',
  'Damaged; operable',
  'Untouched',
  'Open the Lie Ledger'
]) assert(source.includes(phrase), `missing owner-required reader contract: ${phrase}`);
assert(source.includes("modelData(model, 'analysis.facility_operational_status')"), 'facility map does not consume the accepted operational-status adjudication');
assert(source.includes("_visualOperationalStatus: facilityPresentationState(id, adjudication, facility)"), 'facility map must carry explicit accepted or clearly-labelled presentation status');
assert(source.includes("const accepted = acceptedFacilityOperationalState(adjudication.classifiedById.get(id))"), 'four-state evidence classification must take precedence over the display-only assumption');
assert(source.includes("'PREWAR_DRAWDOWN'") && source.includes("'PRESUMED_OPERABLE'"), 'facility display must distinguish prewar withdrawal from assumed operating status');
assert(source.includes("'Teal means presumed operating") && source.includes('Purple identifies an accepted prewar withdrawal'), 'map legend must explain distinct non-adjudicated display states');
assert(read('js/public-visualization-renderer.js').includes("'PREWAR_DRAWDOWN'") && read('css/public-shell.css').includes('--state-prewar-drawdown: #9c78d3'), 'purple prewar withdrawal marker color missing');
assert(read('js/public-visualization-renderer.js').includes("'PRESUMED_OPERABLE'") && read('css/public-shell.css').includes('--state-presumed-operable: #6bb5a9'), 'teal presumed-operation marker color missing');
assert(!source.includes('function facilityMapStatus('), 'facility colors are being inferred inside the renderer instead of supplied by evidence authority');
assert(!readerLayerSource.includes('positiveDamage'), 'reader support still infers facility state from damage/presence text');
assert(!readerRegistrySource.includes("'US-INCIRLIK':['operating'"), 'reader registry still hard-codes the superseded Incirlik operating bucket');
assert(appSource.includes("'analysis.facility_operational_status'"), 'facility route does not authorize the accepted adjudication dataset');
const facilityDatasetSpec = readModelRegistry.datasets.find(item => item.key === 'analysis.facility_operational_status');
assert(facilityDatasetSpec && facilityDatasetSpec.path === 'data/evidence-integration/facility-operational-status-adjudication-20261007.json', 'public read model does not embed the accepted facility adjudication');
assert(readModelRegistry.page_data.military_record.includes('analysis.facility_operational_status'), 'military reader page does not receive the accepted facility adjudication');
assert.deepEqual(
  facilityOperationalAdjudication.classified.map(item => [item.facility_id, item.public_operational_state]),
  [['US-SHUAIBA-TOC','RED'],['US-NSA-BHR','YELLOW'],['US-ALUDEID','YELLOW'],['US-ARIFJAN','YELLOW']],
  'accepted facility classifications changed'
);
assert.equal(facilityOperationalAdjudication.classified.some(item => item.public_operational_state === 'BLUE'), false, 'BLUE facility was manufactured without accepted evidence');
assert.equal(facilityOperationalAdjudication.classified.some(item => item.public_operational_state === 'GREEN'), false, 'GREEN facility was manufactured without accepted evidence');
assert(!source.includes('Imagery is overlaid only when the evidence record supplies reliable geolocation'), 'imagery route leaked implementation/geometry language back into reader copy');
assert(!source.includes("plainLabel(item.record.candidate_confidence"), 'imagery route exposes geometry-pipeline candidate confidence as public evidence status');
assert(source.includes('Mapped locations show where imagery or damage-review records are tied to a confirmed site.'), 'imagery map lacks plain reader location/source explanation');
assert(css.includes('grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr))'), 'diplomacy track timeline lost its desktop horizontal step layout');

const retirementNote = read('docs/PRIVILEGED_NARRATIVE_RETIREMENT_2026-09-10.md');
for (const eventId of [
  'G3-US-IRAN-TANKERS-20260908',
  'G3-IRAN-JORDAN-BASE-ATTACK-20260908',
  'G3-HOUTHI-SAUDI-ENERGY-ATTACKS-20260908',
  'G3-NEW-ANDROS-DRONE-STRIKE-20260909',
  'G3-HORMUZ-TRAFFIC-20260909',
  'G3-BRENT-100-20260909'
]) assert(retirementNote.includes(eventId), `retired narrative evidence parity note missing ${eventId}`);
assert(retirementNote.includes('direct tracked source'), 'retirement note does not record completion of the direct-source migration');

for (const phrase of [
  'Final polish design-system convergence', '--atlas-surface-card', '--atlas-focus-ring',
  '.evidence-clock-mobile', '.state-notice', '.current-state-grid',
  '.agreement-state.selected', '@media (prefers-reduced-motion: reduce)'
]) assert(css.includes(phrase), `missing final-polish CSS contract: ${phrase}`);
assert(css.includes('outline: 2px solid var(--atlas-focus-ring)'), 'editorial H1 keyboard focus is not preserved');
assert(css.includes('min-height: 2.75rem'), 'touch-target floor is absent');
assert(readerLayerSource.includes("facility status must not be inferred") || !readerLayerSource.includes('positiveDamage'), 'reader layer reintroduced inferred facility status');
assert(read('src/public-reader-layer.css').includes('white-space: nowrap'), 'facility status legend may split counts or labels at narrow widths');
assert(read('src/public-reader-layer.css').includes('@media (max-width: 480px)') && read('src/public-reader-layer.css').includes('.reader-status-legend {\n    grid-template-columns: 1fr;'), 'facility status legend must stack to one column on narrow mobile widths');
assert(read('js/public-visualization-renderer.js').includes("'YELLOW', 12"), 'facility status markers no longer preserve close red/yellow readability without moving coordinates');
assert(!css.includes('font-size: .58rem'), 'final polish still depends on sub-readable .58rem mobile type');

console.log('public final polish: PASS - current-state hierarchy, semantic state notices, Talks grouping, direct neutral entrypoint source, single-pass reader asset graph and shared interaction/readability contracts verified');
