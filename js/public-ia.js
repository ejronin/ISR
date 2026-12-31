(function initAtlasPublicIA(globalObject, factory) {
  'use strict';
  const api = factory(globalObject);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
    return;
  }
  globalObject.AtlasPublicIA = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function atlasPublicIAFactory(root) {
  'use strict';

  const DEFAULT_ROUTE_KEY = 'start.overview';
  const MACHINE_TOKEN_PATTERN = /\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g;
  const ANY_MACHINE_TOKEN_PATTERN = /\b[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+\b/g;

  const PRIMARY_SECTIONS = Object.freeze([
    { id: 'home', slug: 'home', label: 'Home' },
    { id: 'war', slug: 'war', label: 'War' },
    { id: 'themes', slug: 'themes', label: 'Themes' },
    { id: 'diplomacy', slug: 'diplomacy', label: 'Diplomacy & Outcomes', short: 'Diplomacy' },
    { id: 'intelligence', slug: 'intelligence', label: 'Intelligence', short: 'Intel' },
    { id: 'sources', slug: 'sources', label: 'Sources' }
  ]);

  const ROUTE_DEFINITIONS = Object.freeze([
    { key: 'start.overview', primary: 'home', slug: 'overview', path: "/", navOrder: 1, modelPage: 'start_here', archetype: 'overview', label: "Overview", title: "Overview", owner: 'OverviewPage', dataKeys: ['current.chronology', 'ledger.domain_assessments', 'ledger.unresolved', 'analysis.endgame_public_view', 'gate3.gaps'], related: ['timeline.war', 'military.campaigns', 'hormuz.overview', 'talks.mou', 'objectives.outcomes', 'evidence.claims'] },
    { key: 'start.actors', primary: 'home', slug: 'actors', path: "/home/actors/", navOrder: 2, modelPage: 'start_here', label: "Who's Involved", title: "Who's Involved", owner: 'ActorsPage', dataKeys: ['current.actors'], related: ['timeline.war', 'evidence.sources'] },

    { key: 'timeline.war', primary: 'war', slug: 'war', path: "/war/timeline/", navOrder: 1, modelPage: 'timeline', label: "Timeline", title: "Timeline", owner: 'TimelinePage', dataKeys: ['current.chronology', 'gate3.daily_coverage'], related: ['timeline.chronology', 'military.campaigns', 'talks.overview'] },
    { key: 'timeline.chronology', primary: 'war', slug: 'chronology', path: "/war/events/", navOrder: 2, modelPage: 'timeline', label: "All Events", title: "All Events", owner: 'ChronologyPage', dataKeys: ['current.chronology', 'gate3.daily_coverage'], related: ['timeline.war', 'evidence.sources', 'evidence.method'] },

    { key: 'military.campaigns', primary: 'war', slug: 'campaigns', path: "/war/campaigns/", navOrder: 3, modelPage: 'military_record', label: "Campaigns & Strikes", title: "Campaigns & Strikes", owner: 'CampaignsPage', dataKeys: ['current.chronology', 'reconciliation.strikes', 'forensic.damage_observations', 'forensic.facility_claim_audits', 'ledger.facilities', 'gate3.movements'], related: ['timeline.chronology', 'military.facilities', 'military.imagery'] },
    { key: 'military.facilities', primary: 'war', slug: 'facilities', path: "/war/facilities/", navOrder: 4, modelPage: 'military_record', label: "Bases & Infrastructure", title: "Bases & Infrastructure", owner: 'FacilitiesPage', dataKeys: ['ledger.facilities', 'forensic.facility_claim_audits', 'gate3.facilities', 'analysis.facility_operational_status', 'current.chronology'], related: ['military.campaigns', 'military.imagery', 'timeline.chronology'] },
    { key: 'military.weapons', primary: 'war', slug: 'weapons', path: "/war/weapons/", navOrder: 5, modelPage: 'military_record', label: "Air, Missiles & Drones", title: "Air, Missiles & Drones", owner: 'WeaponsPage', dataKeys: ['ledger.munitions_expenditure', 'ledger.attrition_series', 'current.material_losses', 'analysis.asset_display', 'forensic.loss_envelopes', 'forensic.aviation_reconciliation', 'current.chronology'], related: ['military.campaigns', 'military.losses'] },
    { key: 'military.losses', primary: 'war', slug: 'losses', path: "/war/losses/", navOrder: 6, modelPage: 'military_record', label: "Casualties & Losses", title: "Casualties & Losses", owner: 'LossesPage', dataKeys: ['current.material_losses', 'forensic.loss_envelopes', 'forensic.leadership_casualties', 'forensic.aviation_reconciliation', 'forensic.pilot_rescue_timeline', 'analysis.asset_display', 'analysis.casualty_corrections', 'gate3.casualties', 'current.chronology'], related: ['military.weapons', 'evidence.method'] },
    { key: 'military.imagery', primary: 'war', slug: 'imagery', path: "/war/damage-images/", navOrder: 7, modelPage: 'military_record', label: "Damage Images", title: "Damage Images", owner: 'ImageryPage', dataKeys: ['current.chronology', 'ledger.bda_overlays', 'ledger.facilities', 'forensic.facility_claim_audits', 'forensic.damage_observations', 'gate3.facilities'], related: ['military.facilities', 'military.campaigns', 'evidence.method'] },

    { key: 'hormuz.overview', primary: 'themes', slug: 'overview', path: "/themes/hormuz/", navOrder: 1, modelPage: 'hormuz_economy', label: "Hormuz", title: "Hormuz & Economy", owner: 'HormuzOverviewPage', dataKeys: ['analysis.hormuz', 'analysis.sanctions_network', 'ledger.shipping', 'gate3.shipping', 'current.chronology'], related: ['hormuz.shipping', 'hormuz.economy', 'hormuz.sanctions', 'hormuz.talks', 'talks.mou'] },
    { key: 'hormuz.shipping', primary: 'themes', slug: 'shipping', path: "/themes/shipping/", navOrder: 2, modelPage: 'hormuz_economy', label: "Shipping & Trade", title: "Shipping & Trade", owner: 'ShippingPage', dataKeys: ['ledger.shipping', 'analysis.oil_routes', 'analysis.hormuz', 'current.material_losses', 'gate3.shipping', 'current.chronology'], related: ['hormuz.overview', 'hormuz.economy', 'hormuz.sanctions', 'hormuz.talks', 'military.losses'] },
    { key: 'hormuz.economy', primary: 'themes', slug: 'economy', path: "/themes/economy/", navOrder: 3, modelPage: 'hormuz_economy', label: "Oil & Economic Effects", title: "Oil & Economic Effects", owner: 'EconomyPage', dataKeys: ['ledger.economics', 'analysis.china_oil_shift', 'analysis.oil_routes', 'gate3.economics'], related: ['hormuz.shipping', 'hormuz.sanctions', 'hormuz.overview'] },
    { key: 'hormuz.sanctions', primary: 'themes', slug: 'sanctions', path: "/themes/sanctions/", navOrder: 4, modelPage: 'hormuz_economy', label: "Sanctions & Economy", title: "Sanctions & Impact", owner: 'SanctionsPage', dataKeys: ['analysis.sanctions_network', 'ledger.economics', 'gate3.economics', 'current.chronology'], related: ['hormuz.overview', 'hormuz.economy', 'hormuz.shipping', 'hormuz.talks'] },
    { key: 'hormuz.talks', primary: 'diplomacy', slug: 'talks', path: "/diplomacy/hormuz/", navOrder: 2, modelPage: 'hormuz_economy', label: "Current Hormuz Talks", title: "Current Hormuz Talks", owner: 'HormuzNegotiationsPage', dataKeys: ['current.chronology', 'analysis.hormuz', 'gate3.diplomacy'], related: ['talks.mou', 'talks.overview', 'hormuz.shipping', 'hormuz.sanctions'] },

    { key: 'talks.overview', primary: 'diplomacy', slug: 'overview', path: "/diplomacy/overview/", navOrder: 1, modelPage: 'diplomacy_mou', label: "Overview", title: "Diplomacy & Outcomes", owner: 'DiplomacyPage', dataKeys: ['ledger.agreements', 'ledger.diplomacy', 'gate3.agreements', 'gate3.diplomacy', 'current.chronology', 'analysis.hormuz'], related: ['talks.mou', 'talks.nuclear', 'talks.regional'] },
    { key: 'talks.mou', primary: 'diplomacy', slug: 'june-mou', path: "/diplomacy/june-mou/", navOrder: 3, modelPage: 'diplomacy_mou', label: "June MOU", title: "June MOU", owner: 'MouPage', dataKeys: ['analysis.hormuz', 'analysis.endgame_public_view'], related: ['hormuz.talks', 'talks.nuclear', 'objectives.outcomes'] },
    { key: 'talks.nuclear', primary: 'diplomacy', slug: 'nuclear', path: "/diplomacy/nuclear/", navOrder: 4, modelPage: 'diplomacy_mou', label: "Nuclear Talks", title: "Nuclear Talks", owner: 'NuclearPage', dataKeys: ['analysis.iran_messaging', 'analysis.endgame_public_view', 'gate3.diplomacy'], related: ['talks.overview', 'talks.mou', 'objectives.positions'] },
    { key: 'talks.regional', primary: 'diplomacy', slug: 'regional', path: "/diplomacy/regional/", navOrder: 5, modelPage: 'diplomacy_mou', label: "Regional Diplomacy", title: "Regional Diplomacy", owner: 'RegionalDiplomacyPage', dataKeys: ['ledger.agreements', 'gate3.agreements', 'gate3.diplomacy'], related: ['talks.overview', 'hormuz.talks', 'start.actors'] },

    { key: 'objectives.outcomes', primary: 'diplomacy', slug: 'outcomes', path: "/diplomacy/outcomes/", navOrder: 6, modelPage: 'objectives_position_changes', label: "Goals & Results", title: "Goals & Results", owner: 'ObjectivesPage', dataKeys: ['analysis.iran_outcomes', 'analysis.iran_messaging', 'analysis.endgame_us_objectives', 'analysis.endgame_objective_corrections', 'gate3.diplomacy'], related: ['objectives.positions', 'objectives.iran', 'talks.mou'] },
    { key: 'objectives.positions', primary: 'diplomacy', slug: 'positions', path: "/diplomacy/positions/", navOrder: 7, modelPage: 'objectives_position_changes', label: "Position Changes", title: "Position Changes", owner: 'PositionChangesPage', dataKeys: ['analysis.endgame_us_objectives', 'analysis.iran_messaging', 'gate3.diplomacy'], related: ['objectives.outcomes', 'objectives.iran', 'timeline.chronology'] },
    { key: 'objectives.iran', primary: 'diplomacy', slug: 'iran-position', path: "/diplomacy/iran-position/", navOrder: 8, modelPage: 'objectives_position_changes', label: "Iran's Position", title: "Iran's Position", owner: 'IranMessagingPage', dataKeys: ['analysis.iran_messaging', 'gate3.diplomacy'], related: ['objectives.positions', 'talks.overview', 'evidence.information'] },

    { key: 'evidence.claims', primary: 'intelligence', slug: 'claims', path: "/intelligence/claims/", navOrder: 1, modelPage: 'claims_sources', label: "Claim Checks", title: "Claim Checks", owner: 'ClaimChecksPage', dataKeys: ['current.claims'], related: ['evidence.information', 'evidence.sources', 'timeline.chronology'] },
    { key: 'evidence.information', primary: 'intelligence', slug: 'information', path: "/intelligence/lie-ledger/", navOrder: 2, modelPage: 'claims_sources', label: "Lie Ledger", title: "Lie Ledger", owner: 'InformationEnvironmentPage', dataKeys: ['analysis.information_war_claims', 'analysis.influence_networks', 'gate3.lie_ledger', 'gate3.narrative_families', 'gate3.information_chains', 'gate3.source_reliability'], related: ['evidence.web_of_lies', 'evidence.claims', 'objectives.iran', 'evidence.method'] },
    { key: 'evidence.web_of_lies', primary: 'intelligence', slug: 'web-of-lies', path: "/intelligence/wol/", navOrder: 3, modelPage: 'claims_sources', label: "Web of Lies", title: "Web of Lies", owner: 'WebOfLiesPage', dataKeys: ['analysis.web_of_lies'], related: ['evidence.information', 'evidence.sources', 'evidence.method'] },
    { key: 'evidence.sources', primary: 'sources', slug: 'sources', path: "/sources/", navOrder: 1, modelPage: 'claims_sources', label: "Source Library", title: "Sources", owner: 'SourcesPage', dataKeys: ['current.sources'], related: ['evidence.method', 'evidence.claims'] },
    { key: 'evidence.method', primary: 'sources', slug: 'method', path: "/sources/methodology/", navOrder: 2, modelPage: 'claims_sources', label: "Methodology", title: "Methodology", owner: 'MethodPage', dataKeys: ['current.sources'], related: ['evidence.sources', 'evidence.claims', 'evidence.archive'] },
    { key: 'evidence.archive', primary: 'sources', slug: 'archive', path: "/sources/archive/", navOrder: 3, modelPage: 'claims_sources', label: "Archive", title: "Archive", owner: 'ArchivePage', dataKeys: ['archive.snapshot_index'], related: ['evidence.method', 'start.overview'] }
  ]);

  const PRIMARY_BY_ID = new Map(PRIMARY_SECTIONS.map(section => [section.id, section]));
  const normalizeRoutePath = value => {
    const raw = String(value || '/').trim();
    if (!raw || raw === '/') return '/';
    const leading = raw.startsWith('/') ? raw : `/${raw}`;
    return leading.endsWith('/') ? leading : `${leading}/`;
  };
  const ROUTES = new Map(ROUTE_DEFINITIONS.map(route => {
    const primary = PRIMARY_BY_ID.get(route.primary);
    return [route.key, Object.freeze({ ...route, primaryLabel: primary.label, primarySlug: primary.slug, path: normalizeRoutePath(route.path) })];
  }));
  const ROUTE_BY_PATH = new Map(Array.from(ROUTES.values()).map(route => [route.path, route]));
  const ROUTE_ALIASES = Object.freeze({
    '/start/overview': 'start.overview',
    '/start/actors': 'start.actors',
    '/timeline/war': 'timeline.war',
    '/timeline/chronology': 'timeline.chronology',
    '/military/campaigns': 'military.campaigns',
    '/military/facilities': 'military.facilities',
    '/military/weapons': 'military.weapons',
    '/military/losses': 'military.losses',
    '/military/imagery': 'military.imagery',
    '/hormuz/overview': 'hormuz.overview',
    '/hormuz/shipping': 'hormuz.shipping',
    '/hormuz/economy': 'hormuz.economy',
    '/hormuz/sanctions': 'hormuz.sanctions',
    '/hormuz/talks': 'hormuz.talks',
    '/talks/overview': 'talks.overview',
    '/talks/june-mou': 'talks.mou',
    '/talks/nuclear': 'talks.nuclear',
    '/talks/regional': 'talks.regional',
    '/objectives/outcomes': 'objectives.outcomes',
    '/objectives/positions': 'objectives.positions',
    '/objectives/iran-position': 'objectives.iran',
    '/evidence/claims': 'evidence.claims',
    '/evidence/information': 'evidence.information',
    '/evidence/web-of-lies': 'evidence.web_of_lies',
    '/evidence/sources': 'evidence.sources',
    '/evidence/method': 'evidence.method',
    '/evidence/archive': 'evidence.archive',

    /* Older public shortcuts retained as deterministic compatibility aliases. */
    '/start': 'start.overview',
    '/timeline': 'timeline.war',
    '/military': 'military.campaigns',
    '/hormuz': 'hormuz.overview',
    '/talks': 'talks.overview',
    '/talks/mou': 'talks.mou',
    '/objectives': 'objectives.outcomes',
    '/objectives/iran': 'objectives.iran',
    '/evidence': 'evidence.claims'
  });
  const ROUTE_ALIAS_BY_PATH = new Map(Object.entries(ROUTE_ALIASES).map(([path, key]) => [normalizeRoutePath(path), ROUTES.get(key)]));
  const PAGE_SECTION_DEFINITIONS = Object.freeze({
    'start.overview': Object.freeze([
      { id: 'current-state', label: 'Current state', heading: 'Where things stand now' },
      { id: 'conflict-opening', label: 'Conflict opening', heading: 'How the conflict opened' },
      { id: 'latest-record', label: 'Latest record', heading: 'Latest in the record' },
      { id: 'about', label: 'About', heading: 'About the record' },
      { id: 'unresolved', label: 'Unresolved', heading: 'What remains unresolved' }
    ]),
    'start.actors': Object.freeze([
      { id: 'actor-directory', label: 'Actor directory', heading: "Who's Involved" }
    ]),
    'timeline.chronology': Object.freeze([
      { id: 'event-directory', label: 'Event directory', heading: 'All Events' }
    ]),
    'military.campaigns': Object.freeze([
      { id: 'damage-effect', label: 'Damage vs effect', heading: 'Damage is not the same as effect' },
      { id: 'campaign-activity', label: 'Campaign activity', heading: 'Campaign activity' },
      { id: 'strike-geography', label: 'Strike geography', heading: 'Where strikes occurred' },
      { id: 'physical-damage', label: 'Physical damage', heading: 'Physical damage' },
      { id: 'operational-effect', label: 'Operational effect', heading: 'Operational effect' },
      { id: 'developments', label: 'Developments', heading: 'Movements & developments' }
    ]),
    'hormuz.shipping': Object.freeze([
      { id: 'observed-shipping', label: 'Observed shipping', heading: 'Observed shipping' },
      { id: 'routes', label: 'The routes', heading: 'The routes' },
      { id: 'alternative-paths', label: 'Alternative paths', heading: 'Alternative paths' },
      { id: 'merchant-losses', label: 'Merchant losses', heading: 'Merchant losses' }
    ]),
    'evidence.claims': Object.freeze([
      { id: 'claim-checks', label: 'Claim checks', heading: 'Claim Checks' }
    ]),
    'evidence.sources': Object.freeze([
      { id: 'source-context', label: 'Source context', heading: 'How source context works' },
      { id: 'browse-sources', label: 'Browse sources', heading: 'Source Library' }
    ]),
    'evidence.information': Object.freeze([
      { id: 'ledger-cases', label: 'Cases', heading: 'Lie Ledger' }
    ]),
    'evidence.web_of_lies': Object.freeze([
      { id: 'wol-network', label: 'Network', heading: 'Web of Lies network' },
      { id: 'hall-of-shame', label: 'Hall of Shame', heading: 'Hall of Shame' },
      { id: 'claim-trails', label: 'Claim trails', heading: 'Claim trails' }
    ]),
    'evidence.archive': Object.freeze([
      { id: 'archived-editions', label: 'Archived editions', heading: 'Archived editions' }
    ])
  });

  const DOSSIER_SECTION_DEFINITIONS = Object.freeze({
    wolActor: Object.freeze([
      { id: 'current-record', label: 'Current record' },
      { id: 'findings', label: 'Findings' },
      { id: 'claim-activity', label: 'Claim activity' },
      { id: 'chronology', label: 'Chronology' },
      { id: 'network-claim-trails', label: 'Network & claim trails' }
    ]),
    lieLedgerCase: Object.freeze([
      { id: 'claim', label: 'Claim' },
      { id: 'finding', label: 'Finding' },
      { id: 'evidence', label: 'Evidence' },
      { id: 'development', label: 'Development' },
      { id: 'related-material', label: 'Related material' }
    ])
  });

  const DATASET_LABELS = Object.freeze({
    'current.chronology': 'Current chronology',
    'current.sources': 'Source catalog',
    'ledger.domain_assessments': 'Current situation',
    'ledger.unresolved': 'Unresolved questions',
    'ledger.daily_coverage': 'Daily timeline coverage',
    'ledger.map_links': 'Mapped evidence',
    'ledger.facilities': 'Bases and infrastructure',
    'ledger.casualties': 'Casualty records',
    'ledger.material_losses': 'Loss records',
    'ledger.munitions_expenditure': 'Weapons used',
    'ledger.attrition_series': 'Loss and expenditure trends',
    'ledger.bda_overlays': 'Damage imagery',
    'ledger.agreements': 'Agreements',
    'ledger.diplomacy': 'Diplomatic record',
    'ledger.shipping': 'Shipping record',
    'ledger.economics': 'Economic record',
    'ledger.source_role_map': 'Source roles',
    'ledger.revision_history': 'Revision history',
    'reconciliation.strikes': 'Strike record',
    'reconciliation.material_losses': 'Material losses',
    'current.material_losses': 'Current loss records',
    'current.claims': 'Current claim records',
    'reconciliation.coverage_audit': 'Coverage check',
    'forensic.loss_envelopes': 'Loss ranges and counts',
    'forensic.leadership_casualties': 'Senior-leadership losses',
    'forensic.aviation_reconciliation': 'Aircraft-loss cross-check',
    'forensic.pilot_rescue_timeline': 'Pilot recovery timeline',
    'forensic.facility_claim_audits': 'Facility claim checks',
    'forensic.damage_observations': 'Physical damage observations',
    'forensic.public_assessments': 'Public findings',
    'forensic.claim_evolution': 'Claim evolution',
    'analysis.casualty_corrections': 'Current casualty display',
    'analysis.asset_display': 'Iranian asset display',
    'analysis.facility_operational_status': 'Accepted facility operational states',
    'analysis.hormuz': 'Hormuz record',
    'analysis.oil_routes': 'Oil-route record',
    'analysis.sanctions_network': 'Sanctions financial network',
    'analysis.china_oil_shift': 'China oil-sourcing shift',
    'analysis.endgame_public_view': 'Agreement and outcome record',
    'analysis.endgame_current_aug25': 'Agreement status update',
    'analysis.endgame_current_aug26': 'Current agreement update',
    'analysis.iran_outcomes': 'Iran goal results',
    'analysis.endgame_us_objectives': 'Stated objectives',
    'analysis.endgame_objective_corrections': 'Goal-result corrections',
    'analysis.outcome_evidence_links': 'Outcome evidence links',
    'analysis.iran_messaging': 'Iran position-change record',
    'analysis.information_war_claims': 'Information-war claim checks',
    'analysis.influence_networks': 'Influence networks',
    'analysis.web_of_lies': 'Web of Lies source paths',
    'analysis.source_context': 'Source context',
    'analysis.media_bias_provider': 'Source-rating context',
    'archive.snapshot_index': 'Archived public editions',
    'gate3.casualties': 'Event-level casualty record',
    'gate3.agreements': 'Current agreements',
    'gate3.diplomacy': 'Current diplomatic record',
    'gate3.facilities': 'Current facility status',
    'gate3.movements': 'Force movements',
    'gate3.shipping': 'Current shipping record',
    'gate3.economics': 'Current economic record',
    'gate3.gaps': 'Open evidence questions',
    'gate3.lie_ledger': 'Lie Ledger claim chains',
    'gate3.narrative_families': 'Related claim groups',
    'gate3.information_chains': 'Information chains',
    'gate3.daily_coverage': 'Daily timeline coverage',
    'gate3.source_reliability': 'Descriptive source history'
  });

  const DISPLAY_TERMS = Object.freeze({
    STRONGLY_SUPPORTED: 'Strongly supported',
    SUPPORTED: 'Supported',
    VERIFIED: 'Verified',
    CONFIRMED: 'Confirmed',
    PARTIALLY_SUPPORTED: 'Partially supported',
    UNVERIFIED: 'Unverified',
    FALSE: 'False',
    DISPROVEN: 'False',
    SUBSTANTIALLY_TRUE: 'Substantially true',
    UNSUPPORTED: 'Unsupported',
    DISPUTED: 'Disputed',
    INSUFFICIENT: 'Insufficient',
    MIXED: 'Mixed',
    MISLEADING: 'Misleading',
    UNKNOWN: 'Unknown',
    UNRESOLVED: 'Unresolved',
    HIGH: 'High',
    MODERATE: 'Moderate',
    LOW: 'Low',
    DISPUTED_BY_IRAN: 'Disputed by Iran',
    DISPUTED_BY_UNITED_STATES: 'Disputed by the United States',
    NOT_DISPUTED_IN_REVIEWED_RECORD: 'No dispute recorded in the reviewed record',
    FROZEN_HISTORICAL_LEDGER: 'Historical record',
    APPEND_ONLY_CURRENT_OVERLAY: 'Current update',
    ACCEPTED_HISTORICAL_RECONCILIATION: 'Historical cross-check',
    CANONICAL_LEDGER_DATA: 'Current record',
    APPROVED_ANALYTICAL_DATA: 'Atlas finding',
    APPROVED_FORENSIC_DATA: 'Evidence record',
    HISTORICAL_REFERENCE_DATA: 'Historical reference',
    DATE_ONLY: 'Date only'
  });

  const AFFILIATED_ACTORS = Object.freeze([
    { id: 'iran', aliases: ['iran'], canonicalName: 'Iran', affiliationType: 'state', parentState: 'Iran', flag: '🇮🇷', subtitle: 'State actor' },
    { id: 'united-states', aliases: ['united states', 'u.s.', 'us'], canonicalName: 'United States', affiliationType: 'state', parentState: 'United States', flag: '🇺🇸', subtitle: 'State actor' },
    { id: 'syria', aliases: ['syria'], canonicalName: 'Syria', affiliationType: 'state', parentState: 'Syria', flag: '🇸🇾', subtitle: 'State actor' },
    { id: 'iraq', aliases: ['iraq', 'republic of iraq'], canonicalName: 'Iraq', affiliationType: 'state', parentState: 'Iraq', flag: '🇮🇶', subtitle: 'State actor' },
    { id: 'israel', aliases: ['israel'], canonicalName: 'Israel', affiliationType: 'state', parentState: 'Israel', flag: '🇮🇱', subtitle: 'State actor' },
    { id: 'oman', aliases: ['oman'], canonicalName: 'Oman', affiliationType: 'state', parentState: 'Oman', flag: '🇴🇲', subtitle: 'State actor and mediator' },
    { id: 'qatar', aliases: ['qatar'], canonicalName: 'Qatar', affiliationType: 'state', parentState: 'Qatar', flag: '🇶🇦', subtitle: 'State actor and mediator' },
    { id: 'pakistan', aliases: ['pakistan'], canonicalName: 'Pakistan', affiliationType: 'state', parentState: 'Pakistan', flag: '🇵🇰', subtitle: 'State actor and mediator' },
    { id: 'saudi-arabia', aliases: ['saudi arabia'], canonicalName: 'Saudi Arabia', affiliationType: 'state', parentState: 'Saudi Arabia', flag: '🇸🇦', subtitle: 'State actor' },
    { id: 'china', aliases: ['china'], canonicalName: 'China', affiliationType: 'state', parentState: 'China', flag: '🇨🇳', subtitle: 'State actor' },
    { id: 'russia', aliases: ['russia'], canonicalName: 'Russia', affiliationType: 'state', parentState: 'Russia', flag: '🇷🇺', subtitle: 'State actor' },
    { id: 'united-kingdom', aliases: ['united kingdom'], canonicalName: 'United Kingdom', affiliationType: 'state', parentState: 'United Kingdom', flag: '🇬🇧', subtitle: 'State actor' },
    { id: 'france', aliases: ['france'], canonicalName: 'France', affiliationType: 'state', parentState: 'France', flag: '🇫🇷', subtitle: 'State actor' },
    { id: 'australia', aliases: ['australia'], canonicalName: 'Australia', affiliationType: 'state', parentState: 'Australia', flag: '🇦🇺', subtitle: 'State actor' },
    { id: 'bulgaria', aliases: ['bulgaria'], canonicalName: 'Bulgaria', affiliationType: 'state', parentState: 'Bulgaria', flag: '🇧🇬', subtitle: 'State actor' },
    { id: 'india', aliases: ['india'], canonicalName: 'India', affiliationType: 'state', parentState: 'India', flag: '🇮🇳', subtitle: 'State actor' },
    { id: 'japan', aliases: ['japan'], canonicalName: 'Japan', affiliationType: 'state', parentState: 'Japan', flag: '🇯🇵', subtitle: 'State actor' },
    { id: 'kuwait', aliases: ['kuwait'], canonicalName: 'Kuwait', affiliationType: 'state', parentState: 'Kuwait', flag: '🇰🇼', subtitle: 'State actor' },
    { id: 'lebanon', aliases: ['lebanon'], canonicalName: 'Lebanon', affiliationType: 'state', parentState: 'Lebanon', flag: '🇱🇧', subtitle: 'State actor' },
    { id: 'turkiye', aliases: ['türkiye', 'turkiye'], canonicalName: 'Türkiye', affiliationType: 'state', parentState: 'Türkiye', flag: '🇹🇷', subtitle: 'State actor' },
    { id: 'united-arab-emirates', aliases: ['united arab emirates'], canonicalName: 'United Arab Emirates', affiliationType: 'state', parentState: 'United Arab Emirates', flag: '🇦🇪', subtitle: 'State actor' },
    { id: 'iranian-government', aliases: ['iranian government'], canonicalName: 'Iranian government', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state institution' },
    { id: 'iranian-parliament', aliases: ['iranian parliament'], canonicalName: 'Iranian parliament', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state institution' },
    { id: 'irgc', aliases: ['irgc', 'islamic revolutionary guard corps'], canonicalName: 'IRGC', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state institution' },
    { id: 'irgc-navy', aliases: ['irgc navy'], canonicalName: 'IRGC Navy', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state institution' },
    { id: 'iranian-foreign-ministry', aliases: ['foreign ministry', 'iranian foreign ministry'], canonicalName: 'Iranian Foreign Ministry', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state institution' },
    { id: 'iranian-armed-forces', aliases: ['iranian armed forces'], canonicalName: 'Iranian Armed Forces', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state institution' },
    { id: 'central-bank-of-iran', aliases: ['central bank of iran'], canonicalName: 'Central Bank of Iran', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state institution' },
    { id: 'iranian-state-television', aliases: ['iranian state television'], canonicalName: 'Iranian state television', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state media institution' },
    { id: 'persian-gulf-strait-authority', aliases: ['persian gulf strait authority'], canonicalName: 'Persian Gulf Strait Authority', affiliationType: 'state-institution', parentState: 'Iran', flag: '🇮🇷', subtitle: 'Iranian state authority' },
    { id: 'syrian-government', aliases: ['syrian government'], canonicalName: 'Syrian government', affiliationType: 'state-institution', parentState: 'Syria', flag: '🇸🇾', subtitle: 'Syrian state institution' },
    { id: 'centcom', aliases: ['centcom', 'u.s. central command'], canonicalName: 'CENTCOM', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States military command' },
    { id: 'us-department-of-defense', aliases: ['u.s. department of defense'], canonicalName: 'U.S. Department of Defense', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States state institution' },
    { id: 'us-congress', aliases: ['u.s. congress'], canonicalName: 'U.S. Congress', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States state institution' },
    { id: 'us-secret-service', aliases: ['u.s. secret service'], canonicalName: 'U.S. Secret Service', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States state institution' },
    { id: 'usafcent', aliases: ['usafcent'], canonicalName: 'USAFCENT', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States military command' },
    { id: 'marine-expeditionary-unit', aliases: ['marine expeditionary unit'], canonicalName: 'Marine Expeditionary Unit', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States military unit' },
    { id: 'uss-abraham-lincoln', aliases: ['uss abraham lincoln'], canonicalName: 'USS Abraham Lincoln', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States naval vessel' },
    { id: 'uss-abraham-lincoln-csg', aliases: ['uss abraham lincoln carrier strike group'], canonicalName: 'USS Abraham Lincoln Carrier Strike Group', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States naval formation' },
    { id: 'uss-boxer-arg', aliases: ['uss boxer amphibious ready group'], canonicalName: 'USS Boxer Amphibious Ready Group', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States naval formation' },
    { id: 'uss-george-hw-bush', aliases: ['uss george h.w. bush'], canonicalName: 'USS George H.W. Bush', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States naval vessel' },
    { id: 'uss-george-washington', aliases: ['uss george washington'], canonicalName: 'USS George Washington', affiliationType: 'state-institution', parentState: 'United States', flag: '🇺🇸', subtitle: 'United States naval vessel' },
    { id: 'ukmto', aliases: ['ukmto'], canonicalName: 'UKMTO', affiliationType: 'state-institution', parentState: 'United Kingdom', flag: '🇬🇧', subtitle: 'United Kingdom maritime security institution' },
    { id: 'hezbollah', aliases: ['hezbollah'], canonicalName: 'Hezbollah', affiliationType: 'non-state', parentState: null, flag: '', subtitle: 'Lebanese non-state armed organization' },
    { id: 'houthis', aliases: ['houthis', 'houthis / ansar allah', 'ansar allah', 'yemen houthis'], canonicalName: 'Houthis / Ansar Allah', affiliationType: 'non-state', parentState: null, flag: '', subtitle: 'Yemeni armed movement' },
    { id: 'united-nations', aliases: ['united nations', 'united nations security council'], canonicalName: 'United Nations', affiliationType: 'international', parentState: null, flag: '', subtitle: 'International organization' },
    { id: 'iaea', aliases: ['iaea', 'international atomic energy agency'], canonicalName: 'IAEA', affiliationType: 'international', parentState: null, flag: '', subtitle: 'International organization' },
    { id: 'nato-saceur', aliases: ['nato saceur'], canonicalName: 'NATO SACEUR', affiliationType: 'international', parentState: null, flag: '', subtitle: 'International military command' },
    { id: 'opec', aliases: ['opec'], canonicalName: 'OPEC', affiliationType: 'international', parentState: null, flag: '', subtitle: 'International organization' },
    { id: 'world-bank', aliases: ['world bank'], canonicalName: 'World Bank', affiliationType: 'international', parentState: null, flag: '', subtitle: 'International organization' },
    { id: 'adnoc', aliases: ['adnoc'], canonicalName: 'ADNOC', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'Organization as recorded' },
    { id: 'bahri', aliases: ['bahri'], canonicalName: 'Bahri', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'Organization as recorded' },
    { id: 'cosco', aliases: ['cosco'], canonicalName: 'COSCO', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'Organization as recorded' },
    { id: 'china-merchants-energy-shipping', aliases: ['china merchants energy shipping'], canonicalName: 'China Merchants Energy Shipping', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'Organization as recorded' },
    { id: 'kpler', aliases: ['kpler'], canonicalName: 'Kpler', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'Organization as recorded' },
    { id: 'qatarenergy', aliases: ['qatarenergy'], canonicalName: 'QatarEnergy', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'Organization as recorded' },
    { id: 'reuters', aliases: ['reuters'], canonicalName: 'Reuters', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'News organization' },
    { id: 'windward', aliases: ['windward'], canonicalName: 'Windward', affiliationType: 'organization', parentState: null, flag: '', subtitle: 'Organization as recorded' },
    { id: 'commercial-shipping', aliases: ['commercial shipping'], canonicalName: 'Commercial shipping', affiliationType: 'civilian', parentState: null, flag: '', subtitle: 'Civilian maritime activity' }
  ]);

  const PERSON_PROFILES = Object.freeze([
    { aliases: ['mohammad baqer qalibaf', 'mohammad bagher qalibaf'], canonicalName: 'Mohammad Baqer Qalibaf', role: 'Parliament speaker', affiliationId: 'iranian-parliament' },
    { aliases: ['abbas araghchi'], canonicalName: 'Abbas Araghchi', role: 'Foreign minister', affiliationId: 'iranian-foreign-ministry' },
    { aliases: ['badr albusaidi'], canonicalName: 'Badr Albusaidi', role: 'Foreign minister', affiliationId: 'oman' },
    { aliases: ['masoud pezeshkian'], canonicalName: 'Masoud Pezeshkian', role: 'President', affiliationId: 'iran' },
    { aliases: ['ali abdollahi'], canonicalName: 'Ali Abdollahi', role: 'Armed Forces chief', affiliationId: 'iranian-armed-forces' },
    { aliases: ['hossein mohebi'], canonicalName: 'Hossein Mohebi', role: 'Spokesperson', affiliationId: 'irgc' },
    { aliases: ['alireza tangsiri'], canonicalName: 'Alireza Tangsiri', role: 'IRGC Navy commander', affiliationId: 'irgc-navy' },
    { aliases: ['mohammad eslami'], canonicalName: 'Mohammad Eslami', role: 'Nuclear chief', affiliationId: 'iran' }
  ]);

  const STATE_FLAG_CODES = Object.freeze({
    Australia: 'au', Bahrain: 'bh', Bangladesh: 'bd', Bulgaria: 'bg', China: 'cn', Djibouti: 'dj', Egypt: 'eg',
    France: 'fr', India: 'in', Iran: 'ir', Iraq: 'iq', Israel: 'il', Japan: 'jp', Jordan: 'jo', Kuwait: 'kw',
    Lebanon: 'lb', Nigeria: 'ng', Oman: 'om', Pakistan: 'pk', Qatar: 'qa', Russia: 'ru', 'Saudi Arabia': 'sa',
    Somalia: 'so', Sudan: 'sd', Syria: 'sy', 'Türkiye': 'tr', 'United Arab Emirates': 'ae',
    'United Kingdom': 'gb', 'United States': 'us', Yemen: 'ye'
  });

  function stateFlagCode(parentState, affiliationType) {
    return ['state', 'state-institution'].includes(affiliationType) ? STATE_FLAG_CODES[parentState] || null : null;
  }

  const AFFILIATION_BY_ID = new Map(AFFILIATED_ACTORS.map(actor => [actor.id, actor]));

  function invariant(condition, message) {
    if (!condition) throw new Error(message);
  }

  function element(documentObject, tag, className, text) {
    const node = documentObject.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function append(parent, tag, className, text) {
    const node = element(parent.ownerDocument || parent, tag, className, text);
    parent.append(node);
    return node;
  }

  function displayTerm(value, fallback = 'Unknown') {
    if (value === null || value === undefined || value === '') return fallback;
    const raw = String(value).trim();
    if (DISPLAY_TERMS[raw]) return DISPLAY_TERMS[raw];
    return publicNarrative(raw, fallback);
  }

  function publicNarrative(value, fallback = '') {
    if (value === null || value === undefined) return fallback;
    const raw = String(value).replace(/\uFFFD/g, '—').trim();
    if (!raw) return fallback;
    return raw
      .replace(/No machine-readable footprint\/damage polygons were supplied\. Do not create polygons or percentages from prose\./gi, 'Source reporting describes visible damage. Use the linked source material for the imagery.')
      .replace(/the integration package does not contain machine-readable imagery\/footprints/gi, 'the source imagery is not included here')
      .replace(/no machine-readable damage footprint supplied/gi, 'the source imagery is not included here')
      .replace(/no machine-readable footprint\/damage polygon supplied/gi, 'the source imagery is not included here')
      .replace(/>=\s*(\d[\d,.]*)/g, 'at least $1')
      .replace(/>\s*(\d[\d,.]*)/g, 'more than $1')
      .replace(MACHINE_TOKEN_PATTERN, token => DISPLAY_TERMS[token] || machineTokenLabel(token))
      .replace(ANY_MACHINE_TOKEN_PATTERN, token => machineTokenLabel(token));
  }

  function machineTokenLabel(token) {
    const normalized = String(token).replace(/_/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
    if (!normalized) return '';
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }

  function plainLabel(value, fallback = 'Unknown') {
    if (value === null || value === undefined || value === '') return fallback;
    const raw = String(value).trim();
    if (!raw) return fallback;
    const expanded = raw
      .replace(/\bU\.S\.?\b/gi, 'U.S.')
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return expanded
      .split(/(\s*[·—/|]\s*)/)
      .map(part => /[·—/|]/.test(part)
        ? part
        : part.replace(/\b[A-Z][A-Z\d-]{2,}\b/g, word => {
            if (['U.S.', 'IRGC', 'IAEA', 'MOU', 'NATO', 'AIS', 'GDP', 'LNG', 'UAS', 'UNSC'].includes(word)) return word;
            return word.charAt(0) + word.slice(1).toLowerCase();
          }))
      .join('');
  }

  function readableDate(value) {
    if (!value) return 'Date not established';
    const matched = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!matched) return publicNarrative(value, String(value));
    const date = new Date(`${matched[1]}-${matched[2]}-${matched[3]}T12:00:00Z`);
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === '') return 'Unknown';
    const number = Number(value);
    return Number.isFinite(number) ? number.toLocaleString('en-US') : 'Unknown';
  }

  function routeHref(routeKey, params) {
    const route = ROUTES.get(routeKey) || ROUTES.get(DEFAULT_ROUTE_KEY);
    const query = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== null && value !== undefined && String(value) !== '') query.set(key, String(value));
    });
    return `#${route.path}${query.toString() ? `?${query}` : ''}`;
  }

  function parseRoute(hashValue) {
    const raw = String(hashValue || '').replace(/^#/, '');
    const [rawPath = '/', queryPart = ''] = raw.split('?');
    const pathPart = normalizeRoutePath(rawPath);
    const canonicalRoute = ROUTE_BY_PATH.get(pathPart);
    const aliasRoute = ROUTE_ALIAS_BY_PATH.get(pathPart);
    const route = canonicalRoute || aliasRoute;
    const params = Object.fromEntries(new URLSearchParams(queryPart));
    if (!route) {
      const query = new URLSearchParams(params);
      return Object.freeze({
        key: null,
        owner: null,
        primary: null,
        primaryLabel: null,
        label: null,
        title: 'Route not found',
        path: pathPart,
        requestedPath: pathPart,
        params,
        canonical: false,
        aliased: false,
        recognized: false,
        href: `#${pathPart}${query.toString() ? `?${query}` : ''}`
      });
    }
    return {
      ...route,
      params,
      canonical: Boolean(canonicalRoute),
      aliased: Boolean(!canonicalRoute && aliasRoute),
      recognized: true,
      href: routeHref(route.key, params)
    };
  }

  function routesForPrimary(primaryId) {
    return Array.from(ROUTES.values())
      .filter(route => route.primary === primaryId && !route.hiddenNav)
      .sort((left, right) => Number(left.navOrder || 999) - Number(right.navOrder || 999));
  }

  function pageSectionsFor(routeOrKey, paramsOverride) {
    const routeKey = typeof routeOrKey === 'string' ? routeOrKey : routeOrKey && routeOrKey.key;
    const params = paramsOverride || (routeOrKey && typeof routeOrKey === 'object' ? routeOrKey.params : null) || {};
    if (routeKey === 'evidence.web_of_lies' && params.dossier === 'actor' && params.source) return DOSSIER_SECTION_DEFINITIONS.wolActor;
    if (routeKey === 'evidence.information' && params.case) return DOSSIER_SECTION_DEFINITIONS.lieLedgerCase;
    return PAGE_SECTION_DEFINITIONS[routeKey] || Object.freeze([]);
  }

  function modelData(model, key) {
    if (key === 'current.chronology') return model.chronology;
    if (key === 'current.sources') return model.sources.records;
    return model.datasets[key] && model.datasets[key].payload;
  }

  function recordArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (!payload || typeof payload !== 'object') return [];
    for (const key of ['records', 'strikes', 'facilities', 'claims', 'overlays', 'series', 'routes', 'outcomes', 'assessments', 'revisions', 'requests', 'profiles', 'branches', 'clauses', 'decisions', 'networks', 'domains', 'items', 'coverage']) {
      if (Array.isArray(payload[key])) return payload[key];
    }
    return [];
  }

  function mergeCurrentRecords(basePayload, updatePayload, identityKeys) {
    const keys = asArray(identityKeys);
    const merged = new Map();
    const identity = (record, index) => keys.map(key => record && record[key]).find(Boolean) || `record-${index}`;
    recordArray(basePayload).forEach((record, index) => merged.set(identity(record, index), record));
    recordArray(updatePayload).forEach((record, index) => {
      const key = identity(record, index);
      merged.set(key, { ...(merged.get(key) || {}), ...record });
    });
    return Array.from(merged.values());
  }

  function validateRegistry(model) {
    invariant(ROUTES.size === 27, `Expected 27 public routes; found ${ROUTES.size}`);
    invariant(ROUTE_BY_PATH.size === ROUTES.size, 'Public route paths must be unique');
    invariant(ROUTE_ALIAS_BY_PATH.size >= 27, `Expected the full legacy route alias set; found ${ROUTE_ALIAS_BY_PATH.size}`);
    for (const [aliasPath, route] of ROUTE_ALIAS_BY_PATH) invariant(route && ROUTES.has(route.key), `Legacy route alias is unresolved: ${aliasPath}`);
    for (const route of ROUTES.values()) {
      invariant(PAGE_OWNERS[route.owner], `Missing page owner: ${route.owner}`);
      const mapping = model.page_data[route.modelPage];
      invariant(mapping && Array.isArray(mapping.dataset_keys), `Missing current model mapping: ${route.modelPage}`);
      for (const key of route.dataKeys) {
        invariant(!key.startsWith('legacy.'), `Current route ${route.key} maps legacy data`);
        invariant(mapping.dataset_keys.includes(key), `Current route ${route.key} uses unmapped data: ${key}`);
        invariant(key.startsWith('current.') || model.datasets[key], `Current route ${route.key} data is unavailable: ${key}`);
      }
    }
    return true;
  }

  function normalizedActorInput(value) {
    if (value && typeof value === 'object') {
      return {
        name: String(value.canonicalName || value.name || value.label || 'Unknown').trim(),
        actorId: value.actorId || value.actor_id || null,
        entityType: value.entityType || null,
        role: value.role || value.title || null,
        affiliation: value.affiliation || value.affiliationId || null
      };
    }
    return { name: String(value || 'Unknown').trim(), actorId: null, entityType: null, role: null, affiliation: null };
  }

  function findModelActor(value, modelActors) {
    const actorRecords = Array.isArray(modelActors) ? modelActors : [];
    const normalized = String(value || '').trim().toLowerCase();
    if (!normalized) return { actor: null, exact: false };
    const exact = actorRecords.find(actor =>
      String(actor.actor_id || '').toLowerCase() === normalized ||
      String(actor.canonical_name || '').toLowerCase() === normalized ||
      (actor.aliases || []).includes(normalized)
    );
    if (exact) return { actor: exact, exact: true };
    const qualified = actorRecords.find(actor => (actor.aliases || []).some(alias => normalized.startsWith(`${alias} (`)));
    return { actor: qualified || null, exact: false };
  }

  function findAffiliation(value) {
    const normalized = String(value || '').trim().toLowerCase();
    if (!normalized) return { actor: null, exact: false };
    const byId = AFFILIATION_BY_ID.get(normalized);
    if (byId) return { actor: byId, exact: true };
    const exact = AFFILIATED_ACTORS.find(actor => actor.aliases.includes(normalized));
    if (exact) return { actor: exact, exact: true };
    const qualified = AFFILIATED_ACTORS.find(actor => actor.aliases.some(alias => normalized.startsWith(`${alias} (`)));
    return { actor: qualified || null, exact: false };
  }

  const ActorIdentity = Object.freeze({
    configure(model) { return this.createResolver(model); },
    resolve(value, modelActors) {
      const input = normalizedActorInput(value);
      const modelLookup = findModelActor(input.actorId || input.name, modelActors);
      if (modelLookup.actor) {
        const actor = modelLookup.actor;
        const canonicalName = publicNarrative(modelLookup.exact ? actor.canonical_name : input.name, 'Unknown actor');
        const entityType = actor.entity_type || 'unresolved';
        const affiliationName = entityType === 'person' ? actor.affiliation || null : actor.canonical_name;
        return {
          actorId: actor.actor_id || null,
          canonicalName,
          label: canonicalName,
          entityType,
          role: actor.role || null,
          affiliation: affiliationName,
          affiliationId: actor.affiliation_id || (entityType === 'person' ? null : actor.actor_id),
          affiliationType: actor.affiliation_type || 'unknown',
          parentState: actor.parent_state || null,
          flagCode: stateFlagCode(actor.parent_state, actor.affiliation_type),
          subtitle: actor.subtitle || (entityType === 'person' ? 'Affiliation unresolved' : 'Identity as recorded; affiliation unresolved')
        };
      }
      const normalizedName = input.name.toLowerCase();
      const profile = PERSON_PROFILES.find(person => person.aliases.includes(normalizedName));
      const entityType = input.entityType === 'person' || profile
        ? 'person'
        : input.entityType === 'entity'
          ? 'entity'
          : null;
      const affiliationLookup = findAffiliation(input.affiliation || profile && profile.affiliationId || (entityType === 'person' ? null : input.name));
      const affiliation = affiliationLookup.actor;
      const resolvedEntityType = entityType || (affiliation ? 'entity' : 'unresolved');
      const canonicalName = publicNarrative(
        profile && profile.canonicalName || (resolvedEntityType === 'person' ? input.name : affiliation && affiliationLookup.exact ? affiliation.canonicalName : input.name),
        'Unknown actor'
      );
      const role = publicNarrative(input.role || profile && profile.role, '') || null;
      const affiliationName = affiliation ? affiliation.canonicalName : null;
      const subtitle = resolvedEntityType === 'person'
        ? [role, affiliationName].filter(Boolean).join(' · ') || 'Affiliation unresolved'
        : affiliation
          ? affiliation.subtitle
          : 'Identity as recorded; affiliation unresolved';
      return {
        actorId: input.actorId || affiliation && affiliation.id || null,
        canonicalName,
        label: canonicalName,
        entityType: resolvedEntityType,
        role,
        affiliation: affiliationName,
        affiliationId: affiliation ? affiliation.id : null,
        affiliationType: affiliation ? affiliation.affiliationType : 'unknown',
        parentState: affiliation ? affiliation.parentState : null,
        flagCode: affiliation ? stateFlagCode(affiliation.parentState, affiliation.affiliationType) : null,
        subtitle
      };
    },
    create(documentObject, value, options, resolver) {
      const actor = (resolver || this).resolve(value);
      const wrapper = element(documentObject, 'span', 'actor-identity');
      wrapper.dataset.actorName = actor.canonicalName;
      wrapper.dataset.actorEntityType = actor.entityType;
      wrapper.dataset.actorKind = actor.affiliationType;
      wrapper.dataset.actorAffiliationType = actor.affiliationType;
      if (actor.affiliation) wrapper.dataset.actorAffiliation = actor.affiliation;
      if (actor.parentState) wrapper.dataset.actorParentState = actor.parentState;
      if (actor.role) wrapper.dataset.actorRole = actor.role;
      if (actor.flagCode && resolver && resolver.flagFor) {
        const asset = resolver.flagFor(actor.flagCode);
        if (asset) {
          const flag = append(wrapper, 'img', 'actor-flag');
          flag.src = asset.path;
          flag.alt = `${actor.parentState} flag`;
          flag.width = 24;
          flag.height = 18;
          flag.decoding = 'async';
        }
      }
      append(wrapper, 'span', 'actor-name', actor.canonicalName);
      if (options && options.subtitle) append(wrapper, 'span', 'actor-subtitle', actor.subtitle);
      return wrapper;
    },
    createResolver(model, stateFlagResolver) {
      const publicActors = model && model.datasets && model.datasets['current.actors'];
      const records = [
        ...(publicActors && Array.isArray(publicActors.payload) ? publicActors.payload : []),
        ...(model && model.entities && Array.isArray(model.entities.actors) ? model.entities.actors : [])
      ];
      const modelActors = Array.from(new Map(records.map(item => item && item.record ? item.record : item).filter(Boolean).map(actor => [actor.actor_id || actor.canonical_name, actor])).values());
      const resolver = {
        size: modelActors.length,
        resolve(value) { return ActorIdentity.resolve(value, modelActors); },
        flagFor(code) { return stateFlagResolver && stateFlagResolver.resolve(code); },
        create(documentObject, value, options) { return ActorIdentity.create(documentObject, value, options, resolver); }
      };
      return Object.freeze(resolver);
    }
  });

  const EvidenceStatus = Object.freeze({
    viewModel(value) {
      const rawSupport = value && value.support;
      const support = rawSupport === null || rawSupport === undefined || rawSupport === ''
        ? 'Unknown'
        : DISPLAY_TERMS[rawSupport] || plainLabel(rawSupport, 'Evidence status recorded');
      const dispute = value && value.dispute ? DISPLAY_TERMS[value.dispute] || plainLabel(value.dispute, 'Dispute status recorded') : null;
      return { support, dispute };
    },
    create(documentObject, value) {
      const view = this.viewModel(value || {});
      const wrapper = element(documentObject, 'div', 'evidence-status');
      wrapper.dataset.component = 'EvidenceStatus';
      wrapper.setAttribute('role', 'group');
      wrapper.setAttribute('aria-label', 'Evidence status');
      const support = append(wrapper, 'span', 'evidence-support', view.support);
      support.setAttribute('aria-label', `Evidence support: ${view.support}`);
      if (view.dispute) {
        const dispute = append(wrapper, 'span', 'dispute-posture', view.dispute);
        dispute.setAttribute('aria-label', `Dispute status: ${view.dispute}`);
      }
      return wrapper;
    }
  });

  function firstText() {
    for (const value of arguments) if (typeof value === 'string' && value.trim()) return value.trim();
    return null;
  }

  function firstSemanticText() {
    for (const value of arguments) {
      if (typeof value === 'string' && value.trim()) return value.trim();
      if (Array.isArray(value)) {
        const values = value.filter(item => typeof item === 'string' && item.trim()).map(item => item.trim());
        if (values.length) return values.join('; ');
      }
    }
    return null;
  }

  function eventTemporalValues(item) {
    const record = item && item.event && typeof item.event === 'object' ? item.event : item || {};
    const timeline = item && item.timeline && typeof item.timeline === 'object' ? item.timeline : {};
    const date = firstText(record.event_date, record.date, item && item.event_date, item && item.date, timeline.date);
    const time = firstText(record.event_time, record.time, item && item.event_time, item && item.time, timeline.time);
    const knownBy = firstText(record.known_at, record.first_reported, record.first_verified_at, record.first_verified, item && item.known_at, item && item.first_reported, item && item.first_verified, timeline.known_at, timeline.first_reported, timeline.first_verified);
    const revisionKnownAt = [];
    const revisions = [item && item.revisions, record.revisions, timeline.revisions]
      .filter(Array.isArray)
      .flat();
    const knownByTime = knownBy ? Date.parse(knownBy) : Number.NaN;
    for (const revision of revisions) {
      const learned = revision && firstText(revision.known_at);
      if (!learned || learned === knownBy || revisionKnownAt.includes(learned)) continue;
      const learnedTime = Date.parse(learned);
      if (Number.isFinite(knownByTime) && Number.isFinite(learnedTime) && learnedTime <= knownByTime) continue;
      revisionKnownAt.push(learned);
    }
    return {
      occurred: firstText(record.occurred_at, record.timestamp, item && item.occurred_at, item && item.timestamp) || (date && time ? `${date} ${time}` : date),
      knownBy,
      revisionKnownAt
    };
  }

  function eventEvidenceValues(item) {
    const record = item && item.event && typeof item.event === 'object' ? item.event : item || {};
    const evidence = record.evidence_status && typeof record.evidence_status === 'object'
      ? record.evidence_status
      : item && item.evidence_status && typeof item.evidence_status === 'object' ? item.evidence_status : {};
    const explicitSupport = firstSemanticText(record.evidence_support, item && item.evidence_support, evidence.support);
    const status = firstSemanticText(
      typeof record.evidence_status === 'string' ? record.evidence_status : null,
      typeof item.evidence_status === 'string' ? item.evidence_status : null,
      evidence.status,
      evidence.classification
    );
    const disputeStatus = firstSemanticText(
      record.dispute_status,
      record.dispute_posture,
      item && item.dispute_status,
      item && item.dispute_posture,
      evidence.dispute,
      evidence.dispute_status,
      evidence.dispute_posture
    );
    const disputedBy = firstSemanticText(record.disputed_by, item && item.disputed_by, evidence.disputed_by);
    return {
      support: explicitSupport || status,
      explicitSupport,
      status,
      dispute: disputeStatus || disputedBy,
      disputeStatus,
      disputedBy,
      unresolved: firstSemanticText(record.unresolved_evidence, record.unresolved, record.evidence_gap, item && item.unresolved_evidence, item && item.unresolved, item && item.evidence_gap)
    };
  }

  function formatEvidenceClock(value) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return publicNarrative(value, 'Time unresolved');
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true
    }).formatToParts(parsed);
    const part = type => parts.find(item => item.type === type)?.value || '';
    const months = { Jan: 'Jan.', Feb: 'Feb.', Mar: 'Mar.', Apr: 'Apr.', May: 'May', Jun: 'Jun.', Jul: 'Jul.', Aug: 'Aug.', Sep: 'Sep.', Oct: 'Oct.', Nov: 'Nov.', Dec: 'Dec.' };
    return `${months[part('month')] || part('month')} ${part('day')}, ${part('year')} · ${part('hour')}:${part('minute')} ${part('dayPeriod')} ET`;
  }

  function propositionStatusLabel(value) {
    const raw = String(value || '').toUpperCase();
    const labels = {
      SUBSTANTIALLY_TRUE: 'Substantially true',
      SUPPORTED: 'Substantially true',
      DISPROVEN: 'False',
      FALSE: 'False',
      UNSUPPORTED: 'Unsupported',
      DISPUTED: 'Disputed',
      UNRESOLVED: 'Unresolved'
    };
    return labels[raw] || plainLabel(value, 'Unresolved');
  }

  function knowledgeJudgmentDisplay(record) {
    const raw = firstText(record && record.public_knowledge_judgment, record && record.knowledge_judgment);
    const labels = {
      NOT_ASSESSED: 'Not assessed',
      NOT_ASSESSABLE: 'Not assessable',
      INSUFFICIENT_EVIDENCE: 'Insufficient evidence',
      POSSIBLE_KNOWLEDGE: 'Possible knowledge',
      LIKELY_KNEW_FALSE: 'Likely knew false',
      VERY_LIKELY_KNEW_FALSE: 'Very likely knew false',
      KNOWING_FALSEHOOD_ESTABLISHED: 'Knowing falsehood established',
      WITHHELD_PENDING_EVIDENCE_QUALIFICATION: 'Evidence completion required'
    };
    return labels[String(raw || '').toUpperCase()] || publicNarrative(raw, 'Not assessed');
  }

  function objectiveChangeLabel(value) {
    const raw = typeof value === 'string'
      ? value
      : firstText(value && value.public_classification, value && value.classification, value && value.type, value && value.movement, value && value.status);
    if (!raw) return 'Objective revision';
    const upper = raw.toUpperCase();
    if (upper.includes('WALKBACK') && !/(CANDIDATE|POSSIBLE|IF_ADOPTED)/.test(upper)) return 'Walkback';
    if (upper.includes('BARGAINING')) return 'Bargaining position';
    if (upper.includes('PUBLIC_REFRAMING') || upper.includes('REFRAMING')) return 'Public reframing';
    if (upper.includes('NARROWED_OBJECTIVE') || upper.includes('NARROWED')) return 'Narrowed objective';
    if (upper.includes('OBJECTIVE_REVISION')) return 'Objective revision';
    return plainLabel(raw, 'Objective revision');
  }

  function lossQuantityLabel(record) {
    if (!record || record.quantity === null || record.quantity === undefined || record.quantity === '') return 'Quantity: unknown';
    return `Quantity: ${formatQuantity(record)}`;
  }

  function materialAssetClass(record) {
    if (record && record.military_platform === true) return 'Military';
    if (record && record.military_platform === false) return 'Commercial / civilian';
    return 'Asset class unresolved';
  }

  function evidenceLayerRows(item, references) {
    const record = item && item.event && typeof item.event === 'object' ? item.event : item || {};
    const rows = [];
    const observation = firstSemanticText(record.observed_fact, record.observation, item && item.observation);
    const actorClaim = firstSemanticText(record.actor_claim, record.claim, item && item.actor_claim, item && item.claim);
    const corroboration = firstSemanticText(record.independent_corroboration, record.corroboration, item && item.independent_corroboration, item && item.corroboration);
    const assessment = firstSemanticText(record.atlas_assessment, record.assessment, record.adjudication_basis, record.adjudication_note, record.strongest_supported_conclusion, item && item.atlas_assessment, item && item.assessment);
    const unresolved = firstSemanticText(record.unresolved_evidence, record.unresolved, record.evidence_gap, item && item.unresolved_evidence, item && item.unresolved, item && item.evidence_gap);
    const competing = firstSemanticText(record.competing_explanations, record.alternatives, item && item.competing_explanations, item && item.alternatives);
    const limits = [firstSemanticText(record.confidence, item && item.confidence), firstSemanticText(record.limitations, record.limits, record.what_this_does_not_prove, item && item.limitations, item && item.limits)].filter(Boolean).join(' · ');
    if (observation) rows.push(['Observation', observation]);
    if (actorClaim) rows.push(['Actor claim', actorClaim]);
    if (references.length) rows.push(['Source reporting', `${references.length.toLocaleString()} cited source record${references.length === 1 ? '' : 's'} are listed below. Source reporting is not the same thing as independent establishment.`]);
    if (corroboration) rows.push(['Independent confirmation', corroboration]);
    if (assessment) rows.push(['Atlas finding', assessment]);
    if (unresolved) rows.push(['Unresolved', unresolved]);
    if (competing) rows.push(['Competing explanation', competing]);
    if (limits) rows.push(['Certainty & limits', limits]);
    return rows;
  }

  function addEvidenceRoleGuide(host) {
    const guide = append(host, 'details', 'evidence-role-guide');
    append(guide, 'summary', '', 'Evidence role definitions');
    const list = append(guide, 'dl', 'evidence-role-definitions');
    [
      ['Observation', 'Directly observed or documented. Attribution, cause, intent and wider effects require their own evidence.'],
      ['Actor claim', 'A statement made by an involved or interested actor. A claim remains a claim unless separately established.'],
      ['Source reporting', 'What a cited source reports, including attributed information. Reporting is not automatic independent establishment.'],
      ['Independent confirmation', 'A separate source path materially supports the claim. Repetition of the same original claim is not another confirmation.'],
      ['Atlas finding', 'Atlas’s evidence-based finding, kept separate from source reporting and actor statements.'],
      ['Unresolved', 'No final finding recorded.'],
      ['Competing explanation', 'A materially plausible alternative explanation that has not been ruled out.'],
      ['Certainty & limits', 'Sources and verification details for the finding.']
    ].forEach(([term, definition]) => { append(list, 'dt', '', term); append(list, 'dd', '', definition); });
    return guide;
  }

  function addEvidenceClocks(article, context) {
  const release = context.model && context.model.release || {};
  if (!release.gate2_evidence_cutoff || !release.current_osint_cutoff) return;
  const intro = article.querySelector('.page-intro');
  if (!intro) return;
  const clocks = element(context.documentObject, 'section', 'evidence-clocks evidence-clock-bar');
  clocks.dataset.component = 'EvidenceClocks';
  clocks.setAttribute('aria-label', 'Evidence dates');
  const addClock = (host, className, label, value, shortExplanation, helpLabel, helpText) => {
    const item = append(host, 'article', `evidence-clock-item ${className}`);
    const summary = append(item, 'div', 'evidence-clock-summary');
    append(summary, 'strong', '', label);
    const time = append(summary, 'time', '', formatEvidenceClock(value)); time.dateTime = value;
    const help = append(item, 'details', 'evidence-clock-help'); append(help, 'summary', '', helpLabel); append(help, 'p', '', shortExplanation); append(help, 'p', '', helpText);
    return item;
  };
  const frozenArgs = ['frozen-evidence-clock', 'Historical evidence through', release.gate2_evidence_cutoff, 'Historical pages use only evidence available by this time.', 'Why this date?', "This is the fixed date used for the historical review. Later evidence can strengthen or revise the current Atlas record, but it does not rewrite what was known then."];
  const currentArgs = ['current-evidence-clock', 'Current evidence through', release.current_osint_cutoff, 'Current Atlas evidence includes material added through this time.', 'How this date works', 'This date advances when new evidence is added. It does not rewrite the evidence available in an earlier historical view.'];
  const desktop = append(clocks, 'div', 'evidence-clock-desktop');
  addClock(desktop, ...frozenArgs); addClock(desktop, ...currentArgs);
  const mobile = append(clocks, 'details', 'evidence-clock-mobile');
  const mobileSummary = append(mobile, 'summary', 'evidence-clock-mobile-summary');
  append(mobileSummary, 'span', 'evidence-clock-mobile-text', `Evidence through ${formatEvidenceClock(release.current_osint_cutoff)} · Historical review ${formatEvidenceClock(release.gate2_evidence_cutoff)}`);
  append(mobileSummary, 'span', 'evidence-clock-mobile-action', 'Details');
  const mobileBody = append(mobile, 'div', 'evidence-clock-mobile-body');
  addClock(mobileBody, ...currentArgs); addClock(mobileBody, ...frozenArgs);
  const startState = context.route.key === 'start.overview' ? article.querySelector('[data-current-state-summary]') : null;
  (startState || intro).after(clocks);
}

  function appendDefinition(list, term, value) {
    if (value === null || value === undefined || value === '' || Array.isArray(value) && !value.length) return;
    append(list, 'dt', '', term);
    append(list, 'dd', '', Array.isArray(value) ? value.filter(Boolean).join('; ') : value);
  }

  function appendSourceLink(documentObject, parent, resolved) {
    const selected = resolved && resolved.selected;
    const record = selected && selected.record || {};
    const item = append(parent, 'li');
    const label = publicNarrative(record.title || record.publisher, resolved && resolved.sourceId || 'Source');
    if (record.url) {
      const link = append(item, 'a', '', label);
      link.href = record.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else append(item, 'span', '', label);
    const metadata = [
      publicNarrative(record.publisher),
      record.publicationDate,
      publicNarrative(record.role),
      publicNarrative(selected && selected.packageLabel)
    ].filter(Boolean);
    if (metadata.length) append(item, 'small', '', ` — ${metadata.join(' · ')}`);
    if (record.supports) append(item, 'small', '', ` ${publicNarrative(record.supports, '')}`);
    if (record.context) append(item, 'div', 'source-context', publicNarrative(record.context, ''));
    return item;
  }

  function appendSourceResolution(documentObject, parent, resolved) {
    if (!resolved || resolved.status === 'missing-source' || resolved.status === 'missing-variant') {
      append(parent, 'p', 'source-resolution-note', `${resolved && resolved.sourceId || 'Source'} — this source could not be matched to a readable source entry.`);
      return;
    }
    if (resolved.status === 'resolved') {
      const list = append(parent, 'ul', 'source-link-list');
      appendSourceLink(documentObject, list, resolved);
      return;
    }
    const details = append(parent, 'details', 'source-variants shared-source-variants');
    details.dataset.phase5SourceVariants = resolved.sourceId;
    append(details, 'summary', '', `Preserved source versions (${resolved.variants.length})`);
    append(details, 'p', 'source-variant-note', 'This source appears differently in preserved evidence packages, so Atlas keeps each version rather than silently choosing one.');
    const list = append(details, 'ul', 'source-link-list source-variant-list');
    resolved.variants.forEach(variant => appendSourceLink(documentObject, list, { sourceId: resolved.sourceId, selected: variant }));
  }

  const EvidenceDrawer = Object.freeze({
    create(context, item, options) {
      const documentObject = context.documentObject;
      const services = context.services;
      invariant(services && services.sourceResolver && services.actorIdentity && services.locationResolver, 'Shared evidence services are unavailable');
      const directReferences = item && (item.source_references || item.source_refs) || [];
      const listedIds = item && (item.source_ids || item.sources) || [];
      const references = [
        ...directReferences.map(reference => typeof reference === 'string' ? { source_id: reference } : reference),
        ...(Array.isArray(listedIds) ? listedIds : []).filter(value => typeof value === 'string' && !directReferences.some(reference => (typeof reference === 'string' ? reference : reference.source_id) === value)).map(sourceId => ({ source_id: sourceId }))
      ].filter((reference, index, rows) => reference && reference.source_id && rows.findIndex(row => row.source_id === reference.source_id && row.variant_key === reference.variant_key) === index);
      const relatedRecords = options && options.relatedRecords || [];
      const localSources = options && options.localSources || {};
      const details = element(documentObject, 'details', 'evidence-drawer');
      details.dataset.component = 'SharedEvidenceDrawer';
      append(details, 'summary', '', references.length || relatedRecords.length
        ? `Evidence (${references.length + relatedRecords.length})`
        : 'Evidence');
      const body = append(details, 'div', 'evidence-drawer-body');
      const layerRows = evidenceLayerRows(item, references);
      if (layerRows.length) { const layers = append(body, 'dl', 'evidence-layer-list'); layerRows.forEach(([term, value]) => { append(layers, 'dt', '', term); append(layers, 'dd', '', publicNarrative(value)); }); }
      addEvidenceRoleGuide(body);
      if (options && options.technicalId) {
        const metadata = append(body, 'dl', 'evidence-facts technical-record-metadata');
        appendDefinition(metadata, options.technicalIdLabel || 'Stable record ID', options.technicalId);
      }
      if (item && item.event_id) {
        const record = item.event && typeof item.event === 'object' ? item.event : item;
        const temporal = eventTemporalValues(item);
        const status = eventEvidenceValues(item);
        const actorValues = item.actor_ids || record.actor_ids || record.actors || [];
        const locationValues = item.location_ids || record.location_ids || [];
        const facts = append(body, 'dl', 'evidence-facts');
        appendDefinition(facts, 'Event ID', item.event_id);
        appendDefinition(facts, 'Event summary', firstText(record.summary, record.observed_fact, record.headline, item.summary));
        appendDefinition(facts, 'Event time', temporal.occurred);
        appendDefinition(facts, 'Known at the time', temporal.knownBy);
        appendDefinition(facts, 'Added later', temporal.revisionKnownAt);
        appendDefinition(facts, 'Actors', (Array.isArray(actorValues) ? actorValues : [actorValues]).map(value => services.actorIdentity.resolve(value).label));
        appendDefinition(facts, 'Locations', (Array.isArray(locationValues) ? locationValues : [locationValues]).map(value => {
          const location = services.locationResolver.resolve(value);
          return location ? location.label : typeof value === 'string' ? value : null;
        }));
        appendDefinition(facts, 'Evidence support', status.explicitSupport && (DISPLAY_TERMS[status.explicitSupport] || plainLabel(status.explicitSupport, 'Evidence support recorded')));
        appendDefinition(facts, 'Evidence status', status.status && (DISPLAY_TERMS[status.status] || plainLabel(status.status, 'Evidence status recorded')));
        appendDefinition(facts, 'Dispute status', status.disputeStatus && (DISPLAY_TERMS[status.disputeStatus] || plainLabel(status.disputeStatus, 'Dispute status recorded')));
        appendDefinition(facts, 'Disputed by', status.disputedBy && (DISPLAY_TERMS[status.disputedBy] || plainLabel(status.disputedBy, 'Recorded disputing party')));
        appendDefinition(facts, 'Unresolved evidence', status.unresolved);
      }
      if (!references.length && !relatedRecords.length) {
        append(body, 'p', '', 'No source links are attached to this summarized view.');
        return details;
      }
      if (references.length) {
        append(body, 'h4', '', 'Source reporting');
        references.forEach(reference => {
          let resolved = services.sourceResolver.resolveReference(reference);
          if (resolved.status === 'missing-source' && localSources[reference.source_id]) {
            resolved = services.sourceResolver.resolveLocal(reference.source_id, localSources[reference.source_id]);
          }
          appendSourceResolution(documentObject, body, resolved);
        });
      }
      if (relatedRecords.length) {
        append(body, 'h4', '', 'Related records');
        const list = append(body, 'ul', 'source-link-list record-reference-list');
        relatedRecords.forEach(recordId => {
          const itemNode = append(list, 'li');
          const link = append(itemNode, 'a', '', recordId);
          link.href = routeHref('timeline.chronology', { event: recordId });
        });
      }
      return details;
    }
  });

  function relationCandidates(record) {
    const nested = record && record.event && typeof record.event === 'object' ? record.event : {};
    return [record && record.facility_ref, record && record.facility_id, record && record.location_ref, record && record.map_ref, nested.facility_ref, nested.location_ref]
      .flatMap(value => Array.isArray(value) ? value : [value]).filter(Boolean);
  }

  function validMapPoint(point) {
    return Array.isArray(point) && point.length >= 2
      && point[0] !== null && point[0] !== undefined && point[0] !== ''
      && point[1] !== null && point[1] !== undefined && point[1] !== ''
      && Number.isFinite(Number(point[0])) && Number.isFinite(Number(point[1]))
      && Number(point[0]) >= -90 && Number(point[0]) <= 90
      && Number(point[1]) >= -180 && Number(point[1]) <= 180;
  }

  function pointFromRecord(record, locationResolver, relatedRecords) {
    if (!record || typeof record !== 'object') return null;
    const nested = record.event && typeof record.event === 'object' ? record.event : {};
    const rawIds = record.location_ids || nested.location_ids || (record.location_id ? [record.location_id] : nested.location_id ? [nested.location_id] : []);
    const ids = (Array.isArray(rawIds) ? rawIds : [rawIds]).filter(Boolean);
    let canonicalReferenceResolved = false;
    for (const id of ids) {
      const location = locationResolver && locationResolver.resolve(id);
      if (!location) continue;
      canonicalReferenceResolved = true;
      if (!validMapPoint([location.latitude, location.longitude])) continue;
      return {
        lat: location.latitude,
        lon: location.longitude,
        label: publicNarrative(location.label, record.event_id || 'Mapped record'),
        precision: plainLabel(location.precision, 'Recorded location')
      };
    }
    if (canonicalReferenceResolved) return null;
    const relations = relationCandidates(record);
    if (relations.length && Array.isArray(relatedRecords)) {
      const related = relatedRecords.find(item => {
        const identities = [item && item.location_id, item && item.facility_id, item && item.id, ...(Array.isArray(item && item.legacy_ids) ? item.legacy_ids : [])];
        return relations.some(reference => identities.includes(reference));
      });
      if (related) {
        const resolved = pointFromRecord(related, locationResolver, []);
        if (resolved) return { ...resolved, label: publicNarrative(record.name || record.title || related.name, resolved.label) };
      }
    }
    const candidates = [record, record.location, record.coordinate, nested.location, record.locations && record.locations[0]];
    for (const candidate of candidates) {
      if (!candidate || typeof candidate !== 'object') continue;
      const latValue = candidate.latitude === undefined ? candidate.lat : candidate.latitude;
      const lonValue = candidate.longitude === undefined ? candidate.lon : candidate.longitude;
      if (latValue === null || latValue === undefined || latValue === '' || lonValue === null || lonValue === undefined || lonValue === '') continue;
      const lat = Number(latValue);
      const lon = Number(lonValue);
      if (!validMapPoint([lat, lon])) continue;
      return {
        lat,
        lon,
        label: publicNarrative(record.name || record.facility_name || candidate.name || record.event_id || record.id, 'Mapped record'),
        precision: plainLabel(candidate.precision || record.coordinate_precision || record.geographic_precision || record.location && record.location.precision, 'Recorded location')
      };
    }
    return null;
  }

  function routeAuthority(route) {
    const authority = route && (route.authority_class || route.route_authority || route.geometry_authority);
    return ['DOCUMENTED_TRACK', 'DOCUMENTED_CORRIDOR', 'SCHEMATIC_REFERENCE_ROUTE'].includes(authority) ? authority : null;
  }

  function routeGeometry(route) {
    if (!route || !routeAuthority(route)) return [];
    const coordinates = route.geometry && route.geometry.type === 'LineString' ? route.geometry.coordinates.map(point => [point[1], point[0]]) : route.coords;
    return asArray(coordinates).map(point => [Number(point && point[0]), Number(point && point[1])]).filter(validMapPoint);
  }

  function pointAlongPolyline(coordinates, fraction) {
    const points = asArray(coordinates);
    if (!points.length) return null;
    if (points.length === 1) return points[0].slice();
    const lengths = points.slice(1).map((point, index) => Math.hypot(point[0] - points[index][0], point[1] - points[index][1]));
    const total = lengths.reduce((sum, value) => sum + value, 0);
    if (!total) return points[0].slice();
    let target = Math.max(0, Math.min(1, Number(fraction) || 0)) * total;
    for (let index = 0; index < lengths.length; index += 1) {
      if (target > lengths[index]) { target -= lengths[index]; continue; }
      const ratio = lengths[index] ? target / lengths[index] : 0;
      return [
        points[index][0] + (points[index + 1][0] - points[index][0]) * ratio,
        points[index][1] + (points[index + 1][1] - points[index][1]) * ratio
      ];
    }
    return points[points.length - 1].slice();
  }

  function normalizeBounds(value) {
    if (!value) return null;
    if (Array.isArray(value) && value.length === 2 && value.every(point => Array.isArray(point) && point.length >= 2)) {
      const bounds = value.map(point => [Number(point[0]), Number(point[1])]);
      return bounds.every(validMapPoint) ? bounds : null;
    }
    if (typeof value === 'object') {
      const south = Number(value.south === undefined ? value.min_lat : value.south);
      const west = Number(value.west === undefined ? value.min_lon : value.west);
      const north = Number(value.north === undefined ? value.max_lat : value.north);
      const east = Number(value.east === undefined ? value.max_lon : value.east);
      if ([south, west, north, east].every(Number.isFinite) && validMapPoint([south, west]) && validMapPoint([north, east])) return [[south, west], [north, east]];
    }
    return null;
  }

  function normalizeFootprint(value) {
    if (!value) return null;
    let coordinates = value;
    let geoJsonOrder = false;
    if (value.type === 'Polygon') { coordinates = value.coordinates && value.coordinates[0]; geoJsonOrder = true; }
    if (!Array.isArray(coordinates) || coordinates.length < 3) return null;
    const result = coordinates.map(point => geoJsonOrder ? [Number(point && point[1]), Number(point && point[0])] : [Number(point && point[0]), Number(point && point[1])]);
    return result.every(validMapPoint) ? result : null;
  }

  function safeImageUrl(value) {
    if (typeof value !== 'string' || !value) return null;
    if (/^data:image\/(?:png|jpeg|webp);base64,/i.test(value)) return value;
    const authorized = root.ATLAS_AUTHORIZED_MEDIA && root.ATLAS_AUTHORIZED_MEDIA[value];
    return authorized || null;
  }

  function imageryPayloads(record) {
    if (!record || typeof record !== 'object') return [];
    const nested = record.imagery || record.bda || record.event && (record.event.imagery || record.event.bda);
    if (nested) return asArray(Array.isArray(nested) ? nested : [nested]).filter(value => value && typeof value === 'object').map(value => ({ ...value, evidence_record: record }));
    const imageryShape = record.damage_imagery_source_ids || record.image_url || record.thumbnail_url || record.image_bounds || record.georeferenced_bounds || record.footprint || record.corners || record.imagery_type || record.observation_id && record.observation;
    return imageryShape ? [record] : [];
  }

  function imageryDescriptor(record, locationResolver, relatedRecords) {
    const evidenceRecord = record && record.evidence_record || record;
    const bounds = normalizeBounds(record && (record.georeferenced_bounds || record.image_bounds || record.bounds));
    const footprintValue = record && (record.footprint || record.corners || (record.geometry && record.geometry.type === 'Polygon' ? record.geometry : null));
    const footprint = normalizeFootprint(footprintValue);
    const imageUrl = safeImageUrl(record && (record.image_url || record.thumbnail_url || record.asset_path));
    const point = pointFromRecord(evidenceRecord, locationResolver, relatedRecords);
    const reliability = String(record && (record.geolocation_precision || record.geographic_precision || record.precision || record.coordinate_precision || record.coordinate && record.coordinate.precision) || '').toLowerCase();
    const reliable = record && record.geolocation_reliable !== false && !/(unknown|unresolved|unreliable)/.test(reliability);
    const tier = bounds && imageUrl && reliable ? 'A' : footprint && reliable ? 'B' : point ? 'C' : 'D';
    return Object.freeze({ record, evidenceRecord, bounds, footprint, imageUrl, point, tier });
  }

  function mapTitle(record, fallback) {
    const nested = record && record.event || {};
    return publicNarrative(record && (record.name || record.title || record.facility_name || record.target || record.label) || nested.title || nested.summary, fallback || 'Recorded evidence');
  }

  function mapDate(record) {
    const nested = record && record.event || {};
    const value = record && (record.date || record.capture_date || record.publication_date || record.imagery_date) || record && record.timeline && record.timeline.date || nested.date;
    return value ? readableDate(value) : '';
  }

  function mapRecordKeys(record) {
    if (!record || typeof record !== 'object') return [];
    const nested = record.event && typeof record.event === 'object' ? record.event : {};
    return [...new Set([
      record.event_id, record.facility_id, record.loss_id, record.shipping_id, record.economic_id,
      record.observation_id, record.overlay_id, record.casualty_id, record.movement_id, record.id,
      nested.event_id, nested.id
    ].filter(Boolean).map(String))];
  }

  function evidenceEnvelope(record) {
    const nested = record && record.event || {};
    return {
      source_ids: [record && record.source_ids, record && record.sources, record && record.damage_imagery_source_ids, nested.source_ids].flatMap(value => asArray(value)).filter(value => typeof value === 'string')
    };
  }

  function routeSources(route) {
    const localSources = {};
    const sourceIds = [];
    asArray(route && route.sources).forEach((source, index) => {
      if (!Array.isArray(source) || !source[0]) return;
      const sourceId = `${route.id || 'ROUTE'}-SOURCE-${index + 1}`;
      sourceIds.push(sourceId);
      localSources[sourceId] = { title: source[0], url: source[1] || null, publisher: 'Route evidence source' };
    });
    return { sourceIds, localSources };
  }

  function routeViewport(routeKey) {
    if (String(routeKey).startsWith('hormuz.')) return [[22.4, 50.8], [28.9, 60.8]];
    if (String(routeKey).startsWith('military.')) return [[22.5, 42.0], [40.5, 67.5]];
    if (String(routeKey).startsWith('timeline.')) return [[11.0, 32.0], [40.5, 67.5]];
    return [[11.0, 32.0], [40.5, 67.5]];
  }

  function geometryPoints(geometry) {
    if (!geometry || typeof geometry !== 'object') return [];
    const points = [];
    const visit = value => {
      if (!Array.isArray(value)) return;
      if (value.length >= 2 && Number.isFinite(Number(value[0])) && Number.isFinite(Number(value[1]))) {
        const point = [Number(value[1]), Number(value[0])];
        if (validMapPoint(point)) points.push(point);
        return;
      }
      value.forEach(visit);
    };
    visit(geometry.coordinates);
    return points;
  }

  function deriveMapViewport(pointRecords, routes, imagery, countryFeatures, fallback) {
    const coordinates = [];
    asArray(pointRecords).forEach(item => {
      const point = item && item.point ? [item.point.lat, item.point.lon] : item;
      if (validMapPoint(point)) coordinates.push(point.map(Number));
    });
    asArray(routes).forEach(route => routeGeometry(route).forEach(point => coordinates.push(point)));
    asArray(imagery).forEach(item => {
      if (item && item.bounds) item.bounds.forEach(point => { if (validMapPoint(point)) coordinates.push(point.map(Number)); });
      if (item && item.footprint) item.footprint.forEach(point => { if (validMapPoint(point)) coordinates.push(point.map(Number)); });
      if (item && item.point && validMapPoint([item.point.lat, item.point.lon])) coordinates.push([item.point.lat, item.point.lon]);
    });
    asArray(countryFeatures).forEach(feature => geometryPoints(feature && feature.geometry).forEach(point => coordinates.push(point)));
    if (!coordinates.length) return Object.freeze({ bounds: fallback, derived: false, coordinateCount: 0 });
    const latitudes = coordinates.map(point => point[0]);
    const longitudes = coordinates.map(point => point[1]);
    let south = Math.min(...latitudes); let north = Math.max(...latitudes);
    let west = Math.min(...longitudes); let east = Math.max(...longitudes);
    if (south === north) { south = Math.max(-90, south - .75); north = Math.min(90, north + .75); }
    if (west === east) { west = Math.max(-180, west - .75); east = Math.min(180, east + .75); }
    return Object.freeze({ bounds: Object.freeze([[south, west], [north, east]].map(point => Object.freeze(point))), derived: true, coordinateCount: coordinates.length });
  }

  function countryKey(value) {
    const normalized = String(value || '').trim().toLowerCase();
    if (normalized === 'türkiye' || normalized === 'turkiye') return 'turkey';
    if (normalized.startsWith('yemen')) return 'yemen';
    return normalized;
  }

  const MapView = Object.freeze({
    pointFromRecord,
    pointAlongPolyline,
    routeGeometry,
    imageryDescriptor,
    deriveMapViewport,
    create(context, options) {
      const documentObject = context.documentObject;
      const section = element(documentObject, 'section', 'context-map');
      section.dataset.component = 'MapView';
      section.dataset.mapScope = options && options.scope || 'context';
      append(section, 'h2', '', options && options.title || 'Geographic context');
      const records = asArray(options && options.records);
      const relatedRecords = asArray(options && options.relatedRecords);
      const localSources = options && options.localSources || {};
      const routes = asArray(options && options.routes).filter(route => routeGeometry(route).length > 1);
      const imagery = records.flatMap(record => imageryPayloads(record).map(payload => imageryDescriptor(payload, context.services.locationResolver, relatedRecords)));
      const imageryRecords = new Set(imagery.map(item => item.evidenceRecord));
      const points = records.filter(record => !imageryRecords.has(record)).map(record => ({ record, point: pointFromRecord(record, context.services.locationResolver, relatedRecords) })).filter(item => item.point);
      imagery.filter(item => item.point && ['C'].includes(item.tier)).forEach(item => points.push({ record: item.evidenceRecord, point: item.point, imagery: item }));
      const groups = new Map();
      points.forEach(item => {
        const key = `${item.point.lat.toFixed(6)},${item.point.lon.toFixed(6)}`;
        if (!groups.has(key)) groups.set(key, { point: item.point, items: [] });
        groups.get(key).items.push(item);
      });
      const geography = root.ATLAS_REFERENCE_GEOGRAPHY;
      const countryNames = asArray(options && options.countryNames).map(countryKey).filter(Boolean);
      const selectedCountryFeatures = geography && geography.type === 'FeatureCollection'
        ? geography.features.filter(feature => feature.properties && feature.properties.layer === 'regional_50m' && countryNames.includes(countryKey(feature.properties.name)))
        : [];
      const routeKey = context.route && context.route.key || '';
      const fallbackViewport = options && options.fallbackViewport || routeViewport(routeKey);
      const viewportInfo = options && options.viewportOverride ? Object.freeze({ bounds: normalizeBounds(options.viewportOverride) || fallbackViewport, derived: false, coordinateCount: points.length }) : deriveMapViewport(points, routes, imagery, selectedCountryFeatures, fallbackViewport);
      const viewport = viewportInfo.bounds;
      section.dataset.mapExtentSource = viewportInfo.derived ? 'visible-records' : 'deterministic-fallback';
      section.dataset.mapBounds = JSON.stringify(viewport);
      section.dataset.mapRouteModes = Array.from(new Set(routes.map(route => String(route.mode || '').toLowerCase()).filter(Boolean))).sort().join(',');
      if (countryNames.length) section.dataset.mapCountries = countryNames.join(',');
      append(section, 'p', '', options && options.description || (groups.size
        ? `${groups.size.toLocaleString()} source-linked locations are shown. Geographic precision follows the underlying record.`
        : 'No source-supported point coordinates are available for these records. Reference geography remains available for context.'));
      if (options && options.contextNote) append(section, 'p', 'map-context-note', options.contextNote);

      const mapHost = append(section, 'div', 'atlas-leaflet-map');
      mapHost.setAttribute('role', 'region');
      mapHost.setAttribute('aria-label', `${options && options.title || 'Evidence map'}; ${groups.size} mapped locations`);
      mapHost.tabIndex = 0;
      const cardHost = append(section, 'div', 'map-selection-card');
      cardHost.hidden = true;
      cardHost.setAttribute('aria-live', 'polite');
      const imageryLayers = new Map();
      const renderEvidenceCard = (record, extra) => {
        cardHost.replaceChildren();
        cardHost.hidden = false;
        const card = append(cardHost, 'article', 'map-card');
        append(card, 'p', 'card-kicker', extra && extra.kicker || 'Mapped evidence');
        append(card, 'h3', '', mapTitle(record, extra && extra.title));
        const date = mapDate(record);
        if (date) append(card, 'p', 'record-status', date);
        const nested = record && record.event || {};
        const summary = publicNarrative(record && (record.summary || record.observation || record.note || record.limitations || record.assessment) || nested.summary, extra && extra.text || 'This location is supplied by the current evidence record.');
        append(card, 'p', '', summary);
        if (extra && extra.meta) append(card, 'p', 'map-card-meta', extra.meta);
        const envelope = evidenceEnvelope(extra && extra.evidenceRecord || record);
        if (envelope.source_ids.length) card.append(EvidenceDrawer.create(context, envelope, { relatedRecords: relatedRecordsFrom(extra && extra.evidenceRecord || record), localSources }));
        const close = append(card, 'button', 'map-card-close', 'Close map card');
        close.type = 'button';
        close.addEventListener('click', () => { cardHost.hidden = true; cardHost.replaceChildren(); mapHost.focus(); });
      };
      const L = root.L;
      if (L && geography && geography.type === 'FeatureCollection') {
        const map = L.map(mapHost, { attributionControl: false, scrollWheelZoom: false, zoomControl: true, minZoom: 1, maxZoom: 10, worldCopyJump: false });
        ['reference', 'routes', 'imagery', 'evidence', 'labels'].forEach((name, index) => {
          map.createPane(`atlas-${name}`);
          map.getPane(`atlas-${name}`).style.zIndex = String(210 + index * 80);
        });
        const hormuzOnly = viewport[0][0] >= 22.4 && viewport[1][0] <= 28.9 && viewport[0][1] >= 50.8 && viewport[1][1] <= 60.8;
        const detailLayer = hormuzOnly ? 'hormuz_10m' : 'regional_50m';
        const visibleReferenceLayers = hormuzOnly ? new Set(['hormuz_10m']) : new Set(['western_context_110m', 'regional_50m']);
        const features = geography.features.filter(feature => feature.properties && visibleReferenceLayers.has(feature.properties.layer));
        const referenceLand = L.geoJSON({ type: 'FeatureCollection', features }, {
          pane: 'atlas-reference', interactive: false,
          style: feature => {
            const contextLayer = feature && feature.properties && feature.properties.layer === 'western_context_110m';
            return { color: contextLayer ? '#5d7482' : '#78909d', weight: contextLayer ? .65 : detailLayer === 'hormuz_10m' ? 1.25 : .9, opacity: contextLayer ? .8 : .95, fillColor: contextLayer ? '#203541' : '#263f4d', fillOpacity: 1, className: 'atlas-reference-land' };
          }
        }).addTo(map);
        section.dataset.mapReferenceSurface = 'filled-land';
        section.dataset.mapReferenceLayers = Array.from(visibleReferenceLayers).join(',');
        if (selectedCountryFeatures.length) {
          L.geoJSON({ type: 'FeatureCollection', features: selectedCountryFeatures }, {
            pane: 'atlas-evidence', interactive: false,
            style: { color: '#f0c875', weight: 1.8, fillColor: '#8f6f2e', fillOpacity: .28, dashArray: '5 4' }
          }).addTo(map);
        }
        routes.forEach(route => {
          const coordinates = routeGeometry(route);
          const authority = routeAuthority(route);
          const mode = String(route.mode || 'transport').toLowerCase();
          const maritime = mode === 'maritime';
          const pipeline = mode === 'pipeline';
          const line = L.polyline(coordinates, {
            pane: 'atlas-routes', color: maritime ? '#7fcbe8' : pipeline ? '#e9b96e' : '#c6a8ee', weight: pipeline ? 5 : 4, opacity: .92,
            dashArray: maritime ? null : pipeline ? '13 8' : '3 7', lineCap: pipeline ? 'butt' : 'round'
          }).addTo(map);
          const lineElement = line.getElement && line.getElement();
          if (lineElement) { lineElement.dataset.routeMode = mode; lineElement.dataset.routeId = route.id || ''; }
          line.on('click', () => {
            const sources = routeSources(route);
            cardHost.replaceChildren(); cardHost.hidden = false;
            const card = append(cardHost, 'article', 'map-card');
            append(card, 'p', 'card-kicker', authority === 'SCHEMATIC_REFERENCE_ROUTE' ? 'Schematic reference route' : authority === 'DOCUMENTED_TRACK' ? 'Documented track' : 'Documented corridor');
            append(card, 'h3', '', publicNarrative(route.name, 'Transport route'));
            append(card, 'p', '', publicNarrative(route.note, 'The stored route geometry is shown in sequence.'));
            append(card, 'p', 'map-card-meta', maritime ? 'Schematic · not live vessel tracking.' : pipeline ? 'Schematic · not a surveyed pipeline alignment or targeting-quality geometry.' : 'Schematic · not exact rail alignment, live movement, or targeting-quality geometry.');
            if (sources.sourceIds.length) card.append(EvidenceDrawer.create(context, { source_ids: sources.sourceIds }, { localSources: sources.localSources }));
            const close = append(card, 'button', 'map-card-close', 'Close map card'); close.type = 'button'; close.addEventListener('click', () => { cardHost.hidden = true; cardHost.replaceChildren(); mapHost.focus(); });
          });
          const flowPoint = pointAlongPolyline(coordinates, .58);
          if (flowPoint) L.marker(flowPoint, { pane: 'atlas-routes', interactive: false, icon: L.divIcon({ className: `route-flow-marker route-flow-${mode}`, html: `<span aria-hidden="true">${maritime ? '›' : pipeline ? '◆' : 'Ⅱ'}</span>`, iconSize: [24, 24] }) }).addTo(map);
        });
        let selectedOverlay = null;
        imagery.forEach((item, index) => {
          const title = mapTitle(item.evidenceRecord, item.point && item.point.label || `Imagery record ${index + 1}`);
          if (item.tier === 'A') {
            const overlay = L.imageOverlay(item.imageUrl, item.bounds, { pane: 'atlas-imagery', opacity: .56, alt: `${title} imagery overlay`, interactive: true }).addTo(map);
            imageryLayers.set(item, overlay);
            overlay.on('click', () => { if (selectedOverlay && selectedOverlay !== overlay) selectedOverlay.setOpacity(.36); selectedOverlay = overlay; overlay.setOpacity(.72); renderEvidenceCard(item.evidenceRecord, { kicker: 'Georeferenced imagery', meta: 'The evidence record supplies reliable image bounds.', evidenceRecord: item.evidenceRecord }); });
          } else if (item.tier === 'B') {
            const footprintLayer = L.polygon(item.footprint, { pane: 'atlas-imagery', color: '#e9c983', weight: 2, fillOpacity: .18 }).addTo(map);
            imageryLayers.set(item, footprintLayer);
            footprintLayer.on('click', () => renderEvidenceCard(item.evidenceRecord, { kicker: 'Imagery footprint', meta: 'The evidence record supplies a footprint; the preview is not stretched into a false rectangle.', evidenceRecord: item.evidenceRecord }));
          }
        });
        const keyboardMarkers = [];
        const recordFocusTargets = new Map();
        groups.forEach(group => {
          const count = group.items.length;
          const label = count > 1 ? `${count} records at ${group.point.label}` : group.point.label;
          const marker = L.marker([group.point.lat, group.point.lon], {
            pane: 'atlas-evidence', keyboard: true, title: label,
            icon: L.divIcon({ className: `evidence-map-marker${count > 1 ? ' marker-cluster' : ''}`, html: `<span aria-hidden="true">${count > 1 ? count : '•'}</span>`, iconSize: [count > 1 ? 34 : 26, count > 1 ? 34 : 26] })
          }).addTo(map);
          keyboardMarkers.push(marker);
          group.items.forEach(item => mapRecordKeys(item.record).forEach(key => recordFocusTargets.set(key, { marker, point: group.point })));
          marker.on('click', () => {
            if (count === 1) {
              const item = group.items[0];
              const imageryMeta = item.imagery ? 'Source imagery is linked in the record.' : `${group.point.precision}.`;
              renderEvidenceCard(item.record, { kicker: item.imagery ? 'Location-linked imagery' : 'Mapped evidence', title: item.point.label, meta: imageryMeta, evidenceRecord: item.record });
              return;
            }
            cardHost.replaceChildren(); cardHost.hidden = false;
            const card = append(cardHost, 'article', 'map-card');
            append(card, 'p', 'card-kicker', 'Shared recorded location');
            append(card, 'h3', '', `${count} records at ${group.point.label}`);
            const list = append(card, 'ul', 'map-card-records');
            group.items.forEach(item => {
              const row = append(list, 'li');
              const button = append(row, 'button', 'map-record-button', mapTitle(item.record, item.point.label));
              button.type = 'button'; button.addEventListener('click', () => renderEvidenceCard(item.record, { kicker: item.imagery ? 'Location-linked imagery' : 'Mapped evidence', title: item.point.label, evidenceRecord: item.record }));
            });
          });
        });
        const fitVisibleGeography = () => map.fitBounds(viewport, { padding: options && options.padding || [20, 20], maxZoom: options && options.maxZoom || 7, animate: false });
        fitVisibleGeography();
        map._atlasDataBounds = viewport;
        map._atlasExtentSource = viewportInfo.derived ? 'visible-records' : 'deterministic-fallback';
        keyboardMarkers.forEach(marker => {
          const markerElement = marker.getElement();
          if (!markerElement) return;
          markerElement.addEventListener('keydown', event => {
            if (event.key !== ' ' && event.code !== 'Space' && event.key !== 'Spacebar') return;
            event.preventDefault(); marker.fire('click');
          }, true);
        });
        const routeHeavy = routes.length > 1;
        const campaignReferenceNames = new Set(['Iran', 'Iraq', 'Saudi Arabia', 'Israel / Palestinian territories', 'United Arab Emirates', 'Oman', 'Red Sea', 'Persian Gulf', 'Strait of Hormuz']);
        const routeReferenceNames = new Set(['Iran', 'Saudi Arabia', 'Red Sea', 'Persian Gulf']);
        const allowedReferenceNames = options && options.referenceLabelNames
          ? new Set(asArray(options.referenceLabelNames))
          : routeHeavy ? routeReferenceNames : routeKey === 'military.campaigns' ? campaignReferenceNames : null;
        const windowWidth = Number(context.windowObject && context.windowObject.innerWidth || 1440);
        const compactLabelMode = windowWidth <= 390;
        const referenceLabels = asArray(geography.metadata && geography.metadata.labels)
          .filter(label => !allowedReferenceNames || allowedReferenceNames.has(label.label))
          .map(label => ({ ...label, priority: compactLabelMode ? (label.kind === 'water' ? 0 : 1) : (label.kind === 'water' ? 1 : 2) }));
        const suppliedContextLabels = asArray(options && options.contextLabels);
        const derivedContextLabels = (suppliedContextLabels.length ? suppliedContextLabels : routeHeavy ? routeContextLabels(routes, true) : [])
          .map(label => ({ ...label, priority: compactLabelMode ? 2 : Number(label.priority ?? 0) }));
        const visibleLabels = [...referenceLabels, ...derivedContextLabels]
          .filter((label, index, labels) => label && Number.isFinite(Number(label.lat)) && Number.isFinite(Number(label.lon)) && labels.findIndex(candidate => candidate && candidate.label === label.label && Number(candidate.lat) === Number(label.lat) && Number(candidate.lon) === Number(label.lon)) === index)
          .filter(label => label.lat >= viewport[0][0] && label.lat <= viewport[1][0] && label.lon >= viewport[0][1] && label.lon <= viewport[1][1])
          .sort((left, right) => Number(left.priority ?? 2) - Number(right.priority ?? 2));
        const automaticLabelLimit = routeHeavy ? (windowWidth <= 390 ? 12 : windowWidth <= 768 ? 12 : 14) : routeKey === 'military.campaigns' ? (windowWidth <= 390 ? 10 : windowWidth <= 768 ? 10 : 10) : Number.POSITIVE_INFINITY;
        const configuredLabelLimit = Number(options && options.labelLimit);
        const labelLimit = Number.isFinite(configuredLabelLimit) && configuredLabelLimit > 0 ? configuredLabelLimit : automaticLabelLimit;
        const renderedLabels = visibleLabels.slice(0, labelLimit);
        section.dataset.mapLabelPolicy = routeHeavy ? 'route-endpoints-prioritized' : routeKey === 'military.campaigns' ? 'theater-context-prioritized' : 'viewport-reference';
        section.dataset.mapLabelCount = String(renderedLabels.length);
        const labelMarkers = [];
        renderedLabels.forEach(label => {
          const marker = L.marker([label.lat, label.lon], { pane: 'atlas-labels', interactive: false, icon: L.divIcon({ className: `reference-map-label ${label.kind || ''}`, html: `<span>${String(label.label).replace(/[<>&]/g, '')}</span>`, iconSize: null }) }).addTo(map);
          labelMarkers.push(marker);
        });
        const declutterReferenceLabels = () => {
          const nodes = labelMarkers.map(marker => marker.getElement()).filter(Boolean);
          nodes.forEach(node => { node.style.display = ''; });
          if (windowWidth > 768) { section.dataset.mapVisibleLabelCount = String(nodes.length); return; }
          const kept = [];
          const hostRect = mapHost.getBoundingClientRect();
          const maxVisible = windowWidth <= 390 ? (routeHeavy ? 6 : 7) : (routeHeavy ? 9 : 10);
          nodes.forEach(node => {
            const span = node.querySelector('span') || node;
            const rect = span.getBoundingClientRect();
            const clipped = rect.left < hostRect.left + 4 || rect.right > hostRect.right - 4 || rect.top < hostRect.top + 4 || rect.bottom > hostRect.bottom - 4;
            if (clipped) { node.style.display = 'none'; return; }
            const box = { left: rect.left - 4, right: rect.right + 4, top: rect.top - 3, bottom: rect.bottom + 3 };
            const collides = kept.some(prior => !(box.right <= prior.left || box.left >= prior.right || box.bottom <= prior.top || box.top >= prior.bottom));
            if (collides || kept.length >= maxVisible) node.style.display = 'none';
            else kept.push(box);
          });
          section.dataset.mapVisibleLabelCount = String(kept.length);
        };
        map.on('zoomend moveend', declutterReferenceLabels);
        mapHost.addEventListener('keydown', event => { if (event.key === 'Escape' && !cardHost.hidden) { event.preventDefault(); cardHost.hidden = true; cardHost.replaceChildren(); } });
        if (root.requestAnimationFrame) root.requestAnimationFrame(() => {
          if (!section.isConnected || !map._mapPane) return;
          map.invalidateSize(false); fitVisibleGeography(); declutterReferenceLabels();
        });
        section._atlasHasRecord = value => {
          const keys = typeof value === 'string' ? [value] : mapRecordKeys(value);
          return keys.some(key => recordFocusTargets.has(String(key)));
        };
        section._atlasFocusRecord = value => {
          const keys = typeof value === 'string' ? [value] : mapRecordKeys(value);
          const target = keys.map(key => recordFocusTargets.get(String(key))).find(Boolean);
          if (!target) return false;
          map.panTo([target.point.lat, target.point.lon], { animate: false });
          target.marker.fire('click');
          mapHost.focus();
          return true;
        };
        section.dataset.mapSelectableRecords = String(recordFocusTargets.size);
        section._atlasMap = map;
      } else {
        append(mapHost, 'p', 'empty-state', 'The authorized local reference geography is unavailable. Textual locations remain below.');
      }
      const routeControls = routes.length ? append(section, 'div', 'map-route-controls') : null;
      if (routeControls) routes.forEach(route => {
        const button = append(routeControls, 'button', 'map-route-button', publicNarrative(route.name, 'Transport route'));
        button.type = 'button'; button.dataset.routeId = route.id || ''; button.dataset.routeMode = String(route.mode || '').toLowerCase();
        button.addEventListener('click', () => {
          const sources = routeSources(route);
          cardHost.replaceChildren(); cardHost.hidden = false;
          const card = append(cardHost, 'article', 'map-card');
          append(card, 'p', 'card-kicker', routeAuthority(route) === 'SCHEMATIC_REFERENCE_ROUTE' ? 'Schematic reference route' : plainLabel(routeAuthority(route), 'Documented route'));
          append(card, 'h3', '', publicNarrative(route.name, 'Transport route'));
          append(card, 'p', '', publicNarrative(route.note));
          const mode = String(route.mode || '').toLowerCase();
          append(card, 'p', 'map-card-meta', mode === 'maritime' ? 'Schematic · not live vessel tracking.' : mode === 'pipeline' ? 'Schematic · not a surveyed pipeline alignment or targeting-quality geometry.' : 'Schematic · not exact rail alignment, live movement, or targeting-quality geometry.');
          if (sources.sourceIds.length) card.append(EvidenceDrawer.create(context, { source_ids: sources.sourceIds }, { localSources: sources.localSources }));
        });
      });
      const imageryControls = imagery.length ? append(section, 'div', 'map-imagery-controls') : null;
      if (imageryControls) {
        append(imageryControls, 'p', 'map-control-label', imagery.length > 1 ? 'Imagery and damage records shown' : 'Imagery or damage record');
        imagery.forEach(item => {
          const imageryType = item.evidenceRecord.observation_id ? 'Physical damage observation' : publicNarrative(item.record.imagery_type, 'Imagery evidence');
          const date = mapDate(item.evidenceRecord);
          const owner = imageryActor(item, relatedRecords);
          const button = append(imageryControls, 'button', 'map-imagery-button', [date, owner, imageryType, mapTitle(item.evidenceRecord, item.point && item.point.label)].filter(Boolean).join(' · '));
          button.type = 'button';
          button.addEventListener('click', () => {
            const meta = item.tier === 'A' ? 'Image location confirmed.' : item.tier === 'B' ? 'Mapped site footprint confirmed.' : item.tier === 'C' ? 'Location confirmed; source material is linked in the record.' : 'Source material is linked in the record; no confirmed map location is shown.';
            renderEvidenceCard(item.evidenceRecord, { kicker: item.tier === 'D' ? imageryType : `${imageryType} · geographically linked`, title: item.point && item.point.label, meta, evidenceRecord: item.evidenceRecord });
            const layer = imageryLayers.get(item); if (layer && layer.setOpacity) layer.setOpacity(.72);
          });
        });
      }
      const legend = append(section, 'div', 'map-legend');
      if (groups.size) append(legend, 'span', '', 'Recorded evidence location');
      if (imagery.length) append(legend, 'span', '', 'Damage / imagery evidence');
      if (selectedCountryFeatures.length) append(legend, 'span', 'legend-country', 'Recorded participant state');
      if (routes.some(route => String(route.mode).toLowerCase() === 'maritime')) append(legend, 'span', 'legend-route legend-maritime', 'Maritime · schematic');
      if (routes.some(route => String(route.mode).toLowerCase() === 'pipeline')) append(legend, 'span', 'legend-route legend-pipeline', 'Pipeline · schematic');
      if (routes.some(route => String(route.mode).toLowerCase() === 'rail')) append(legend, 'span', 'legend-route legend-rail', 'Rail · schematic');
      append(legend, 'span', '', 'Reference geography');
      if (routes.length) append(section, 'p', 'map-mode-boundary', 'Strategic corridor diagrams are schematic: maritime lines are not live vessel tracking, pipeline lines are not surveyed alignments, and rail lines are not exact track alignments or live movements.');
      append(section, 'small', 'map-caveat', 'Locations follow the evidence record · routes are schematic · not live tracking, surveyed alignment, targeting, or navigation data');
      const equivalent = append(section, 'details');
      equivalent.dataset.phase5MapEquivalent = 'locations'; equivalent.dataset.phase6MapEquivalent = 'geography';
      append(equivalent, 'summary', '', `Text equivalent for this map (${groups.size} locations${selectedCountryFeatures.length ? `; ${selectedCountryFeatures.length} participant states` : ''})`);
      const list = append(equivalent, 'ul');
      selectedCountryFeatures.forEach(feature => append(list, 'li', '', `${feature.properties.name} · participant-state reference geography; not a headquarters or command site`));
      groups.forEach(group => append(list, 'li', '', `${group.point.label} · ${group.point.precision} · ${group.items.length} record${group.items.length === 1 ? '' : 's'}`));
      routes.forEach(route => append(list, 'li', '', `${publicNarrative(route.name)} · ${routeAuthority(route) === 'SCHEMATIC_REFERENCE_ROUTE' ? 'schematic reference route' : plainLabel(routeAuthority(route))} · ${publicNarrative(route.note)}`));
      imagery.forEach(item => {
        const placement = item.tier === 'A' ? 'image shown at confirmed map location' : item.tier === 'B' ? 'mapped site footprint' : item.tier === 'C' ? 'record shown at confirmed map location' : 'source record only; no confirmed map location';
        append(list, 'li', '', `${item.evidenceRecord.observation_id ? 'Physical damage observation' : publicNarrative(item.record.imagery_type, 'Imagery evidence')} · ${mapTitle(item.evidenceRecord, item.point && item.point.label)} · ${placement}${item.point ? ` · ${item.point.label} · ${item.point.precision}` : ''}`);
      });
      return section;
    }
  });

  function pageFrame(context, description) {
    const article = element(context.documentObject, 'article', 'public-page');
    article.dataset.pageOwner = context.route.owner;
    const intro = append(article, 'header', 'page-intro');
    append(intro, 'p', 'eyebrow', context.route.primaryLabel);
    const heading = append(intro, 'h1', '', context.route.title); heading.tabIndex = -1;
    append(intro, 'p', '', description);
    return { article, heading };
  }

  function addSection(host, title, className) {
    const section = append(host, 'section', className || 'content-section');
    append(section, 'h2', '', title);
    return section;
  }

  function asArray(value) { return Array.isArray(value) ? value : []; }

  function sourceIdsFrom(item) {
    if (!item || typeof item !== 'object') return [];
    const values = [item.source_ids, item.sources, item.damage_imagery_source_ids, item.evidence];
    return values.flatMap(value => asArray(value)).filter(value => typeof value === 'string');
  }

  function facilityAuditSourceIds(audit) {
    return [...new Set(asArray(audit && audit.propositions).flatMap(proposition => asArray(proposition && proposition.basis_sources)).filter(value => typeof value === 'string'))];
  }

  function facilitySourceContext(facility) {
    const sourceIds = [...new Set(sourceIdsFrom(facility))];
    const localSources = {};
    asArray(facility && facility.unresolved_source_urls).forEach((url, index) => {
      const sourceId = `PRESERVED-FACILITY-${facility.facility_id}-SOURCE-${index + 1}`;
      sourceIds.push(sourceId);
      localSources[sourceId] = { title: `${publicNarrative(facility.name, facility.facility_id)} source`, publisher: 'Preserved facility evidence source', url };
    });
    return { sourceIds, localSources };
  }

  function appendFacilityAudit(host, context, audit) {
    const details = append(host, 'details', 'facility-claim-audit');
    details.dataset.facilityAuditId = audit.facility_audit_id;
    append(details, 'summary', '', `Facility claim review · ${asArray(audit.propositions).length} question${asArray(audit.propositions).length === 1 ? '' : 's'}`);
    append(details, 'p', 'section-note', 'Facility damage, operating status, and supporting evidence.');
    const list = append(details, 'ul', 'method-list facility-audit-propositions');
    asArray(audit.propositions).forEach(proposition => {
      const row = append(list, 'li');
      append(row, 'strong', '', `${plainLabel(proposition.disposition, 'Unresolved')} — `);
      append(row, 'span', '', publicNarrative(proposition.question, 'Recorded facility question'));
      if (proposition.axis) append(row, 'small', '', ` Question type: ${plainLabel(proposition.axis)}.`);
    });
    const sourceIds = facilityAuditSourceIds(audit);
    if (sourceIds.length) details.append(EvidenceDrawer.create(context, { source_ids: sourceIds }));
    return details;
  }

  function relatedRecordsFrom(item) {
    if (!item || typeof item !== 'object') return [];
    return [item.event_refs, item.chronology, item.supporting_record_refs, item.contrary_or_limiting_refs]
      .flatMap(value => asArray(value))
      .filter(value => typeof value === 'string' && /^(?:PRE|EV|CUR|WIKI)-/.test(value));
  }

  function sourceEnvelope(item) { return { source_ids: sourceIdsFrom(item) }; }

  function localSourceMap(payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return {};
    return payload.sources && typeof payload.sources === 'object' && !Array.isArray(payload.sources) ? payload.sources : {};
  }

  function addProvenanceCard(host, context, options) {
    const card = append(host, 'article', options && options.className || 'record-card evidence-card');
    if (options && options.kicker) append(card, 'p', 'card-kicker', options.kicker);
    append(card, 'h3', '', options && options.title || 'Recorded finding');
    if (options && options.text) append(card, 'p', '', options.text);
    if (options && options.meta) append(card, 'p', 'record-status', options.meta);
    if (options && options.status) card.append(EvidenceStatus.create(context.documentObject, options.status));
    const evidenceItem = options && options.item || {};
    const sources = sourceIdsFrom(evidenceItem);
    const records = options && options.relatedRecords || relatedRecordsFrom(evidenceItem);
    if (sources.length || records.length || options && (options.alwaysShowEvidence || options.technicalId)) {
      card.append(EvidenceDrawer.create(context, sourceEnvelope(evidenceItem), {
        relatedRecords: records, localSources: options && options.localSources || {}, technicalId: options && options.technicalId, technicalIdLabel: options && options.technicalIdLabel
      }));
    }
    return card;
  }

  function addMetric(host, value, label, note) {
    const card = append(host, 'article', 'metric-card');
    append(card, 'strong', '', value); append(card, 'span', '', label); if (note) append(card, 'small', '', note); return card;
  }


  // Final polish semantic state notices: reader meaning first, accounting detail second.
  const STATE_NOTICE_TITLES = Object.freeze({
    'no-applicable-records': 'No applicable records',
    'no-geolocated-records': 'No geolocated records in this view',
    unresolved: 'Unresolved',
    'partial-evidence': 'Partial evidence',
    'insufficient-evidence': 'Insufficient evidence',
    'dependency-unavailable': 'Data dependency unavailable',
    'methodology-boundary': 'Methodology boundary'
  });

  function createStateNotice(context, options) {
    const settings = options || {}; const variant = settings.variant || 'methodology-boundary';
    const notice = element(context.documentObject, 'aside', `state-notice state-notice-${variant}`);
    notice.dataset.stateNotice = variant;
    append(notice, 'strong', 'state-notice-title', settings.title || STATE_NOTICE_TITLES[variant] || 'Evidence state');
    if (settings.message) append(notice, 'p', 'state-notice-message', settings.message);
    if (settings.accounting) append(notice, 'p', 'state-notice-accounting', settings.accounting);
    return notice;
  }

  function addOrientationCard(host, context, options) {
    const settings = options || {};
    const card = addProvenanceCard(host, context, {
      kicker: settings.kicker || settings.domain,
      title: settings.title,
      text: settings.text,
      meta: settings.meta,
      item: settings.item || {},
      relatedRecords: settings.relatedRecords || [],
      localSources: settings.localSources || {}
    });
    card.classList.add('orientation-card');
    card.dataset.orientationDomain = String(settings.domain || '').toLowerCase();
    if (settings.route) {
      const actions = append(card, 'div', 'record-actions orientation-actions');
      const link = append(actions, 'a', 'inline-route-link', settings.linkLabel || `Explore ${settings.domain}`);
      link.href = routeHref(settings.route);
    }
    return card;
  }

  function addSequence(host, context, steps, options) {
    const list = append(host, 'ol', options && options.className || 'story-sequence');
    asArray(steps).forEach((step, index) => {
      const item = append(list, 'li', 'story-step');
      append(item, 'span', 'step-number', String(index + 1).padStart(2, '0'));
      const body = append(item, 'div', 'step-body');
      if (step.date || step.kicker) append(body, 'p', 'card-kicker', step.date ? readableDate(step.date) : step.kicker);
      append(body, 'h3', '', step.title);
      if (step.text) append(body, 'p', '', step.text);
      if (step.item) body.append(EvidenceDrawer.create(context, sourceEnvelope(step.item), { relatedRecords: step.relatedRecords || relatedRecordsFrom(step.item), localSources: step.localSources || {} }));
    });
    return list;
  }

  function addBarChart(host, rows, options) {
    const chart = append(host, 'div', 'bar-chart');
    chart.setAttribute('role', 'img'); chart.setAttribute('aria-label', options && options.label || 'Evidence-linked comparison chart');
    const values = rows.map(row => Math.abs(Number(row.value))).filter(Number.isFinite);
    const maximum = Math.max(1, ...values);
    rows.forEach(row => {
      const line = append(chart, 'div', 'bar-row'); append(line, 'span', 'bar-label', row.label);
      const track = append(line, 'span', 'bar-track'); const bar = append(track, 'span', `bar-fill${Number(row.value) < 0 ? ' negative' : ''}`);
      bar.style.width = `${Math.max(2, Math.abs(Number(row.value)) / maximum * 100).toFixed(2)}%`;
      append(line, 'strong', 'bar-value', row.display === undefined ? formatNumber(row.value) : row.display);
    });
    if (options && options.note) append(host, 'p', 'chart-note', options.note);
    const details = append(host, 'details'); details.dataset.phase5ChartEquivalent = options && options.key || 'chart-values';
    append(details, 'summary', '', options && options.valuesLabel || 'Numeric values for this chart'); if (options && options.numericNote) append(details, 'p', '', options.numericNote);
    const table = append(details, 'table'); append(table, 'caption', '', options && options.tableCaption || options && options.label || 'Chart values');
    const thead = append(table, 'thead'); const headingRow = append(thead, 'tr');
    const categoryHeading = append(headingRow, 'th', '', options && options.categoryLabel || 'Category'); categoryHeading.scope = 'col';
    const valueHeading = append(headingRow, 'th', '', options && options.valueLabel || 'Value'); valueHeading.scope = 'col';
    const tbody = append(table, 'tbody');
    rows.forEach(row => { const tr = append(tbody, 'tr'); const th = append(tr, 'th', '', row.label); th.scope = 'row'; append(tr, 'td', '', row.display === undefined ? formatNumber(row.value) : row.display); });
    return chart;
  }

  function formatQuantity(record) {
    if (!record || record.quantity === null || record.quantity === undefined || record.quantity === '') return 'Unknown quantity';
    const quantity = formatNumber(record.quantity); const qualifier = String(record.quantity_qualifier || '').trim();
    if (qualifier === '>') return `More than ${quantity}`; if (qualifier && qualifier !== '=') return `${quantity} (${publicNarrative(qualifier)})`; return quantity;
  }

  function formatUsd(value) {
    if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) return 'Unpriced';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(value));
  }

  function appendActorIdentities(host, context, values, options) {
    const row = append(host, 'div', 'actor-row');
    const raw = asArray(values).flatMap(value => value && typeof value === 'object' ? [value] : String(value || '').split('/').map(part => part.trim())).filter(value => typeof value === 'object' || value);
    const identities = raw.length ? raw : ['Actor unresolved']; identities.forEach(value => row.append(context.services.actorIdentity.create(context.documentObject, value, options))); return row;
  }

  function addFactList(host, rows) {
    const facts = append(host, 'dl', 'fact-list');
    rows.filter(([, value]) => value !== null && value !== undefined && value !== '').forEach(([term, value]) => { append(facts, 'dt', '', term); append(facts, 'dd', '', String(value)); }); return facts;
  }

  function addLossCard(host, context, record) {
    const card = addProvenanceCard(host, context, {
      kicker: `${publicNarrative(record.side, 'Side unresolved')} · ${materialAssetClass(record)} · ${plainLabel(record.status, 'Physical state unresolved')}`,
      title: `${lossQuantityLabel(record)} · ${publicNarrative(record.item, 'Material item')}`, text: publicNarrative(record.note), technicalId: record.loss_id, item: record
    });
    card.dataset.lossId = record.loss_id; card.dataset.lossActor = String(record.owner || record.side || '').toLowerCase(); card.dataset.lossService = String(record.service || '').toLowerCase(); card.dataset.lossClass = String(record.accounting_category || '').toLowerCase(); card.dataset.lossPhysical = String(record.status || '').toLowerCase(); card.dataset.lossEvidence = String(record.confidence || '').toLowerCase();
    appendActorIdentities(card, context, [record.owner || record.side]);
    // The quantity and its caution stay in view. The rest folds away.
    addFactList(card, [['Quantity', record.quantity === null || record.quantity === undefined ? 'Unknown' : formatQuantity(record)], ['Quantity note', record.quantity === null || record.quantity === undefined ? 'Unknown does not mean zero' : publicNarrative(record.quantity_qualifier, 'Exact quantity recorded')]]);
    const facts = append(card, 'details', 'loss-facts'); append(facts, 'summary', '', 'Full record');
    addFactList(facts, [['Asset class', materialAssetClass(record)], ['Service', publicNarrative(record.service, 'Unresolved')], ['Type', plainLabel(record.accounting_category, 'Unresolved')], ['Loss status', plainLabel(record.status, 'Unresolved')], ['Evidence strength', plainLabel(record.confidence, 'Unresolved')], ['Date', readableDate(record.event_date)]]);
    if (record.side === 'CIVILIAN/COMMERCIAL' || String(record.side || '').includes('COMMERCIAL')) { const link = append(card, 'a', 'inline-route-link', context.route.key === 'hormuz.shipping' ? 'Open in the complete Losses record' : 'Open related Shipping & Trade context'); link.href = routeHref(context.route.key === 'hormuz.shipping' ? 'military.losses' : 'hormuz.shipping', { loss: record.loss_id }); }
    return card;
  }

  function eventType(item) { return String(item && (item.event && item.event.event_type || item.timeline && item.timeline.event_type) || ''); }
  function eventTopic(item) {
    const type = eventType(item);
    // Recent accepted documentary packets may carry an event_class and stable
    // event ID without a legacy event_type. Classify their chronology topic,
    // never promote claim-only records to verified strikes or loss counts.
    if (!type) {
      const date = String(item?.event?.event_date || item?.timeline?.date || '');
      // Preserve older editorial topic groupings. Only the recent
      // source-qualified backfill and future dated records need this fallback.
      if (date && date < '2026-11-15') return 'Wider record';
      const id = String(item?.event_id || item?.event?.event_id || '').toUpperCase();
      const recordClass = String(item?.event?.event_class || item?.timeline?.record_class || '').toUpperCase();
      if (/(HORMUZ|TANKER|KHASAB|VESSEL|UKMTO|MARITIME)/.test(id)) return 'Hormuz';
      if (/(OIL|KPLER|BRENT|WTI|BAPCO|ECON|REFINERY-UTILIZATION|STOCK-MARKET|OFAC|FINCEN|TAVANIR|POWER-CUT|ETIHAD|FINANCIAL|SHADOW-BANK|SANCTION)/.test(id)) return 'Economy';
      if (recordClass === 'DIPLOMATIC_OR_POLICY_EVENT') return 'Diplomacy';
      if (recordClass === 'CORE_WARTIME_EVENT') return 'Military';
      if (/(F16|AIRCRAFT|RIYADH|PIF-TOWER)/.test(id)) return 'Military';
    }
    if (/(TALK|DIPLOMAC|NEGOTIAT|AGREEMENT|MOU|CEASEFIRE|MEDIAT)/.test(type)) return 'Diplomacy';
    if (/(HORMUZ|SHIP|VESSEL|MARITIME|MINE|TANKER)/.test(type)) return 'Hormuz';
    if (/(ECON|OIL|SANCTION|TRADE|INFLATION)/.test(type)) return 'Economy';
    if (/(CASUAL|LOSS|KILLED|DAMAGE|DESTROY|SUNK)/.test(type)) return 'Losses and damage';
    if (/(STRIKE|ATTACK|MISSILE|DRONE|INTERCEPT|MILITARY|NAVAL|OPERATION)/.test(type)) return 'Military'; return 'Wider record';
  }
  function mappedChronology(items, locationResolver) { return asArray(items).filter(item => pointFromRecord(item, locationResolver)); }
  // Source-linked observations with region-level, not point-grade, location evidence.
  // Keep this list in one-to-one parity with accepted-map-eligibility-seq37-40.json.
  const MAP_REGIONAL_EVENT_GROUPS = Object.freeze({
  military: Object.freeze(["EVT-20261027-HOUTHI-RAS-TANURA-MISSILE-CLAIM","EVT-20261027-SAUDI-COALITION-3-MISSILES-4-DRONES","EVT-20261028-RUSSIAN-SATELLITE-CORRELATION","EVT-20261029-TAIZ-HOSPITAL-HUMANITARIAN-ACCESS","EVT-20261029-TAIZ-SA-AIRSTRIKE-REPORT","EVT-20261030-IRGC-US-DRONE-DESTROYED-CLAIM","EVT-20261030-SA-MECCA-DRONE-INTERCEPTION","EVT-20261106-YEMEN-TAIZ-MARKET-STRIKE-CASUALTY-CLAIM","EVT-20261107-YEMEN-AL-SHARIYA-HOMES-CASUALTY-CLAIM"]),
  maritime: Object.freeze(["EVT-20261029-HORMUZ-IRGC-MINE-CLAIMS","EVT-20261029-LOUISE1-LIMPET-ATTACK","EVT-20261101-UKMTO-191-RELAYED-MAYDAY","EVT-20261102-UKMTO-192-TANKER-PROJECTILE-REPORT","EVT-20261102-IMO-LATE-CONFIRMED-OCT29-30-HULLS","EVT-20261108-HORMUZ-MARITIME-COMPETING-CLAIMS"])
  });

  // Additive later accepted events with region-only or unresolved geometry.
  // Kept separate from the sealed pre-November regional eligibility registry
  // so the earlier map adjudication and its one-to-one parity stay untouched.
  // Every ID must resolve in accepted canonical chronology before displaying.
  const RECENT_UNPLOTTED_REGION_GROUPS = Object.freeze({
    military: Object.freeze([
      'EVT-20261115-YEMEN-DHUBAB-BAB-MANDEB-GOV-REDEPLOYMENT',
      'EVT-20261119-RIYADH-PIF-TOWER-MATERIAL-DAMAGE',
      'EVT-20261121-BAHRAIN-CIVILIAN-INDUSTRIAL-FIRE-REPORTED',
      'EVT-20261122-HOUTHI-RABIGH-REFINERY-DIRECT-HIT-CLAIM',
      'EVT-20261122-SAUDI-INTERCEPTION-CLAIMS',
      'EVT-20261120-SAUDI-COALITION-HODEIDAH-PORT-STRIKE',
      'EVT-20261120-HOUTHI-JAZAN-PORTS-AIRSPACE-THREATS',
      'EVT-20261119-ISRAEL-HEZBOLLAH-BEQAA-REBUILD-CLAIM',
      'EVT-20261123-YEMEN-HODEIDAH-LAHJ-HOUTHI-CASUALTY-ALLEGATIONS'
    ]),
    maritime: Object.freeze([
      'EVT-20261121-HORMUZ-KHASAB-TANKER-PROJECTILE-REPORTS',
      'EVT-20261123-JMIC-SEVEN-HORMUZ-TANKER-INCIDENTS-SNAPSHOT'
    ])
  });

  function facilityActor(facility) {
    if (!facility || typeof facility !== 'object') return null; if (facility.actor || facility.owner) return facility.actor || facility.owner;
    if (/^US-/.test(String(facility.facility_id || facility.id || ''))) return 'United States'; const country = publicNarrative(facility.country || facility.host, ''); return country && country !== 'Regional' ? country : null;
  }
  function imageryActor(item, facilities) {
    const record = item && item.evidenceRecord || item && item.record || {}; const references = relationCandidates(record);
    let facility = asArray(facilities).find(candidate => references.includes(candidate.facility_id || candidate.id));
    if (!facility) { const target = String(record.target || record.facility_name || '').toLowerCase(); facility = asArray(facilities).find(candidate => { const name = String(candidate.name || '').toLowerCase(); return target && name && (target.includes(name) || name.includes(target)); }); }
    if (facility) return facilityActor(facility); const country = publicNarrative(record.country, ''); return country && country !== 'Regional' ? country : null;
  }
  function itemTitle(item, fallback) {
    if (!item || typeof item !== 'object') return fallback;
    for (const key of ['headline', 'title', 'name', 'facility_name', 'facility', 'issue', 'topic', 'claim', 'question', 'domain', 'label', 'summary', 'event_id', 'case_id', 'id']) { const value = publicNarrative(item[key], ''); if (value) return value; } return fallback;
  }
  function itemSummary(item) {
    if (!item || typeof item !== 'object') return '';
    for (const key of ['assessment', 'strongest_supported_conclusion', 'summary', 'observed_fact', 'description', 'position_change', 'what_actually_happened', 'question', 'purpose', 'note']) { if (typeof item[key] !== 'string') continue; const value = publicNarrative(item[key], ''); if (value) return value; } return '';
  }

  function renderDatasetBlocks(host, context, keys, limit = 5) {
    keys.filter(key => !key.startsWith('current.')).forEach(key => {
      const payload = modelData(context.model, key); const section = append(host, 'section', 'dataset-section'); section.dataset.datasetKey = key; append(section, 'h2', '', DATASET_LABELS[key] || 'Record');
      const records = recordArray(payload); if (!records.length) { append(section, 'p', 'section-note', 'This record supports the page and remains linked to its underlying evidence.'); return; }
      const list = append(section, 'div', 'record-list'); records.slice(0, limit).forEach((item, index) => { const card = append(list, 'article', 'record-card'); append(card, 'h3', '', itemTitle(item, `${DATASET_LABELS[key] || 'Record'} ${index + 1}`)); const summary = itemSummary(item); if (summary) append(card, 'p', '', summary); const status = item.current_status || item.status || item.verdict || item.confidence; if (status) append(card, 'p', 'record-status', displayTerm(status, 'Status recorded in the evidence record')); });
      if (records.length > limit) append(section, 'p', 'section-note', `${records.length.toLocaleString()} records are available in this collection.`);
    });
  }

  function eventActors(item) {
    const actorIds = item && (item.actor_ids || item.event && item.event.actor_ids); if (Array.isArray(actorIds) && actorIds.length) return actorIds;
    const actors = item && item.event && item.event.actors; if (Array.isArray(actors)) return actors; if (typeof actors === 'string') return [actors]; return [];
  }
  function eventCrossLinks(item) {
    const event = item.event || {}; const type = String(event.event_type || item.timeline && item.timeline.event_type || ''); const place = JSON.stringify(event.location || {}); const links = [{ key: 'timeline.chronology', label: 'Open in detailed chronology' }];
    if (event.facility_refs && event.facility_refs.length || /(STRIKE|ATTACK|MISSILE|DRONE|INTERCEPT|DAMAGE)/.test(type)) links.push({ key: 'military.campaigns', label: 'Related military record' });
    if (/(HORMUZ|SHIPPING|VESSEL|MARITIME|OIL)/.test(type) || /Hormuz/i.test(place)) links.push({ key: 'hormuz.shipping', label: 'Related Hormuz record' });
    if (/(DIPLOMACY|TALK|NEGOTIATION|AGREEMENT|MEDIATION|MOU)/.test(type)) links.push({ key: 'talks.overview', label: 'Related talks record' }); return links;
  }
  // A calendar day in words. A value that is not a plain day or a UTC time is shown exactly as recorded.
  function recordDay(value) {
    const matched = String(value || '').match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2})(?::\d{2})?Z)?$/);
    return matched ? `${readableDate(matched[1])}${matched[2] ? `, ${matched[2]} UTC` : ''}` : String(value || '');
  }

  // The words a reader can search in one record: its values, never the names of its fields.
  function searchText(value) {
    if (value === null || value === undefined) return '';
    if (Array.isArray(value)) return value.map(searchText).join(' ');
    if (typeof value === 'object') return Object.values(value).map(searchText).join(' ');
    return String(value);
  }

  function editDistance(left, right) {
    let row = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let i = 1; i <= left.length; i += 1) {
      const next = [i];
      for (let j = 1; j <= right.length; j += 1) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1));
      row = next;
    }
    return row[right.length];
  }

  // Marks every place where a searched word appears in the visible text of a record.
  function markWords(host, terms) {
    if (!terms.length || !host || !host.ownerDocument || typeof host.ownerDocument.createTextNode !== 'function') return;
    const documentObject = host.ownerDocument; const text = host.textContent; const lower = text.toLowerCase(); const parts = []; let at = 0;
    while (at < text.length) {
      const hit = terms.map(term => ({ term, index: lower.indexOf(term, at) })).filter(match => match.index >= 0).sort((a, b) => a.index - b.index || b.term.length - a.term.length)[0];
      if (!hit) break;
      if (hit.index > at) parts.push(documentObject.createTextNode(text.slice(at, hit.index)));
      parts.push(element(documentObject, 'mark', '', text.slice(hit.index, hit.index + hit.term.length)));
      at = hit.index + hit.term.length;
    }
    if (!parts.length) return;
    if (at < text.length) parts.push(documentObject.createTextNode(text.slice(at)));
    host.replaceChildren(...parts);
  }

  function renderEventCard(host, item, context, options) {
    const event = item.event || {}; const timeline = item.timeline || {}; const card = append(host, 'article', 'record-card chronology-card'); card.id = `event-${String(item.event_id).replace(/[^A-Za-z0-9_-]/g, '-')}`; card.dataset.eventId = item.event_id;
    const meta = append(card, 'div', 'record-meta'); append(meta, 'span', 'record-date', recordDay(timeline.date || event.event_date) || 'Date unresolved'); if (options && options.topic) append(meta, 'span', 'topic-chip', options.topic); if (options && options.detail) append(meta, 'span', 'record-class-chip', plainLabel(event.record_class || timeline.record_class, 'Record class not specified'));
    const knownBy = event.first_verified || timeline.first_verified || event.first_reported || timeline.first_reported; if (knownBy) append(meta, 'span', 'record-known', `Known by ${recordDay(knownBy)}`);
    append(card, 'h3', '', publicNarrative(timeline.summary || event.summary || event.target, item.event_id)); const actors = eventActors(item); if (actors.length) { const actorRow = append(card, 'div', 'actor-row'); actors.forEach(actor => actorRow.append(context.services.actorIdentity.create(context.documentObject, actor))); }
    card.append(EvidenceStatus.create(context.documentObject, { support: event.evidence_support || event.evidence_status || 'UNKNOWN', dispute: event.dispute_posture || event.disputed_by }));
    if (options && options.detail && event.observed_fact && event.observed_fact !== timeline.summary) append(card, 'p', '', publicNarrative(event.observed_fact));
    const actions = append(card, 'div', 'record-actions'); eventCrossLinks(item).forEach(linkDefinition => { if (linkDefinition.key === context.route.key && !(options && options.forceCurrentLink)) return; const link = append(actions, 'a', '', linkDefinition.label); link.href = routeHref(linkDefinition.key, { event: item.event_id }); });
    card.append(EvidenceDrawer.create(context, item)); return card;
  }

  function renderUnplottedRegionalEvents(host, context, group) {
    const oldIds = MAP_REGIONAL_EVENT_GROUPS[group] || [];
    const laterIds = RECENT_UNPLOTTED_REGION_GROUPS[group] || [];
    const resolve = ids => ids.map(id => context.model.chronology.find(event => event.event_id === id))
      .filter(Boolean).filter(event => !pointFromRecord(event, context.services.locationResolver));
    // The original accepted regional cards retain their prior order; only
    // new post-cutoff reports sort newest-first inside their own details panel.
    const historical = resolve(oldIds);
    const latest = resolve(laterIds.filter(id => !oldIds.includes(id)))
      .sort((a, b) => String(b.timeline?.date || b.event?.event_date || '')
        .localeCompare(String(a.timeline?.date || a.event?.event_date || '')));
    if (!historical.length && !latest.length) return;
    const section = addSection(host, 'Regional incidents without exact map points');
    section.dataset.mapUnplottedGroup = group;
    append(section, 'p', 'section-note', 'Dated incident reports and their sources appear here. The map shows only source-qualified locations.');
    // Preserve the original accepted regional list and its presentation.
    if (historical.length) {
      const list = append(section, 'div', 'record-list two-column-list');
      historical.forEach(item => {
        const card = renderEventCard(list, item, context, { detail: true });
        card.dataset.mapUnplottedEvent = item.event_id;
      });
    }
    // Recent accepted reports are available next to the map, but collapsed to
    // avoid expanding established page spacing or overwhelming the map.
    if (latest.length) {
      const details = append(section, 'details', 'secondary-context');
      details.dataset.mapUnplottedRecent = group;
      append(details, 'summary', '', 'Recent regional reports without exact map locations (' + latest.length + ')');
      const recentList = append(details, 'div', 'record-list two-column-list');
      latest.forEach(item => {
        const card = renderEventCard(recentList, item, context, { detail: true });
        card.dataset.mapUnplottedEvent = item.event_id;
      });
    }
  }

  function renderRelatedLinks(host, context) {
    if (!context.route.related || !context.route.related.length) return; const section = addSection(host, 'Continue exploring', 'related-section'); const links = append(section, 'div', 'related-links');
    context.route.related.forEach(key => { const route = ROUTES.get(key); const link = append(links, 'a', '', route.title); link.href = routeHref(key); });
  }

  function subjectPage(context, description, options) {
    const frame = pageFrame(context, description); if (options && options.boundaryNote) { const note = append(frame.article, 'aside', 'scope-note'); append(note, 'strong', '', options.boundaryNote.title); append(note, 'p', '', options.boundaryNote.text); }
    renderDatasetBlocks(frame.article, context, context.route.dataKeys, options && options.limit || 5);
    if (options && options.map) { const mapRecords = context.route.dataKeys.flatMap(key => recordArray(modelData(context.model, key))).filter(item => item && (item.map_ref || item.map_refs || item.location || item.location_id || item.location_ids)); frame.article.append(MapView.create(context, { records: mapRecords })); }
    renderRelatedLinks(frame.article, context); return frame.article;
  }


  function renderFinalNarrativeGates(article, context) {
    const contract = context.state && context.state.narrativeContract;
    if (!contract || article.querySelector('[data-narrative-gates]')) return;
    const wrapper = append(article, 'div', 'narrative-gates');
    wrapper.dataset.narrativeGates = 'approved';

    const war = contract.war90;
    const warSection = append(wrapper, 'section', 'content-section narrative-gate');
    warSection.setAttribute('data-war-in-90-seconds', 'approved');
    warSection.dataset.narrativeGate = 'war-90';
    append(warSection, 'h2', '', war.title);
    append(warSection, 'p', 'section-note', war.disclaimer);
    const sequence = append(warSection, 'div', 'story-sequence');
    asArray(war.milestones).forEach((milestone, index) => {
      const step = append(sequence, 'article', 'story-step');
      step.dataset.warMilestone = String(index + 1);
      const marker = append(step, 'span', 'step-number', String(index + 1));
      marker.setAttribute('aria-hidden', 'true');
      const body = append(step, 'div', 'step-body');
      append(body, 'h3', '', milestone.title);
      append(body, 'p', '', milestone.text);
      const changed = append(body, 'p', 'record-status');
      append(changed, 'strong', '', 'What changed: ');
      changed.append(context.documentObject.createTextNode(milestone.changed));
    });
    const warFooter = append(warSection, 'p', 'section-note');
    warFooter.append(context.documentObject.createTextNode(`${war.disclaimer} Open the `));
    const timelineLink = append(warFooter, 'a', 'inline-route-link', 'full Timeline');
    timelineLink.href = routeHref('timeline.war');
    warFooter.append(context.documentObject.createTextNode(' for the complete dated record.'));

    const objectives = contract.objectives;
    const objectiveSection = append(wrapper, 'section', 'content-section narrative-gate');
    objectiveSection.dataset.objectiveOrientation = 'approved';
    objectiveSection.dataset.narrativeGate = 'objectives';
    append(objectiveSection, 'h2', '', objectives.title);
    const objectiveGrid = append(objectiveSection, 'div', 'record-list two-column-list');
    asArray(objectives.actors).forEach(actor => {
      const card = append(objectiveGrid, 'article', 'record-card evidence-card');
      card.dataset.objectiveActor = actor.key;
      append(card, 'h3', '', actor.title);
      asArray(actor.stages).forEach(stage => {
        const stageNode = append(card, 'div', 'narrative-stage');
        stageNode.dataset.objectiveStage = stage.key;
        append(stageNode, 'h4', '', stage.title);
        append(stageNode, 'p', '', stage.text);
      });
    });

    const usEntry = contract.usEntry;
    const rationaleSection = append(wrapper, 'section', 'content-section narrative-gate');
    rationaleSection.dataset.usWarRationale = 'approved';
    rationaleSection.dataset.narrativeGate = 'us-entry';
    append(rationaleSection, 'h2', '', usEntry.title);
    append(rationaleSection, 'p', 'section-note', usEntry.intro);
    const rationaleGrid = append(rationaleSection, 'div', 'record-list two-column-list');
    asArray(usEntry.items).forEach(item => {
      const card = append(rationaleGrid, 'article', 'record-card evidence-card');
      card.dataset.rationaleKind = item.key;
      append(card, 'h3', '', item.title);
      append(card, 'p', '', item.text);
    });

    const hormuz = contract.hormuz;
    const hormuzSection = append(wrapper, 'section', 'content-section narrative-gate');
    hormuzSection.dataset.hormuzTrajectory = 'approved';
    hormuzSection.dataset.narrativeGate = 'hormuz-trajectory';
    append(hormuzSection, 'h2', '', hormuz.title);
    const hormuzGrid = append(hormuzSection, 'div', 'story-grid');
    asArray(hormuz.stages).forEach(stage => {
      const card = append(hormuzGrid, 'article', 'record-card evidence-card');
      card.dataset.hormuzStage = stage.key;
      append(card, 'h3', '', stage.title);
      append(card, 'p', '', stage.text);
    });
  }

  function createRepresentativeMap(context, options) {
    const renderer = root && root.AtlasVisualizationRenderer;
    if (renderer && typeof renderer.create === 'function') {
      const view = renderer.create(context, options || {});
      if (view) return view;
    }
    const fallback = MapView.create(context, options || {});
    fallback.dataset.mapRenderer = 'leaflet-fallback';
    return fallback;
  }

  function OverviewPage(context) {
    const frame = pageFrame(context, 'The conflict began with U.S. and Israeli strikes on Iran on February 28, 2026. Iran retaliated across the region, and the war developed into a sustained military, maritime, economic and diplomatic confrontation.');
    frame.article.classList.add('overview-page');
    const domains = recordArray(modelData(context.model, 'ledger.domain_assessments'));
    const force = domains.find(domain => domain.domain === 'Force preservation') || domains.find(domain => /Air \/ long-range strike/i.test(domain.domain || ''));
    const maritime = domains.find(domain => /Maritime control/i.test(domain.domain || ''));
    const economy = domains.find(domain => /Economic|economy|sanction/i.test(domain.domain || ''));
    const firstWar = context.model.chronology.find(item => String(item.timeline && item.timeline.date || item.event && item.event.event_date || '') >= '2026-02-28');
    const publicView = modelData(context.model, 'analysis.endgame_public_view') || {};
    const mouNow = publicView.mou_now || {};
    const diplomaticEvents = context.model.chronology.filter(item => /(DIPLOMATIC|TALK|NEGOTIAT|MEDIAT|DEESCALAT)/.test(eventType(item))).slice(-4);
    const diplomacyEnvelope = { ...mouNow, source_ids: Array.from(new Set([...sourceIdsFrom(mouNow), ...diplomaticEvents.flatMap(sourceIdsFrom)])) };

    const now = addSection(frame.article, 'Where things stand now', 'content-section current-state-summary');
    now.dataset.currentStateSummary = 'four-domain';
    const nowGrid = append(now, 'div', 'story-grid current-state-grid');
    addOrientationCard(nowGrid, context, {
      domain: 'Military', title: 'U.S. strike capacity remained intact; Iran retained disruptive capability',
      text: publicNarrative(force && force.assessment, 'The reviewed record supports a U.S./coalition force-preservation advantage while Iran retains consequential strike and maritime capabilities.'),
      meta: force && `Evidence strength: ${displayTerm(force.confidence)}`, item: force || {}, relatedRecords: force && force.supporting_evidence || [],
      route: 'military.campaigns', linkLabel: 'Explore Campaigns & Strikes'
    });
    addOrientationCard(nowGrid, context, {
      domain: 'Hormuz', title: 'The Strait remains physically traversable but commercially contested',
      text: 'Iran retains leverage, but recognized exclusive control is not established. A reported formula that could drop compulsory tolls while retaining legitimate service charges remained a proposal at the cutoff.',
      meta: maritime && `Evidence strength: ${displayTerm(maritime.confidence)}`, item: maritime || {},
      relatedRecords: maritime && [...asArray(maritime.supporting_evidence), ...asArray(maritime.contrary_evidence)] || [],
      route: 'hormuz.overview', linkLabel: 'Explore Why Hormuz Matters'
    });
    addOrientationCard(nowGrid, context, {
      domain: 'Economy', title: 'Economic pressure on Iran is severe; regime collapse is not established',
      text: 'Severe crude-export contraction and deeper foreign-exchange and import pressure are established. Shortage concerns and unrest risk increased as blockade and sanctions effects accumulated.',
      meta: economy && `Evidence strength: ${displayTerm(economy.confidence)}`, item: economy || {}, relatedRecords: economy && [...asArray(economy.supporting_evidence), ...asArray(economy.contrary_evidence)] || [], route: 'hormuz.economy', linkLabel: 'Explore Oil & Economic Effects'
    });
    addOrientationCard(nowGrid, context, {
      domain: 'Diplomacy', title: 'The June MOU no longer controls either side, but talks remain active',
      text: 'Washington called it over and Iran later called it suspended. No final deal replaced it, while U.S.–Iran and regional de-escalation contacts continued at the cutoff.',
      item: diplomacyEnvelope, localSources: localSourceMap(publicView), relatedRecords: diplomaticEvents.map(item => item.event_id).filter(Boolean),
      route: 'talks.overview', linkLabel: 'Explore Talks & Agreements'
    });

    renderFinalNarrativeGates(frame.article, context);

    const whatHappened = addSection(frame.article, 'How the conflict opened', 'content-section lead-story historical-orientation');
    append(whatHappened, 'p', 'lead-copy', publicNarrative(firstWar && firstWar.event && firstWar.event.observed_fact, 'The United States and Israel opened strikes on Iran, and Iran retaliated against Israel and regional bases hosting U.S. forces.'));
    if (firstWar) whatHappened.append(EvidenceDrawer.create(context, firstWar));

    const theaterRecords = mappedChronology(context.model.chronology, context.services.locationResolver).filter(item => { const point = pointFromRecord(item, context.services.locationResolver); return point && point.lat >= 8 && point.lat <= 42 && point.lon >= 28 && point.lon <= 70; });
    const theaterMap = createRepresentativeMap(context, { typeLabel: 'THEATER MAP', cameraModes: ['theater'], title: 'Where the conflict extends', records: theaterRecords, fallbackViewport: [[11, 32], [40.5, 67.5]], maxZoom: 5, description: `This map shows ${theaterRecords.length.toLocaleString()} recorded events with source-supported locations across the Iran–Gulf–Levant–Red Sea theater. Multiple events at the same location may be grouped; records without reliable coordinates remain in the timeline.` });
    theaterMap.classList.add('overview-theater-map'); theaterMap.dataset.selectionRule = 'accepted-chronology-with-supported-coordinate-in-broad-theater'; frame.article.append(theaterMap);

    const developments = addSection(frame.article, 'Latest in the record');
    append(developments, 'p', 'section-note', 'These are the latest dated developments, not a claim that every one changed the conflict by the same amount.');
    const developmentList = append(developments, 'div', 'record-list compact-record-list'); context.model.chronology.slice(-3).reverse().forEach(item => renderEventCard(developmentList, item, context, { topic: eventTopic(item) }));

    const record = addSection(frame.article, 'About the record');
    append(record, 'p', '', 'Counts describe the evidence collection; they are not a score of who is winning.');
    const metrics = append(record, 'div', 'metric-grid');
    addMetric(metrics, formatNumber(context.model.counts.chronology_records), 'dated chronology records', 'From pre-war context through the latest evidence date.');
    addMetric(metrics, formatNumber(context.model.counts.canonical_source_records), 'source records', 'Conflicting source versions are preserved separately.');
    addMetric(metrics, readableDate(firstWar && firstWar.timeline && firstWar.timeline.date), 'war began', 'The opening event remains linked to its source record.');
    addMetric(metrics, context.model.release.current_osint_cutoff_display, 'evidence reviewed through', 'Later information is not backdated into earlier knowledge states.');

    const gate3Gaps = recordArray(modelData(context.model, 'gate3.gaps')); const migrationBoundaryGaps = recordArray(modelData(context.model, 'ledger.unresolved'));
    const unresolved = addSection(frame.article, 'What remains unresolved'); const unresolvedList = append(unresolved, 'div', 'question-list'); const unresolvedRecords = gate3Gaps.length ? gate3Gaps : migrationBoundaryGaps;
    unresolvedRecords.filter(item => item.priority === 'HIGH').slice(0, 4).forEach(item => { const card = append(unresolvedList, 'article', 'question-card'); append(card, 'h3', '', publicNarrative(item.topic, 'Open question')); append(card, 'p', '', publicNarrative(item.question)); if (item.why_it_matters) append(card, 'small', '', publicNarrative(item.why_it_matters)); });
    if (unresolvedRecords.length > 4) { const more = append(unresolved, 'details', 'secondary-context'); append(more, 'summary', '', `Review all ${unresolvedRecords.length.toLocaleString()} open evidence questions`); const moreList = append(more, 'div', 'question-list'); unresolvedRecords.slice(4).forEach(item => { const card = addProvenanceCard(moreList, context, { kicker: `${plainLabel(item.priority, 'Priority not assigned')} priority · ${plainLabel(item.status, 'Open')}`, title: publicNarrative(item.topic, 'Open question'), text: publicNarrative(item.question), meta: publicNarrative(item.why_it_matters), item: { related_records: item.related_records } }); card.dataset.gapId = item.gap_id || ''; }); }

    const explore = addSection(frame.article, 'Where to go next'); const links = append(explore, 'div', 'explore-grid');
    [['timeline.war', 'What happened', 'Follow the conflict timeline and the developments that changed the military, maritime and diplomatic record.'], ['military.campaigns', 'Military record', 'Strikes, facilities, weapons, casualties and damage imagery, with action and effect kept separate.'], ['hormuz.overview', 'Hormuz and the economy', 'What Iran disrupted, what it did not control, and how trade adapted.'], ['talks.mou', 'Talks and agreements', 'What each side received, what was implemented, and why the interim bargain stopped controlling events.'], ['objectives.positions', 'Objectives and positions', 'Earlier positions, intervening events and later positions, using accepted findings only.'], ['evidence.claims', 'Claims and evidence', 'Claims, findings, source context and open questions.']].forEach(([key, title, text]) => { const link = append(links, 'a', 'pathway-card'); append(link, 'strong', '', title); append(link, 'span', '', text); link.href = routeHref(key); });
    return frame.article;
  }

  const ACTOR_DIRECTORY_PINNED = Object.freeze(['Iran', 'United States', 'Israel', 'IRGC', 'Iranian parliament', 'Mohammad Baqer Qalibaf', 'Hezbollah', 'Houthis / Ansar Allah', 'Oman', 'Qatar']);
  function compareActorDirectoryText(left, right) { const a = String(left || ''); const b = String(right || ''); return a === b ? 0 : a < b ? -1 : 1; }
  function sortActorDirectory(records) { const pinned = new Set(ACTOR_DIRECTORY_PINNED); return asArray(records).slice().sort((a, b) => Number(pinned.has(b.canonical_name)) - Number(pinned.has(a.canonical_name)) || compareActorDirectoryText(a.canonical_name, b.canonical_name) || compareActorDirectoryText(a.actor_id, b.actor_id)); }

  function ActorsPage(context) {
    const frame = pageFrame(context, 'Personnel are listed by role and affiliation.');
    const modelDirectory = recordArray(modelData(context.model, 'current.actors')).map(item => item.record || item);
    const directory = sortActorDirectory(modelDirectory);
    const groupDefinitions = [
      { key: 'state', title: 'States and state institutions', test: actor => ['state', 'state-institution'].includes(actor.affiliation_type) && actor.entity_type !== 'person' },
      { key: 'people', title: 'People', test: actor => actor.entity_type === 'person' },
      { key: 'non-state', title: 'Armed groups', test: actor => actor.affiliation_type === 'non-state' },
      { key: 'other', title: 'International and other organizations', test: actor => !['state', 'state-institution', 'non-state'].includes(actor.affiliation_type) && actor.entity_type !== 'person' }
    ];

    const explorer = addSection(frame.article, 'Actor discovery', 'content-section actor-explorer');
    append(explorer, 'p', 'section-note', 'Geography is shown only for accepted state actors. Non-state actors remain in the canonical index and never receive an invented map point.');
    const stateActors = directory.filter(actor => actor.affiliation_type === 'state' && actor.entity_type !== 'person');
    const renderer = root && root.AtlasVisualizationRenderer;
    if (renderer && typeof renderer.createRegionMap === 'function' && stateActors.length) {
      explorer.append(renderer.createRegionMap(context, {
        typeLabel: '1 · GEOGRAPHY',
        title: 'State geography',
        description: 'Countries appear on the reference map by recorded affiliation.',
        regions: stateActors.map(actor => ({ actorId: actor.actor_id, name: actor.parent_state || actor.canonical_name }))
      }));
    }

    const controls = append(explorer, 'form', 'actor-controls phase1-actor-controls');
    controls.addEventListener('submit', event => event.preventDefault());
    const searchLabel = append(controls, 'label', '', 'Search canonical index');
    const search = append(searchLabel, 'input'); search.type = 'search'; search.placeholder = 'Search by name, role or affiliation';
    const familyLabel = append(controls, 'label', '', 'Accepted family');
    const family = append(familyLabel, 'select');
    append(family, 'option', '', 'All actors').value = '';
    groupDefinitions.forEach(group => { const option = append(family, 'option', '', group.title); option.value = group.key; });
    const resultCount = append(controls, 'p', 'filter-result-count'); resultCount.setAttribute('aria-live', 'polite');

    const detail = append(explorer, 'aside', 'actor-selected-detail');
    append(detail, 'p', 'card-kicker', '3 · SELECTED ACTOR DETAIL');
    const detailHost = append(detail, 'div', 'actor-selected-detail-host');
    const renderDetail = actor => {
      detailHost.replaceChildren();
      if (!actor) {
        append(detailHost, 'p', 'empty-state', 'Select an actor from the canonical index or supported state geography.');
        return;
      }
      const heading = append(detailHost, 'h3', 'actor-section-heading');
      heading.append(context.services.actorIdentity.create(context.documentObject, actor.actor_id, { subtitle: true }));
      const facts = [];
      if (actor.entity_type) facts.push(['Entity type', plainLabel(actor.entity_type)]);
      if (actor.role) facts.push(['Role', publicNarrative(actor.role)]);
      if (actor.affiliation_type) facts.push(['Affiliation type', plainLabel(actor.affiliation_type)]);
      if (actor.parent_state) facts.push(['State affiliation', publicNarrative(actor.parent_state)]);
      if (actor.subtitle) facts.push(['Recorded description', publicNarrative(actor.subtitle)]);
      if (facts.length) addFactList(detailHost, facts);
      if (sourceIdsFrom(actor).length) detailHost.append(EvidenceDrawer.create(context, actor));
    };

    const index = addSection(frame.article, 'Canonical actor index', 'content-section actor-index');
    append(index, 'p', 'section-note', '2 · ACTOR FAMILIES · These are the accepted identity classifications already present in the public record.');
    groupDefinitions.forEach(group => {
      const records = directory.filter(group.test);
      if (!records.length) return;
      const section = addSection(index, group.title, 'actor-family-section');
      section.dataset.actorFamily = group.key;
      const list = append(section, 'div', 'actor-directory');
      records.forEach(actor => {
        const card = append(list, 'button', 'actor-card actor-card-button');
        card.type = 'button';
        card.dataset.actorId = actor.actor_id;
        card.dataset.actorFamily = group.key;
        card.dataset.actorSearch = JSON.stringify(actor).toLowerCase();
        card.append(context.services.actorIdentity.create(context.documentObject, actor.actor_id, { subtitle: true }));
        card.addEventListener('click', () => {
          frame.article.querySelectorAll('[data-actor-id][aria-pressed]').forEach(node => node.setAttribute('aria-pressed', 'false'));
          card.setAttribute('aria-pressed', 'true');
          renderDetail(actor);
          const map = explorer.querySelector('[data-component="RegionMapView"]');
          if (map && typeof map._atlasFocusRegion === 'function' && map._atlasHasRegion(actor.actor_id)) map._atlasFocusRegion(actor.actor_id);
        });
        card.setAttribute('aria-pressed', 'false');
      });
    });

    const draw = () => {
      const query = search.value.trim().toLowerCase();
      const selectedFamily = family.value;
      let visible = 0;
      frame.article.querySelectorAll('.actor-card[data-actor-id]').forEach(card => {
        card.hidden = Boolean((query && !card.dataset.actorSearch.includes(query)) || (selectedFamily && card.dataset.actorFamily !== selectedFamily));
        if (!card.hidden) visible += 1;
      });
      frame.article.querySelectorAll('.actor-family-section').forEach(section => {
        section.hidden = section.querySelectorAll('.actor-card[data-actor-id]:not([hidden])').length === 0;
      });
      resultCount.textContent = `${visible.toLocaleString()} of ${directory.length.toLocaleString()} actor identities shown`;
    };
    search.addEventListener('input', draw);
    family.addEventListener('change', draw);
    explorer.addEventListener('guide:region-select', event => {
      const actor = directory.find(item => item.actor_id === event.detail?.actorId);
      if (!actor) return;
      frame.article.querySelectorAll('[data-actor-id][aria-pressed]').forEach(node => node.setAttribute('aria-pressed', 'false'));
      const card = frame.article.querySelector(`[data-actor-id="${actor.actor_id}"]`);
      if (card) card.setAttribute('aria-pressed', 'true');
      renderDetail(actor);
    });
    draw();
    renderDetail(null);

    const note = append(frame.article, 'aside', 'scope-note');
    append(note, 'strong', '', 'Identity boundary');
    append(note, 'p', '', 'Roles and affiliations appear alongside each name.');
    renderRelatedLinks(frame.article, context);
    return frame.article;
  }

  function TimelinePage(context) {
    const frame = pageFrame(context, `Explore the wartime record through selectable dates, events and map locations. All Events contains all ${formatNumber(context.model.counts.chronology_records)} records.`);
    const coverage = recordArray(modelData(context.model, 'gate3.daily_coverage')); const conflictStart = coverage[0] && coverage[0].date || '2026-02-28'; const conflictEnd = coverage[coverage.length - 1] && coverage[coverage.length - 1].date || String(context.model.release.current_osint_cutoff).slice(0, 10); const eventDate = item => String(item.timeline && item.timeline.date || item.event && item.event.event_date || ''); const wartime = context.model.chronology.filter(item => eventDate(item) >= conflictStart && eventDate(item) <= conflictEnd); const prewar = context.model.chronology.filter(item => eventDate(item) < conflictStart);
    const explorer = addSection(frame.article, 'Explore the war timeline', 'content-section timeline-explorer'); explorer.dataset.timelineController = 'current-state'; append(explorer, 'p', 'section-note', `${coverage.length.toLocaleString()} conflict days are represented from ${readableDate(conflictStart)} through ${readableDate(conflictEnd)}. At broad scale, markers group nearby dates; narrowing the window exposes individual events.`);
    const dailyCounts = new Map();
    wartime.forEach(item => { const date = eventDate(item); if (date) dailyCounts.set(date, (dailyCounts.get(date) || 0) + 1); });
    const densityRows = Array.from(dailyCounts, ([label, value]) => ({ label, value }));
    const visualizationRenderer = root && root.AtlasVisualizationRenderer;
    const density = visualizationRenderer && typeof visualizationRenderer.createEventDensity === 'function'
      ? visualizationRenderer.createEventDensity(context, {
          typeLabel: 'RECORDED-EVENT DENSITY NAVIGATOR',
          title: 'Accepted chronology density',
          description: 'Deterministic accepted event counts by date. This is record density, not operational intensity.',
          rows: densityRows,
          key: 'timeline-accepted-record-density',
          valuesLabel: 'Daily accepted-record counts',
          tableCaption: 'Accepted chronology records by date',
          categoryLabel: 'Date',
          valueLabel: 'Accepted records',
          numericNote: 'Accepted chronology records by period.'
        })
      : null;
    if (density) explorer.append(density);
    const controls = append(explorer, 'form', 'timeline-controls'); controls.addEventListener('submit', event => event.preventDefault()); const startLabel = append(controls, 'label', '', 'Window starts'); const startInput = append(startLabel, 'input'); startInput.type = 'date'; startInput.min = conflictStart; startInput.max = conflictEnd; const endLabel = append(controls, 'label', '', 'Window ends'); const endInput = append(endLabel, 'input'); endInput.type = 'date'; endInput.min = conflictStart; endInput.max = conflictEnd; const topicLabel = append(controls, 'label', '', 'Topic'); const topicSelect = append(topicLabel, 'select'); append(topicSelect, 'option', '', 'All topics').value = ''; ['Military', 'Hormuz', 'Economy', 'Diplomacy', 'Losses and damage', 'Wider record'].forEach(topic => { const option = append(topicSelect, 'option', '', topic); option.value = topic; }); const actorLabel = append(controls, 'label', '', 'Actor'); const actorSelect = append(actorLabel, 'select'); append(actorSelect, 'option', '', 'All actors').value = ''; Array.from(new Set(wartime.flatMap(eventActors))).sort().forEach(actor => { const option = append(actorSelect, 'option', '', context.services.actorIdentity.resolve(actor).label); option.value = actor; }); const windowLabel = append(controls, 'label', '', 'Timeline scale'); const windowSelect = append(windowLabel, 'select'); windowSelect.dataset.timelineScaleControl = 'window'; [['all', 'Full war'], ['60', '60 days'], ['30', '30 days'], ['7', '7 days']].forEach(([value, label]) => { const option = append(windowSelect, 'option', '', label); option.value = value; });
    const navigation = append(explorer, 'div', 'timeline-navigation'); const previous = append(navigation, 'button', 'action', 'Previous window'); previous.type = 'button'; const next = append(navigation, 'button', 'action', 'Next window'); next.type = 'button'; const full = append(navigation, 'button', 'action', 'Reset / full war'); full.type = 'button'; const resultCount = append(navigation, 'span', 'filter-result-count'); resultCount.setAttribute('aria-live', 'polite');
    const periodSummary = append(explorer, 'section', 'timeline-period-summary');
    append(periodSummary, 'p', 'card-kicker', 'SELECTED PERIOD SUMMARY');
    const periodRange = append(periodSummary, 'strong', 'timeline-period-range');
    const periodMeta = append(periodSummary, 'p', 'timeline-period-meta');
    const rail = append(explorer, 'div', 'timeline-marker-rail'); rail.setAttribute('aria-label', 'Selectable chronology markers'); rail.tabIndex = 0; const selection = append(explorer, 'div', 'timeline-selection'); const mapHost = append(explorer, 'div', 'timeline-map-host'); let selectedId = context.route.params.event || '';
    const parseDay = value => new Date(`${value}T12:00:00Z`); const dayString = value => value.toISOString().slice(0, 10); const daysBetween = (left, right) => Math.round((parseDay(right) - parseDay(left)) / 86400000) + 1; const setWindow = (start, end) => { startInput.value = start < conflictStart ? conflictStart : start; endInput.value = end > conflictEnd ? conflictEnd : end; };
    const replaceMap = records => {
      const previousMap = mapHost.querySelector('[data-component]');
      const liveMap = previousMap && (previousMap._atlasMapLibre || previousMap._atlasMap);
      if (liveMap && typeof liveMap.remove === 'function') try { liveMap.remove(); } catch (_) {}
      mapHost.replaceChildren();
      const mapped = mappedChronology(records, context.services.locationResolver);
      if (!mapped.length) { append(mapHost, 'p', 'empty-state', records.length === 1 ? 'This selected record has no source-supported map point. Its textual location remains in the record.' : 'No records in this view have source-supported map points.'); return; }
      mapHost.append(createRepresentativeMap(context, {
        typeLabel: 'SELECTED-WINDOW GEOGRAPHY',
        cameraModes: ['theater', 'gulf'],
        title: records.length === 1 ? 'Selected event location' : 'Locations in the active timeline window',
        records: mapped,
        description: `${mapped.length.toLocaleString()} visible record${mapped.length === 1 ? '' : 's'} include source-supported geography. Geography follows the same selected chronology window.`
      }));
    };
    const selectEvent = item => { selectedId = item.event_id; selection.replaceChildren(); renderEventCard(selection, item, context, { detail: true, topic: eventTopic(item) }); replaceMap([item]); rail.querySelectorAll('[data-event-id]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.eventId === selectedId))); };
    const draw = () => { if (!startInput.value || !endInput.value || startInput.value > endInput.value) setWindow(conflictStart, conflictEnd); const topic = topicSelect.value; const actor = actorSelect.value; const rows = wartime.filter(item => eventDate(item) >= startInput.value && eventDate(item) <= endInput.value).filter(item => !topic || eventTopic(item) === topic).filter(item => !actor || eventActors(item).includes(actor)); const span = daysBetween(startInput.value, endInput.value);
      const activeTopics = topic ? [topic] : Array.from(new Set(rows.map(eventTopic))).sort();
      periodRange.textContent = `${readableDate(startInput.value)} – ${readableDate(endInput.value)} · ${rows.length.toLocaleString()} accepted record${rows.length === 1 ? '' : 's'}`;
      periodMeta.textContent = `Active topics: ${activeTopics.length ? activeTopics.join(' · ') : 'none in this selection'}${actor ? ` · Actor filter: ${context.services.actorIdentity.resolve(actor).label}` : ''}. Recorded-event count is not operational intensity.`;
      if (density && typeof density._atlasSetRange === 'function') density._atlasSetRange(startInput.value, endInput.value);
      const broad = span > 62; const groups = new Map(); rows.forEach(item => { const date = eventDate(item); const parsed = parseDay(date); const key = broad ? `${parsed.getUTCFullYear()}-${String(parsed.getUTCMonth() + 1).padStart(2, '0')}` : date; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(item); }); rail.replaceChildren(); Array.from(groups.entries()).forEach(([key, items]) => { if (broad || items.length > 1 && span > 1) { const button = append(rail, 'button', 'timeline-marker cluster'); button.type = 'button'; const first = eventDate(items[0]); const last = eventDate(items[items.length - 1]); button.dataset.timelineCluster = key; button.textContent = broad ? `${readableDate(`${key}-01`).replace(/ 1,/, ',')} · ${items.length} events` : `${readableDate(key)} · ${items.length} events`; button.setAttribute('aria-label', `${items.length} events from ${readableDate(first)} through ${readableDate(last)}. Select to narrow this timeline window.`); button.addEventListener('click', () => { setWindow(first, last); windowSelect.value = String(Math.min(60, daysBetween(first, last))); draw(); }); } else { items.forEach(item => { const button = append(rail, 'button', 'timeline-marker event'); button.type = 'button'; button.dataset.eventId = item.event_id; button.setAttribute('aria-pressed', String(item.event_id === selectedId)); append(button, 'span', 'timeline-marker-date', readableDate(eventDate(item))); append(button, 'span', 'timeline-marker-title', publicNarrative(item.timeline && item.timeline.summary || item.event && item.event.summary, item.event_id)); button.addEventListener('click', () => selectEvent(item)); }); } }); resultCount.textContent = `${rows.length.toLocaleString()} wartime record${rows.length === 1 ? '' : 's'} in view`; if (!groups.size) append(rail, 'p', 'empty-state', 'No timeline records match this window and filter.'); const selected = rows.find(item => item.event_id === selectedId); if (selected) selectEvent(selected); else { selection.replaceChildren(); append(selection, 'p', 'empty-state', 'Select an event marker to inspect its evidence and map location.'); replaceMap(rows); } };
    const chooseScale = () => { if (windowSelect.value === 'all') setWindow(conflictStart, conflictEnd); else { const days = Number(windowSelect.value); const end = endInput.value || conflictEnd; const start = parseDay(end); start.setUTCDate(start.getUTCDate() - days + 1); setWindow(dayString(start), end); } draw(); };
    const shift = direction => { const span = daysBetween(startInput.value, endInput.value); const start = parseDay(startInput.value); const end = parseDay(endInput.value); start.setUTCDate(start.getUTCDate() + direction * span); end.setUTCDate(end.getUTCDate() + direction * span); if (dayString(start) < conflictStart) { setWindow(conflictStart, dayString(new Date(parseDay(conflictStart).getTime() + (span - 1) * 86400000))); } else if (dayString(end) > conflictEnd) { setWindow(dayString(new Date(parseDay(conflictEnd).getTime() - (span - 1) * 86400000)), conflictEnd); } else setWindow(dayString(start), dayString(end)); draw(); };
    if (density) density.addEventListener('guide:chart-range', event => {
      const start = event.detail && event.detail.startDate;
      const end = event.detail && event.detail.endDate;
      if (!start || !end) return;
      setWindow(start, end);
      windowSelect.value = 'all';
      draw();
    });
    setWindow(conflictStart, conflictEnd); [startInput, endInput].forEach(control => control.addEventListener('input', draw)); [topicSelect, actorSelect].forEach(control => control.addEventListener('change', draw)); windowSelect.addEventListener('change', chooseScale); previous.addEventListener('click', () => shift(-1)); next.addEventListener('click', () => shift(1)); full.addEventListener('click', () => { windowSelect.value = 'all'; setWindow(conflictStart, conflictEnd); draw(); }); draw();
    if (prewar.length) { const contextSection = append(frame.article, 'details', 'prewar-context'); contextSection.dataset.timelinePrewar = 'distinct'; append(contextSection, 'summary', '', `Prewar context (${prewar.length.toLocaleString()} records)`); append(contextSection, 'p', 'section-note', `These records explain causal or policy context before conflict Day 1, ${readableDate(conflictStart)}. They are not included in the ${coverage.length.toLocaleString()}-day war-duration count.`); const list = append(contextSection, 'div', 'record-list'); prewar.forEach(item => renderEventCard(list, item, context, { detail: true, topic: 'Prewar context' })); }
    renderRelatedLinks(frame.article, context); return frame.article;
  }

  function ChronologyPage(context) {
    const frame = pageFrame(context, 'Browse the complete chronology by date, actor, event type and evidence status. Record IDs and source IDs remain available for precise lookup, but the reading view leads with what happened.');
    const coverage = recordArray(modelData(context.model, 'gate3.daily_coverage')); const conflictStart = coverage[0] && coverage[0].date || '2026-02-28'; const conflictEnd = coverage[coverage.length - 1] && coverage[coverage.length - 1].date || String(context.model.release.current_osint_cutoff).slice(0, 10); const controls = append(frame.article, 'form', 'chronology-controls'); controls.addEventListener('submit', event => event.preventDefault());
    const searchLabel = append(controls, 'label', '', 'Search'); const search = append(searchLabel, 'input'); search.type = 'search'; search.placeholder = 'Event, location, actor, or text'; search.value = context.route.params.event || ''; const count = append(controls, 'p', 'chronology-count'); count.setAttribute('role', 'status'); const near = append(controls, 'p', 'chronology-near'); near.hidden = true; const filters = append(controls, 'details', 'chronology-filters'); const filterName = append(filters, 'summary', '', 'Filters'); const fields = append(filters, 'div', 'chronology-filter-fields'); const periodLabel = append(fields, 'label', '', 'Period'); const period = append(periodLabel, 'select'); [['', 'All records'], ['wartime', 'Wartime'], ['prewar', 'Prewar context']].forEach(([value, label]) => { const option = append(period, 'option', '', label); option.value = value; }); const fromLabel = append(fields, 'label', '', 'From'); const fromDate = append(fromLabel, 'input'); fromDate.type = 'date'; const throughLabel = append(fields, 'label', '', 'Through'); const throughDate = append(throughLabel, 'input'); throughDate.type = 'date'; const typeLabel = append(fields, 'label', '', 'Event type'); const typeSelect = append(typeLabel, 'select'); append(typeSelect, 'option', '', 'All event types').value = ''; Array.from(new Set(context.model.chronology.map(eventType).filter(Boolean))).sort().forEach(type => { const option = append(typeSelect, 'option', '', publicNarrative(type)); option.value = type; }); const actorLabel = append(fields, 'label', '', 'Actor'); const actorSelect = append(actorLabel, 'select'); append(actorSelect, 'option', '', 'All actors').value = ''; Array.from(new Set(context.model.chronology.flatMap(eventActors))).sort().forEach(actor => { const option = append(actorSelect, 'option', '', context.services.actorIdentity.resolve(actor).label); option.value = actor; }); const sourceLabel = append(fields, 'label', '', 'Source ID'); const source = append(sourceLabel, 'input'); source.type = 'search'; source.placeholder = 'SRC-…'; const evidenceLabel = append(fields, 'label', '', 'Evidence'); const evidence = append(evidenceLabel, 'select'); append(evidence, 'option', '', 'All evidence categories').value = ''; ['VERIFIED', 'CONFIRMED', 'SUPPORTED', 'UNVERIFIED', 'UNKNOWN'].forEach(status => { const option = append(evidence, 'option', '', displayTerm(status)); option.value = status; }); const knownByLabel = append(fields, 'label', '', 'Known by'); const knownBy = append(knownByLabel, 'input'); knownBy.type = 'date'; const clear = append(fields, 'button', 'action', 'Clear filters'); clear.type = 'button';
    const list = append(frame.article, 'div', 'record-list'); const pager = append(frame.article, 'div', 'pager'); const previous = append(pager, 'button', 'action', 'Previous page'); previous.type = 'button'; const pageCount = append(pager, 'span'); const next = append(pager, 'button', 'action', 'Next page'); next.type = 'button'; const pageSize = 40; let page = 1;
    const searchable = new Map(); const wordsOf = item => { if (!searchable.has(item)) searchable.set(item, foldText(searchText([item.event_id, item.event, item.timeline, item.source_ids, eventActors(item).map(actor => context.services.actorIdentity.resolve(actor).label), publicNarrative(eventType(item)), recordDay(item.timeline && item.timeline.date)]))); return searchable.get(item); };
    const suggest = terms => { const known = new Set(); context.model.chronology.forEach(item => (wordsOf(item).match(/[a-z]{4,}/g) || []).forEach(word => known.add(word))); const lost = terms.find(term => /^[a-z]{4,}$/.test(term) && !Array.from(known).some(word => word.includes(term))); if (!lost) return null; const best = Array.from(known).filter(word => Math.abs(word.length - lost.length) < 3).map(word => [editDistance(lost, word), word]).sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]))[0]; return best && best[0] <= Math.max(1, Math.floor(lost.length / 3)) ? { lost, word: best[1] } : null; };
    const draw = () => { const terms = foldText(search.value).split(/\s+/).filter(Boolean); const actor = actorSelect.value; const sourceQuery = source.value.trim().toUpperCase(); const evidenceValue = evidence.value; const knownDate = knownBy.value; const periodValue = period.value; const occurrenceFrom = fromDate.value; const occurrenceThrough = throughDate.value; const selectedType = typeSelect.value; const rows = context.model.chronology.filter(item => { const event = item.event || {}; const occurrence = String(item.timeline && item.timeline.date || event.event_date || ''); if (periodValue === 'wartime' && (occurrence < conflictStart || occurrence > conflictEnd)) return false; if (periodValue === 'prewar' && occurrence >= conflictStart) return false; if (occurrenceFrom && occurrence < occurrenceFrom) return false; if (occurrenceThrough && occurrence > occurrenceThrough) return false; if (selectedType && eventType(item) !== selectedType) return false; if (actor && !eventActors(item).includes(actor)) return false; if (sourceQuery && !(item.source_ids || []).some(id => id.includes(sourceQuery))) return false; if (evidenceValue) { const status = String(event.evidence_support || event.evidence_status || 'UNKNOWN'); if (evidenceValue === 'UNKNOWN' ? status !== 'UNKNOWN' : !status.includes(evidenceValue)) return false; } const firstKnown = event.first_verified || item.timeline && item.timeline.first_verified || event.first_reported || item.timeline && item.timeline.first_reported; if (knownDate && firstKnown && firstKnown > knownDate) return false; const words = terms.length ? wordsOf(item) : ''; return terms.every(term => words.includes(term)); }).slice().reverse(); const pageTotal = Math.max(1, Math.ceil(rows.length / pageSize)); if (page > pageTotal) page = pageTotal; const start = (page - 1) * pageSize; list.replaceChildren(); rows.slice(start, start + pageSize).forEach(item => { const card = renderEventCard(list, item, context, { detail: true }); if (terms.length) Array.from(card.children).filter(child => /^(H3|P)$/.test(child.tagName)).forEach(child => markWords(child, terms)); });
      const active = [period, fromDate, throughDate, typeSelect, actorSelect, source, evidence, knownBy].filter(control => control.value).length; filterName.textContent = active ? `Filters (${active} on)` : 'Filters'; clear.hidden = !active;
      const whole = context.model.chronology.length; count.textContent = rows.length === whole ? `${whole.toLocaleString()} records, newest first` : `${rows.length.toLocaleString()} of ${whole.toLocaleString()} records, newest first`; pageCount.textContent = `${rows.length.toLocaleString()} matching records · page ${page.toLocaleString()} of ${pageTotal.toLocaleString()}`;
      const hint = !rows.length && terms.length ? suggest(terms) : null; near.replaceChildren(); near.hidden = !hint; if (hint) { append(near, 'span', '', 'Did you mean '); const use = append(near, 'button', 'action', hint.word); use.type = 'button'; use.addEventListener('click', () => { search.value = foldText(search.value).replace(hint.lost, hint.word); page = 1; draw(); search.focus(); }); }
      previous.disabled = page <= 1; next.disabled = page >= pageTotal; if (!rows.length) append(list, 'div', 'empty-state', 'No records match. Try fewer words, or clear a filter.'); };
    clear.addEventListener('click', () => { [period, fromDate, throughDate, typeSelect, actorSelect, source, evidence, knownBy].forEach(control => { control.value = ''; }); page = 1; draw(); search.focus(); });
    [search, source, knownBy, fromDate, throughDate].forEach(control => control.addEventListener('input', () => { page = 1; draw(); })); [period, typeSelect, actorSelect, evidence].forEach(control => control.addEventListener('change', () => { page = 1; draw(); })); previous.addEventListener('click', () => { page = Math.max(1, page - 1); draw(); list.scrollIntoView({ block: 'start' }); }); next.addEventListener('click', () => { page += 1; draw(); list.scrollIntoView({ block: 'start' }); }); draw(); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function CampaignsPage(context) {
    const frame = pageFrame(context, 'The campaign unfolded across a wide region. A launch, penetration, impact, physical damage, whether something stopped working, and the effect on war goals are separate questions.');
    const boundary = addSection(frame.article, 'From damage to war results'); append(boundary, 'p', 'phase10-guardrail', 'A confirmed hit establishes a hit. Destruction and broader war effects require their own evidence.'); const framework = append(boundary, 'div', 'effect-framework-grid'); [['Physical damage', 'Visible or otherwise documented physical harm. Operating effect is shown separately.'], ['Asset lost', 'An individual asset is established destroyed, sunk, captured, abandoned, or otherwise unavailable. Broader force losses are shown separately.'], ['Subsystem damaged or lost', 'A component was damaged or lost. The status of the larger platform or system is shown separately.'], ['Function reduced', 'A specific operating function was reduced, interrupted, or unavailable. Physical damage is shown separately.'], ['Local effect', 'A demonstrated result at a specific site, unit, or limited area.'], ['Wider military effect', 'A documented effect on the broader campaign or theater.'], ['Effect on war goals', 'A documented effect on an actor’s ability to reach a stated war goal.']].forEach(([title, text]) => { const card = append(framework, 'article', 'effect-framework-card'); append(card, 'h3', '', title); append(card, 'p', '', text); }); append(boundary, 'p', 'section-note', 'This is not a severity ladder. Physical loss, operating effect and effect on war goals are separate findings. Atlas links them only when the evidence supports each step.');
    const chronology = context.model.chronology.filter(item => {
      const type = eventType(item);
      if (/(STRIKE|ATTACK|MISSILE|DRONE|INTERCEPT|MILITARY_OPERATION|NAVAL)/.test(type)) return true;
      // Newer qualified Gate3 packet events may carry event_class but no
      // legacy event_type. One accepted source-backed military report is one
      // recorded event, not one verified strike, hit, weapon or loss.
      const event = item && item.event || {};
      const day = String(event.event_date || item && item.timeline && item.timeline.date || '');
      return !type && day >= '2026-11-15' &&
        event.event_class === 'CORE_WARTIME_EVENT' &&
        (Array.isArray(item.source_ids) && item.source_ids.length > 0);
    });
    const tempo = addSection(frame.article, 'Recorded military activity by month');
    append(tempo, 'p', 'section-note', 'Recent source-qualified records may document an attributed military claim rather than a confirmed strike. Each accepted report counts as one record; military effects and weapons fired remain separate findings.');
    const months = new Map();
    chronology.forEach(item => { const month = String(item.timeline && item.timeline.date || '').slice(0, 7); if (month) months.set(month, (months.get(month) || 0) + 1); });
    const tempoRows = Array.from(months, ([label, value]) => ({ label, value }));
    const chartRenderer = root && root.AtlasVisualizationRenderer;
    if (chartRenderer && typeof chartRenderer.createCategoryBars === 'function') {
      tempo.append(chartRenderer.createCategoryBars(context, {
        typeLabel: 'RECORDED ACTIVITY · MONTHLY COUNT',
        title: 'Accepted military-event records by month',
        description: 'Recorded-event counts describe the accepted evidence record. They are not weapon totals or combat intensity.',
        rows: tempoRows,
        key: 'campaign-tempo',
        valuesLabel: 'Recorded military-event counts',
        tableCaption: 'Recorded military events by month',
        categoryLabel: 'Period',
        valueLabel: 'Recorded events',
        numericNote: 'These are recorded military-event counts. They are not totals for weapons, successful hits, destruction, or the complete pace of fighting.'
      }));
    } else {
      addBarChart(tempo, tempoRows, { label: 'Recorded military activity by month', note: 'Number of documented military events—not weapons fired. One record can describe a wave, and quieter dates may reflect gaps in available reporting.', key: 'campaign-tempo', valuesLabel: 'Recorded military-event counts', tableCaption: 'Recorded military events by month', categoryLabel: 'Period', valueLabel: 'Recorded events', numericNote: 'These are recorded military-event counts. They are not totals for weapons, successful hits, destruction, or the complete pace of fighting.' });
    }
    const strikes = recordArray(modelData(context.model, 'reconciliation.strikes')); frame.article.append(createRepresentativeMap(context, { typeLabel: 'STRIKE GEOGRAPHY', cameraModes: ['theater', 'gulf'], title: 'Strike geography', records: strikes, description: `${strikes.length.toLocaleString()} documented strike locations are plotted. Location precision follows the source record.` })); renderUnplottedRegionalEvents(frame.article, context, 'military');
    strikeLanes(tempo, strikes);
    const coalitionIranStrikes = strikes.filter(strike => /USA|US_ISR_COMBINED/.test(String(strike.actor || '')) && strike.target_type !== 'maritime_blockade_strike' && Number(strike.lat) >= 25 && Number(strike.lat) <= 40 && Number(strike.lon) >= 44 && Number(strike.lon) <= 64); const effects = addSection(frame.article, 'U.S. / coalition attacks inside Iran: what the evidence establishes'); append(effects, 'p', 'section-note', 'The attack, the physical damage and what it changed are separate findings. An unknown later result stays unknown.'); const effectsList = append(effects, 'div', 'record-list two-column-list'); coalitionIranStrikes.forEach(strike => { const card = addProvenanceCard(effectsList, context, { kicker: `${readableDate(strike.event_date)} · ${plainLabel(strike.verification)}`, title: publicNarrative(strike.name, strike.id), text: publicNarrative(strike.target_type || strike.purpose, 'Attack occurrence recorded; the target finding remains bounded by the cited source.'), technicalId: strike.id, technicalIdLabel: 'Stable strike record ID', item: strike }); card.dataset.strikeEffectId = strike.id; appendActorIdentities(card, context, [strike.actor || 'Actor unresolved']); addFactList(card, [['Attack occurrence', publicNarrative(strike.target_type || strike.purpose, 'Recorded; detail unresolved')], ['Physical effect', publicNarrative(strike.impact_grade || strike.effect, 'Unresolved')], ['Operating result', publicNarrative(strike.operational_effect, 'Unresolved unless separately established by the evidence')]]); });
    const damageObservations = recordArray(modelData(context.model, 'forensic.damage_observations')); const physical = addSection(frame.article, 'What was physically damaged?'); append(physical, 'p', 'section-note', 'These records show physical damage. Operating effects are shown separately.'); const physicalList = append(physical, 'div', 'record-list two-column-list'); damageObservations.forEach(observation => { const card = addProvenanceCard(physicalList, context, { kicker: `${plainLabel(observation.damage_confidence)} evidence strength`, title: publicNarrative(observation.target, observation.observation_id), text: publicNarrative(observation.observation), meta: 'Operating effect is shown separately.', technicalId: observation.observation_id, technicalIdLabel: 'Stable damage record ID', item: { source_ids: asArray(observation.sources) } }); card.dataset.damageObservationId = observation.observation_id; });
    const audits = recordArray(modelData(context.model, 'forensic.facility_claim_audits')); const propositions = addSection(frame.article, 'What did the damage change?'); append(propositions, 'p', 'section-note', 'Facility impacts and operating condition by site.'); const facilities = recordArray(modelData(context.model, 'ledger.facilities')); audits.forEach(audit => { const group = append(propositions, 'article', 'effect-proposition-group'); group.dataset.facilityAuditId = audit.facility_audit_id; append(group, 'h3', '', publicNarrative(audit.facility_name, audit.facility_id)); const list = append(group, 'div', 'record-list'); asArray(audit.propositions).forEach(proposition => addProvenanceCard(list, context, { kicker: `${plainLabel(proposition.axis, 'Evidence question')} · ${plainLabel(proposition.disposition)}`, title: publicNarrative(proposition.question), text: asArray(proposition.inference_basis).map(publicNarrative).join(' '), meta: `Evidence strength: ${plainLabel(proposition.analytic_confidence)}`, item: { source_ids: asArray(proposition.basis_sources) }, relatedRecords: [audit.facility_id] })); const facility = facilities.find(record => record.facility_id === audit.facility_id); if (facility) { const link = append(group, 'a', 'inline-route-link', `Open ${publicNarrative(facility.name, audit.facility_name)} in Bases & Infrastructure`); link.href = routeHref('military.facilities', { facility: audit.facility_id }); } });
    const movements = recordArray(modelData(context.model, 'gate3.movements')); if (movements.length) { const posture = addSection(frame.article, 'Troop and force movements'); append(posture, 'p', 'section-note', 'Force movements by announcement and movement date.'); const movementDetails = append(posture, 'details', 'secondary-context'); append(movementDetails, 'summary', '', `Review ${movements.length.toLocaleString()} movement records`); const movementList = append(movementDetails, 'div', 'record-list two-column-list'); movements.forEach(record => { const card = addProvenanceCard(movementList, context, { kicker: `${readableDate(record.date || record.execution_date)} · ${plainLabel(record.classification, 'Movement type recorded')}`, title: publicNarrative(record.display_label || `${record.from || 'Origin'} to ${record.to || 'destination'}`), text: publicNarrative(record.assessment_notes || record.reported_reason), meta: publicNarrative(record.war_change_assessment), item: record }); card.dataset.movementId = record.movement_id; appendActorIdentities(card, context, asArray(record.governments_or_parties).length ? record.governments_or_parties : [record.actor]); addFactList(card, [['Planning began', record.planning_origin_date && readableDate(record.planning_origin_date)], ['Formalized', record.agreement_formalized_date && readableDate(record.agreement_formalized_date)], ['Executed', record.execution_date && readableDate(record.execution_date)], ['What the timing shows', asArray(record.causation_language).map(publicNarrative).join(' ')]]); }); }
    const examples = addSection(frame.article, 'Representative campaign developments'); const eventList = append(examples, 'div', 'record-list'); chronology.slice(-8).reverse().forEach(item => renderEventCard(eventList, item, context, { topic: eventTopic(item), detail: true })); renderRelatedLinks(frame.article, context); return frame.article;
  }

  const FACILITY_OPERATIONAL_STATE_LABELS = Object.freeze({
    RED: 'Inoperable base (whole)',
    YELLOW: 'Damaged; parts inoperable',
    BLUE: 'Damaged; operable',
    GREEN: 'Untouched'
  });

  const FACILITY_PRESENTATION_STATE_LABELS = Object.freeze({
    ...FACILITY_OPERATIONAL_STATE_LABELS,
    PRESUMED_OPERABLE: 'Presumed operating (not verified)',
    PREWAR_DRAWDOWN: 'Prewar withdrawal / drawdown'
  });

  function facilityPresentationState(id, adjudication, facility) {
    const accepted = acceptedFacilityOperationalState(adjudication.classifiedById.get(id));
    if (accepted) return accepted;
    const unresolved = adjudication.unclassifiedById.get(id);
    if (!unresolved) return '';
    const note = String(unresolved.reason || '');
    // This is presentation policy, not a replacement for the accepted four-state finding.
    // Require an explicit *prewar* withdrawal. Ambiguous 'before/early war' stays presumed.
    if (/withdrew before the war|withdrawal completed before the war/i.test(note) ||
        (id === 'US-QASRAK' && /^Withdrawal began Feb\. 23, 2026\./i.test(String(facility && facility.current_presence_status || ''))) ||
        (id === 'US-RMELAN' && /Feb\. 23.*broader U\.S\. Syria withdrawal was underway/i.test(String(facility && facility.current_presence_status || '')))) return 'PREWAR_DRAWDOWN';
    return 'PRESUMED_OPERABLE';
  }

  function facilityOperationalAdjudication(model) {
    const payload = modelData(model, 'analysis.facility_operational_status') || {};
    const classified = asArray(payload.classified);
    const unclassified = asArray(payload.unclassified_tracked);
    const classifiedById = new Map(classified.map(item => [String(item && item.facility_id || ''), item]).filter(([id]) => id));
    const unclassifiedById = new Map(unclassified.map(item => [String(item && item.facility_id || ''), item]).filter(([id]) => id));
    return { payload, classified, unclassified, classifiedById, unclassifiedById };
  }

  function acceptedFacilityOperationalState(item) {
    const state = String(item && item.public_operational_state || '').toUpperCase();
    return Object.prototype.hasOwnProperty.call(FACILITY_OPERATIONAL_STATE_LABELS, state) ? state : '';
  }

  function appendFacilityStatusLegend(host) {
    const legend = append(host, 'div', 'facility-operational-legend');
    legend.dataset.facilityStatusAuthority = 'analysis.facility_operational_status';
    [
      ['RED', FACILITY_OPERATIONAL_STATE_LABELS.RED],
      ['YELLOW', FACILITY_OPERATIONAL_STATE_LABELS.YELLOW],
      ['BLUE', FACILITY_OPERATIONAL_STATE_LABELS.BLUE],
      ['GREEN', FACILITY_OPERATIONAL_STATE_LABELS.GREEN],
      ['PRESUMED_OPERABLE', FACILITY_PRESENTATION_STATE_LABELS.PRESUMED_OPERABLE],
      ['PREWAR_DRAWDOWN', FACILITY_PRESENTATION_STATE_LABELS.PREWAR_DRAWDOWN]
    ].forEach(([key, label]) => {
      const item = append(legend, 'span', 'facility-operational-legend-item');
      const swatch = append(item, 'i', 'facility-operational-swatch'); swatch.dataset.facilityOperationalStatus = key;
      append(item, 'span', '', label);
    });
    append(host, 'p', 'facility-operational-unclassified-note', 'Teal means presumed operating where no shutdown is established; it is not verified intact or undamaged. Purple identifies an accepted prewar withdrawal. Red, yellow, blue and green remain evidence-adjudicated findings.');
    return legend;
  }

  function FacilitiesPage(context) {
    const frame = pageFrame(context, 'For each base or facility, Atlas separates physical damage from whether it kept operating or later recovered.');
    const facilities = mergeCurrentRecords(modelData(context.model, 'ledger.facilities'), modelData(context.model, 'gate3.facilities'), ['facility_id', 'id']);
    const adjudication = facilityOperationalAdjudication(context.model);
    const mappedFacilities = facilities.map(facility => {
      const id = String(facility.facility_id || facility.id || '');
      return { ...facility, _visualOperationalStatus: facilityPresentationState(id, adjudication, facility) };
    });
    const verifiedCount = adjudication.classified.length;
    const presumedCount = mappedFacilities.filter(item => item._visualOperationalStatus === 'PRESUMED_OPERABLE').length;
    const drawdownCount = mappedFacilities.filter(item => item._visualOperationalStatus === 'PREWAR_DRAWDOWN').length;
    const claimAudits = recordArray(modelData(context.model, 'forensic.facility_claim_audits'));
    frame.article.append(createRepresentativeMap(context, {
      typeLabel: 'BASES & INFRASTRUCTURE · ACCEPTED FACILITY GEOGRAPHY',
      cameraModes: ['theater', 'gulf'],
      title: 'Facilities in the current record',
      records: mappedFacilities,
      description: `${verifiedCount} bases have a verified damage/operating classification; ${presumedCount} are presumed operating without proof of an intact base; ${drawdownCount} had an accepted prewar withdrawal. Map markers show the facility’s general location, not the exact point of impact.`
    }));
    appendFacilityStatusLegend(frame.article);

    const chartRenderer = root && root.AtlasVisualizationRenderer;
    if (chartRenderer && typeof chartRenderer.createCategoryBars === 'function') {
      const coverageRows = [
        ['Physical damage recorded', facilities.filter(item => asArray(item.verified_physical_damage).length).length],
        ['Functional effect recorded', facilities.filter(item => asArray(item.verified_functional_effect).length).length],
        ['Continued-operation evidence', facilities.filter(item => asArray(item.continued_operation_evidence).length).length],
        ['Repair/reconstitution evidence', facilities.filter(item => asArray(item.repair_evidence).length || asArray(item.reconstitution_evidence).length).length]
      ].map(([label, value]) => ({ label, value }));
      const coverage = addSection(frame.article, 'Accepted facility evidence coverage');
      append(coverage, 'p', 'section-note', 'Facility records by observed damage, operational state and evidence type.');
      coverage.append(chartRenderer.createCategoryBars(context, {
        typeLabel: 'FACILITY RECORD COVERAGE',
        title: 'Evidence dimensions present in accepted facility records',
        description: 'Overlapping record coverage only; not a damage score or mission-kill count.',
        rows: coverageRows,
        key: 'facility-evidence-coverage',
        valuesLabel: 'Facility records by evidence dimension',
        tableCaption: 'Facility records containing each accepted evidence dimension',
        categoryLabel: 'Evidence dimension',
        valueLabel: 'Facility records',
        numericNote: 'A facility can appear in more than one row. Physical damage and operational effect remain separate.'
      }));
    }

    const section = addSection(frame.article, 'Facility status');
    const list = append(section, 'div', 'record-list');
    facilities.forEach(facility => {
      const id = String(facility.facility_id || facility.id || '');
      const accepted = adjudication.classifiedById.get(id);
      const unresolved = adjudication.unclassifiedById.get(id);
      const publicState = facilityPresentationState(id, adjudication, facility);
      const mapState = FACILITY_PRESENTATION_STATE_LABELS[publicState] || 'Unclassified';
      const facilityAudits = claimAudits.filter(audit => audit.facility_id === facility.facility_id);
      const sourceContext = facilitySourceContext(facility);
      const adjudicationSources = asArray(accepted && accepted.source_ids).concat(asArray(unresolved && unresolved.source_ids));
      const allSourceIds = [...new Set([...sourceContext.sourceIds, ...adjudicationSources])];
      const card = addProvenanceCard(list, context, {
        kicker: [facility.country || facility.host, `Operational map state: ${mapState}`].filter(Boolean).join(' · '),
        title: publicNarrative(facility.name, facility.facility_id),
        text: publicNarrative(facility.assessment || facility.note, 'The facility remains in the record; no broader operating result is added without evidence.'),
        item: { source_ids: allSourceIds },
        localSources: sourceContext.localSources
      });
      card.dataset.facilityId = facility.facility_id;
      card.dataset.facilityOperationalStatus = publicState || 'UNCLASSIFIED';
      appendActorIdentities(card, context, [facilityActor(facility) || 'Actor unresolved']);
      const facts = append(card, 'dl', 'fact-list');
      const addFact = (term, values) => {
        const readable = (Array.isArray(values) ? values : [values]).filter(Boolean).map(value => typeof value === 'string' ? publicNarrative(value, '') : publicNarrative(value && (value.detail || value.assessment || value.note), '')).filter(Boolean);
        if (!readable.length) return;
        append(facts, 'dt', '', term);
        append(facts, 'dd', '', readable.slice(0, 2).join(' '));
      };
      addFact('Operational map state', mapState);
      if (accepted && accepted.basis) addFact('Why this map state is supported', accepted.basis);
      else if (unresolved && unresolved.reason) addFact('Why this facility remains unclassified', unresolved.reason);
      addFact('Physical damage', asArray(facility.verified_physical_damage).length ? facility.verified_physical_damage : [...asArray(facility.critical_assets_reported), ...asArray(facility.noncritical_or_soft_assets_reported)]);
      addFact('Operating effect', asArray(facility.verified_functional_effect).length ? facility.verified_functional_effect : facility.effect);
      addFact('Continued operation', asArray(facility.continued_operation_evidence).length ? facility.continued_operation_evidence : firstText(facility.continuity, facility.current_presence_status));
      facilityAudits.forEach(audit => appendFacilityAudit(card, context, audit));
    });
    renderRelatedLinks(frame.article, context);
    return frame.article;
  }

  function WeaponsPage(context) {
    const frame = pageFrame(context, 'Weapons fired, weapons that reached a target, and equipment destroyed are different counts. This page keeps them separate.');
    const expenditure = recordArray(modelData(context.model, 'ledger.munitions_expenditure')); const attrition = modelData(context.model, 'ledger.attrition_series'); const chartRenderer = root && root.AtlasVisualizationRenderer; const materialLosses = recordArray(modelData(context.model, 'current.material_losses')); const assetDisplay = modelData(context.model, 'analysis.asset_display'); const envelopes = modelData(context.model, 'forensic.loss_envelopes'); const rule = addSection(frame.article, 'What the counts mean'); append(rule, 'p', 'lead-copy', publicNarrative(modelData(context.model, 'ledger.munitions_expenditure').rule)); launchCounts(rule, expenditure); const quantitative = addSection(frame.article, 'Supported expenditure series'); append(quantitative, 'p', 'section-note', 'Only compatible accepted series are connected. Event-level launches, cumulative snapshots, interceptions, impacts and losses are not merged into one denominator.'); const usSeries = asArray(attrition.series && attrition.series.us_coalition_munitions_expenditure).filter(point => /tomahawk/i.test(String(point.munition || ''))).map(point => ({ label: point.date, value: point.value, display: `${point.qualifier === '>' ? 'More than ' : ''}${formatNumber(point.value)} ${publicNarrative(point.munition)}` })); if (chartRenderer && typeof chartRenderer.createTimeSeries === 'function' && usSeries.length > 1) quantitative.append(chartRenderer.createTimeSeries(context, { typeLabel: 'COMPATIBLE CUMULATIVE SERIES', title: 'Reported U.S. Tomahawk expenditure lower bound', description: 'Later cumulative reporting supersedes earlier cumulative reporting; the values are not added together.', rows: usSeries, axisName: 'Tomahawks', seriesName: 'Reported cumulative lower bound', key: 'weapons-us-tomahawk-series', valuesLabel: 'Accepted Tomahawk cumulative observations', tableCaption: 'Accepted U.S. Tomahawk cumulative observations', categoryLabel: 'Date', valueLabel: 'Reported cumulative count', numericNote: 'This line is limited to the compatible Tomahawk cumulative series and does not include unrelated strike-munition aggregates.' })); const iranOpening = asArray(attrition.series && attrition.series.iran_aligned_munitions_expenditure).filter(point => point.date === '2026-03-04').map(point => ({ label: publicNarrative(point.munition, 'munition'), value: point.value, display: `${point.qualifier === '>' ? 'More than ' : ''}${formatNumber(point.value)}` })); if (chartRenderer && typeof chartRenderer.createCategoryBars === 'function' && iranOpening.length) quantitative.append(chartRenderer.createCategoryBars(context, { typeLabel: 'OPENING CUMULATIVE LOWER BOUNDS', title: 'Iranian opening expenditure snapshots', description: 'Same accepted cutoff; separate munition families. These bars are not interception or impact counts.', rows: iranOpening, key: 'weapons-iran-opening-snapshot', valuesLabel: 'Accepted opening expenditure lower bounds', tableCaption: 'Iranian opening expenditure lower bounds by munition family', categoryLabel: 'Munition family', valueLabel: 'Reported lower bound', numericNote: 'Launch expenditure is not the same as interception, impact, target hit or destruction.' })); const sides = addSection(frame.article, 'Weapons used'); const columns = append(sides, 'div', 'comparison-grid'); ['U.S./COALITION', 'IRAN/ALIGNED'].forEach(side => { const column = append(columns, 'section', 'comparison-column'); const heading = append(column, 'h3', 'actor-section-heading'); heading.append(context.services.actorIdentity.create(context.documentObject, side === 'U.S./COALITION' ? 'United States' : 'Iran')); append(heading, 'span', '', side === 'U.S./COALITION' ? ' / coalition' : ' / aligned'); expenditure.filter(record => record.side === side).forEach(record => { const card = addProvenanceCard(column, context, { kicker: `${readableDate(record.period_end || record.event_date)} · ${plainLabel(record.evidence_type)}`, title: `${formatQuantity(record)} ${publicNarrative(record.munition)}`, text: publicNarrative(record.note), meta: record.cost_low ? `Recorded cost basis: $${(Number(record.cost_low) / 1e9).toFixed(2)} billion` : plainLabel(record.cost_status, 'No compatible price basis recorded'), item: record }); card.dataset.expenditureId = record.expenditure_id; appendActorIdentities(card, context, [record.actor || record.side]); }); });
    const series = addSection(frame.article, 'Reported totals over time'); append(series, 'p', 'section-note', 'Cumulative and incident figures by reporting period.'); const seriesGrid = append(series, 'div', 'record-list two-column-list'); Object.entries(attrition.series || {}).filter(([key]) => key.includes('munitions_expenditure')).forEach(([key, points]) => { asArray(points).forEach(point => { const card = addProvenanceCard(seriesGrid, context, { kicker: `${readableDate(point.date)} · ${plainLabel(point.value_type, 'Recorded series value')}`, title: `${point.qualifier === '>' ? 'More than ' : ''}${formatNumber(point.value)} ${publicNarrative(point.munition, 'munitions')}`, text: publicNarrative(point.note, 'A launch or expenditure value does not establish interception, impact, target hit or destruction.'), meta: `Record: ${plainLabel(key)}`, item: point }); appendActorIdentities(card, context, [key.startsWith('iran_') ? 'Iran' : 'United States']); }); });
    const approvedMetrics = addSection(frame.article, 'Missile and launcher estimates'); append(approvedMetrics, 'p', 'section-note', 'Neutralized ≠ destroyed. Missile and launcher estimates by category and source.'); const metricGrid = append(approvedMetrics, 'div', 'record-list two-column-list'); asArray(assetDisplay.iran && assetDisplay.iran.headline_categories).filter(item => ['launchers', 'missile_inventory'].includes(item.id)).forEach(item => { const card = addProvenanceCard(metricGrid, context, { kicker: plainLabel(item.public_status), title: `${item.headline} · ${item.label}`, text: publicNarrative(item.note || item.scope), meta: `${publicNarrative(item.subheadline)} · ${publicNarrative(item.scope)}`, item }); card.dataset.weaponMetricId = item.id; appendActorIdentities(card, context, ['Iran']); if (item.components) addFactList(card, item.components.map(([label, value]) => [label, formatNumber(value)])); }); const missileEnvelope = asArray(envelopes.categories).find(item => item.category === 'MISSILE_UAS_INVENTORY'); if (missileEnvelope) { const range = missileEnvelope.cost_model_range_usd || {}; addProvenanceCard(metricGrid, context, { kicker: 'Estimated range · not a confirmed inventory count', title: `${formatUsd(range.low)} – ${formatUsd(range.high)}`, text: 'Estimated value range for missile/UAS inventory. It remains an estimate and is not added to launch counts.', meta: `Middle estimate: ${formatUsd(range.central)}`, item: { source_ids: asArray(missileEnvelope.envelopes).flatMap(sourceIdsFrom) } }); }
    const linked = materialLosses.filter(record => record.side !== 'CIVILIAN/COMMERCIAL' && /(air|aircraft|helicopter|missile|drone|uas|launcher|radar|patriot|thaad)/i.test(`${record.item || ''} ${record.service || ''}`)); const durable = addSection(frame.article, 'Related equipment losses'); append(durable, 'p', 'section-note', `${linked.length.toLocaleString()} loss records are linked by the recorded item or service. They remain separate from weapons used.`); const durableList = append(durable, 'div', 'record-list two-column-list'); linked.forEach(record => { const card = addLossCard(durableList, context, record); card.dataset.weaponLossId = record.loss_id; });
    const aviation = recordArray(modelData(context.model, 'forensic.aviation_reconciliation')); const aviationSection = addSection(frame.article, 'Aircraft loss cross-check'); append(aviationSection, 'p', 'section-note', publicNarrative(modelData(context.model, 'forensic.aviation_reconciliation').assessment)); const aviationList = append(aviationSection, 'div', 'record-list two-column-list'); aviation.forEach(record => { const card = addProvenanceCard(aviationList, context, { kicker: readableDate(record.date), title: `${record.id} · ${record.aircraft}`, text: record.event, meta: `Crew status: ${record.crew_status}`, item: record }); card.dataset.aviationId = record.id; appendActorIdentities(card, context, [record.actor]); });
    const unresolved = append(frame.article, 'aside', 'scope-note'); append(unresolved, 'strong', '', 'Other military outcomes'); append(unresolved, 'p', '', 'Interceptions, impacts and known-target hits have separate counts.'); const gaps = addSection(frame.article, 'Limits of these totals'); const gapList = append(gaps, 'ul', 'method-list'); asArray(modelData(context.model, 'ledger.attrition_series').gaps).forEach(gap => append(gapList, 'li', '', publicNarrative(gap))); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function LossesPage(context) {
    const frame = pageFrame(context, 'Casualties, equipment losses, munition use and costs by category.');
    const corrections = modelData(context.model, 'analysis.casualty_corrections'); const losses = recordArray(modelData(context.model, 'current.material_losses')); const assetDisplay = modelData(context.model, 'analysis.asset_display'); const envelopeData = modelData(context.model, 'forensic.loss_envelopes'); const leadershipData = modelData(context.model, 'forensic.leadership_casualties'); const aviationData = modelData(context.model, 'forensic.aviation_reconciliation'); const pilotData = modelData(context.model, 'forensic.pilot_rescue_timeline'); const casualtyEvents = recordArray(modelData(context.model, 'gate3.casualties'));
    const summary = addSection(frame.article, 'What is recorded'); append(summary, 'p', 'lead-copy', `${losses.length.toLocaleString()} loss records preserve confirmed, damaged, reported, claimed, targeted and unresolved states. A record is not the same thing as one physical asset, and civilian/commercial losses remain separate from military losses.`);
    const mappedLosses = losses.filter(record => MapView.pointFromRecord(record, context.services.locationResolver));
    if (mappedLosses.length) frame.article.append(MapView.create(context, { title: 'Where recorded losses occurred', records: mappedLosses, description: `${mappedLosses.length.toLocaleString()} loss record${mappedLosses.length === 1 ? '' : 's'} include source-supported locations. Select a point for the record and its evidence.` }));
    const visualizations = addSection(frame.article, 'Losses by status and type'); const statusCounts = new Map(); losses.forEach(record => statusCounts.set(plainLabel(record.status, 'Status unresolved'), (statusCounts.get(plainLabel(record.status, 'Status unresolved')) || 0) + 1)); const statusChart = addBarChart(visualizations, Array.from(statusCounts, ([label, value]) => ({ label, value })), { label: 'Loss records by status', note: 'These are record counts, not counts of destroyed equipment. Targeted, reported, damaged, claimed and unresolved records remain separate.', key: 'loss-physical-state-record-counts', valuesLabel: 'Numeric record counts by physical or claim state', tableCaption: 'Loss records by status', categoryLabel: 'Recorded state', valueLabel: 'Records', numericNote: 'Each value counts records. It does not sum platform quantity or convert an unknown quantity to zero.' }); statusChart.dataset.lossVisualization = 'physical-state-record-counts'; const categoryCounts = new Map(); losses.forEach(record => categoryCounts.set(plainLabel(record.accounting_category, 'Class unresolved'), (categoryCounts.get(plainLabel(record.accounting_category, 'Class unresolved')) || 0) + 1)); const categoryChart = addBarChart(visualizations, Array.from(categoryCounts, ([label, value]) => ({ label, value })), { label: 'Loss records by type', note: 'This view groups records by loss type. It does not add overlapping quantities, estimate ranges or modeled values.', key: 'loss-accounting-class-record-counts', valuesLabel: 'Numeric record counts by loss type', tableCaption: 'Loss records by type', categoryLabel: 'Loss type', valueLabel: 'Records', numericNote: 'These are record counts—not physical-asset totals, replacement costs or confirmed-destruction totals.' }); categoryChart.dataset.lossVisualization = 'accounting-class-record-counts';
    const personnel = addSection(frame.article, 'People'); append(personnel, 'p', 'section-note', 'Personnel losses and named senior figures.'); const personnelGrid = append(personnel, 'div', 'casualty-columns'); const us = append(personnelGrid, 'section', 'casualty-column'); const usHeading = append(us, 'h3', 'actor-section-heading'); usHeading.append(context.services.actorIdentity.create(context.documentObject, 'United States')); const usMetrics = append(us, 'div', 'metric-grid compact-metrics'); addMetric(usMetrics, formatNumber(corrections.united_states.current_display.total_military_dead), 'Total military dead', 'Combined reported military deaths; not labeled entirely KIA.'); addMetric(usMetrics, formatNumber(corrections.united_states.current_display.wounded), 'Wounded in action', 'Current cumulative wounded-in-action total.'); addMetric(usMetrics, formatNumber(corrections.united_states.current_display.missing), 'Missing in action', 'Kept separate until a source explicitly resolves the person’s status.'); us.append(EvidenceDrawer.create(context, { sources: corrections.united_states.sources.map((_, index) => `US-CAS-${index}`) }, { localSources: Object.fromEntries(corrections.united_states.sources.map((source, index) => [`US-CAS-${index}`, source])) })); const iran = append(personnelGrid, 'section', 'casualty-column'); const iranHeading = append(iran, 'h3', 'actor-section-heading'); iranHeading.append(context.services.actorIdentity.create(context.documentObject, 'Iran')); const iranMetrics = append(iran, 'div', 'metric-grid compact-metrics'); addMetric(iranMetrics, formatNumber(corrections.iran.official_snapshot.military_dead), 'military-death subtotal', `${readableDate(corrections.iran.official_snapshot.date)} official snapshot; not an August military-only cumulative total.`); addMetric(iranMetrics, formatNumber(corrections.iran.official_snapshot.civilian_dead), 'civilian dead', 'Same dated official snapshot.'); addMetric(iranMetrics, 'Unresolved', 'current military wounded / missing', 'No supported current nationwide military-only totals are in the record.'); iran.append(EvidenceDrawer.create(context, { sources: corrections.iran.sources.map((_, index) => `IR-CAS-${index}`) }, { localSources: Object.fromEntries(corrections.iran.sources.map((source, index) => [`IR-CAS-${index}`, source])) })); const warning = append(frame.article, 'details', 'scope-note casualty-method'); append(warning, 'summary', '', 'How casualty totals are counted'); append(warning, 'p', '', 'The missing service member may also appear in a later death total. Atlas therefore does not add dead + wounded + missing until the record confirms that the same person is not counted twice.');
    if (casualtyEvents.length) { const eventLedger = append(personnel, 'details', 'secondary-context casualty-event-ledger'); append(eventLedger, 'summary', '', `Browse ${casualtyEvents.length.toLocaleString()} casualty incident records`); append(eventLedger, 'p', 'section-note', 'These records show how each source counted casualties for a specific incident or dated total. They are not automatically added to the headline totals or to each other.'); const eventList = append(eventLedger, 'div', 'record-list two-column-list'); casualtyEvents.forEach(record => { const card = addProvenanceCard(eventList, context, { kicker: `${readableDate(record.event_date || record.death_date)} · ${plainLabel(record.evidence_status, 'Evidence status recorded')}`, title: `${publicNarrative(record.country || record.organization, 'Actor not specified')} casualty record`, text: publicNarrative(record.notes), meta: `${plainLabel(record.aggregation_type, 'Counting method recorded')} · ${plainLabel(record.display_category, 'Casualty category recorded')}`, item: record }); card.dataset.casualtyId = record.casualty_id; appendActorIdentities(card, context, [record.country || record.organization || record.side]); addFactList(card, [['Killed', record.killed === null || record.killed === undefined ? 'Not reported' : formatNumber(record.killed)], ['Wounded', record.wounded === null || record.wounded === undefined ? 'Not reported' : formatNumber(record.wounded)], ['Missing', record.missing === null || record.missing === undefined ? 'Not reported' : formatNumber(record.missing)], ['How to compare', record.compare_only_with_same_category ? 'Compare only with the same casualty category' : 'Use the record’s stated counting rule']]); }); }
    const leaders = recordArray(leadershipData); const leadership = addSection(personnel, 'Named senior Iranian figures', 'subsection'); append(leadership, 'p', 'section-note', `${leaders.length.toLocaleString()} named records form a minimum list. Possible overlap with broader casualty totals is why this list is not added to them.`); const leadershipList = append(leadership, 'div', 'record-list two-column-list'); leaders.forEach(record => { const affiliation = /IRGC/i.test(record.role_at_death || '') ? 'IRGC' : 'Iran'; const card = addProvenanceCard(leadershipList, context, { kicker: `${readableDate(record.death_date)} · ${plainLabel(record.death_status)}`, title: record.name, text: record.confirmation_basis, meta: `${record.role_at_death} · ${plainLabel(record.analytic_confidence)} evidence strength`, item: record }); card.dataset.leadershipId = record.leadership_id; appendActorIdentities(card, context, [{ name: record.name, entityType: 'person', role: record.role_at_death, affiliation }], { subtitle: true }); addFactList(card, [['Status', plainLabel(record.death_status)], ['Likelihood', plainLabel(record.analytic_likelihood)], ['Attribution', record.attribution], ['Date precision', plainLabel(record.date_precision)]]); });
    const material = addSection(frame.article, 'Equipment'); append(material, 'p', '', `Browse all ${losses.length.toLocaleString()} loss records. Claimed, reported, probable, verified and unresolved states stay separate; unknown quantities never become zero.`); const claimBoundary = append(material, 'aside', 'scope-note material-loss-claim-boundary'); append(claimBoundary, 'strong', '', 'Claimed ≠ verified'); append(claimBoundary, 'p', '', 'IRGC claim: six vessel successes. Verified loss count not established. The claim remains in the Lie Ledger and is not converted into six loss records.'); const controls = append(material, 'form', 'loss-controls'); controls.addEventListener('submit', event => event.preventDefault()); const controlsByField = {}; const addFilter = (field, label, values) => { const wrapper = append(controls, 'label', '', label); const select = append(wrapper, 'select'); select.dataset.lossFilter = field; append(select, 'option', '', `All ${label.toLowerCase()}`).value = ''; values.filter(Boolean).sort().forEach(value => { const option = append(select, 'option', '', publicNarrative(value)); option.value = String(value).toLowerCase(); }); controlsByField[field] = select; return select; }; addFilter('actor', 'Actor / owner', [...new Set(losses.map(record => record.owner || record.side))]); addFilter('service', 'Service', [...new Set(losses.map(record => record.service))]); addFilter('class', 'Type', [...new Set(losses.map(record => record.accounting_category))]); addFilter('physical', 'Loss status', [...new Set(losses.map(record => record.status))]); addFilter('evidence', 'Evidence strength', [...new Set(losses.map(record => record.confidence))]); const filterCount = append(controls, 'p', 'filter-result-count'); filterCount.setAttribute('aria-live', 'polite');
    const lossSideGroup = record => { const side = String(record.side || ''); if (side === 'U.S./COALITION') return 'us-coalition'; if (side === 'IRAN/ALIGNED') return 'iran-aligned'; if (side === 'CIVILIAN/COMMERCIAL' || side.includes('COMMERCIAL')) return 'civilian-commercial'; return 'unclassified'; }; const groupDefinitions = [{ title: 'United States / coalition losses', actor: 'United States', suffix: ' / coalition losses', group: 'military', key: 'us-coalition' }, { title: 'Iran / aligned losses', actor: 'Iran', suffix: ' / aligned losses', group: 'military', key: 'iran-aligned' }, { title: 'Civilian and commercial losses', group: 'commercial', key: 'civilian-commercial' }, { title: 'Other / not classified', group: 'unclassified', key: 'unclassified' }]; const groupViews = groupDefinitions.map(definition => { const section = append(material, 'section', 'loss-side-group'); section.dataset.lossGroup = definition.group; section.dataset.lossSideGroup = definition.key; const heading = append(section, 'h3', `ledger-group-heading${definition.actor ? ' actor-section-heading' : ''}`); if (definition.actor) { heading.append(context.services.actorIdentity.create(context.documentObject, definition.actor)); append(heading, 'span', '', definition.suffix); } else heading.textContent = definition.title; const records = losses.filter(record => lossSideGroup(record) === definition.key); append(section, 'p', 'section-note', `${records.length.toLocaleString()} loss record${records.length === 1 ? '' : 's'} in this group.`); const list = append(section, 'div', 'record-list two-column-list'); records.forEach(record => addLossCard(list, context, record)); return { section, heading, list }; });
    const drawLosses = () => { let visible = 0; material.querySelectorAll('[data-loss-id]').forEach(card => { card.hidden = Object.entries(controlsByField).some(([field, control]) => control.value && card.dataset[`loss${field[0].toUpperCase()}${field.slice(1)}`] !== control.value); if (!card.hidden) visible += 1; }); groupViews.forEach(view => { view.section.hidden = view.list.querySelectorAll('[data-loss-id]:not([hidden])').length === 0; }); filterCount.textContent = `${visible.toLocaleString()} of ${losses.length.toLocaleString()} loss records shown`; }; Object.values(controlsByField).forEach(control => control.addEventListener('change', drawLosses)); drawLosses();
    const assetSection = addSection(frame.article, 'Iranian asset breakdown'); append(assetSection, 'p', 'section-note', `${publicNarrative(assetDisplay.doctrine)} Some categories overlap; do not add them together.`); const assetList = append(assetSection, 'div', 'record-list two-column-list'); asArray(assetDisplay.iran && assetDisplay.iran.headline_categories).forEach(record => { const card = addProvenanceCard(assetList, context, { kicker: plainLabel(record.public_status), title: `${record.headline} · ${record.label}`, text: publicNarrative(record.note || record.scope), meta: `${publicNarrative(record.subheadline)} · ${publicNarrative(record.scope)}`, item: record }); card.dataset.assetCategoryId = record.id; appendActorIdentities(card, context, ['Iran']); if (record.components) addFactList(card, record.components.map(([label, value]) => [label, formatNumber(value)])); });
    const envelopes = addSection(frame.article, 'Estimated loss ranges'); append(envelopes, 'p', 'section-note', 'These are estimates, not confirmed loss counts. Overlapping ranges are not added together or mixed into the loss-record totals.'); const envelopeList = append(envelopes, 'div', 'record-list'); asArray(envelopeData.categories).forEach(category => { const range = category.cost_model_range_usd || {}; const low = range.low === undefined ? range.all_region_model_low : range.low; const central = range.central === undefined ? range.all_region_model_central : range.central; const high = range.high === undefined ? range.all_region_model_high : range.high; const card = addProvenanceCard(envelopeList, context, { kicker: `${plainLabel(category.model_status, 'Estimated range')} · not a confirmed count`, title: `${plainLabel(category.category)} · ${formatUsd(low)} – ${formatUsd(high)}`, text: `Middle estimate: ${formatUsd(central)}. ${asArray(category.overlap_notes).map(publicNarrative).join(' ')}`, meta: 'Low, middle and high estimates remain separate.', item: { source_ids: asArray(category.envelopes).flatMap(sourceIdsFrom) } }); card.dataset.envelopeCategory = category.category; asArray(category.envelopes).forEach(envelope => { const detail = append(card, 'details', 'envelope-detail'); append(detail, 'summary', '', `${publicNarrative(envelope.label)} · ${formatUsd(envelope.estimated_cost_usd)}`); addFactList(detail, [['Estimate status', plainLabel(envelope.estimate_status)], ['Evidence strength', plainLabel(envelope.confidence)], ['Can this be added?', plainLabel(envelope.additivity)], ['What the estimate uses', envelope.quantity_basis], ['How it was estimated', envelope.methodology], ['What is excluded', asArray(envelope.exclusions).join('; ')]]); if (sourceIdsFrom(envelope).length) detail.append(EvidenceDrawer.create(context, envelope)); }); });
    const aviationSection = addSection(frame.article, 'Aviation and pilot details'); append(aviationSection, 'p', 'section-note', publicNarrative(aviationData.assessment)); const aviationList = append(aviationSection, 'div', 'record-list two-column-list'); recordArray(aviationData).forEach(record => { const card = addProvenanceCard(aviationList, context, { kicker: readableDate(record.date), title: `${record.id} · ${record.aircraft}`, text: record.event, meta: `Crew status: ${record.crew_status}`, item: record }); card.dataset.aviationId = record.id; appendActorIdentities(card, context, [record.actor]); }); const pilot = addSection(aviationSection, 'Pilot recovery timeline', 'subsection'); append(pilot, 'p', 'section-note', publicNarrative(pilotData.method_rule)); addSequence(pilot, context, recordArray(pilotData).sort((a, b) => a.sequence - b.sequence).map(record => ({ date: record.date, title: `${record.id} · ${plainLabel(record.status)}`, text: record.event, item: record })), { className: 'story-sequence pilot-rescue-sequence' }); pilot.querySelectorAll('.story-step').forEach((item, index) => { item.dataset.pilotRescueId = recordArray(pilotData).sort((a, b) => a.sequence - b.sequence)[index].id; });
    const method = addSection(frame.article, 'How these records are counted'); append(method, 'p', '', 'Status, quantity notes and source links are preserved. Claims, targeted assets, damaged equipment, neutralized systems, modeled quantities and calculated ranges are never relabeled as confirmed destruction.'); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function ImageryPage(context) {
    const frame = pageFrame(context, 'Imagery shows visible physical change. Whether a facility stopped operating is shown separately. Each entry keeps its facility, source, location precision and stated limits.');
    const overlays = recordArray(modelData(context.model, 'ledger.bda_overlays'));
    const facilities = mergeCurrentRecords(modelData(context.model, 'ledger.facilities'), modelData(context.model, 'gate3.facilities'), ['facility_id', 'id']);
    const damageObservations = recordArray(modelData(context.model, 'forensic.damage_observations'));
    const facilityClaimAudits = recordArray(modelData(context.model, 'forensic.facility_claim_audits'));
    const currentImagery = context.model.chronology.filter(record => imageryPayloads(record).length);
    const imageryRecords = [...overlays, ...damageObservations, ...currentImagery];
    const descriptors = imageryRecords.flatMap(record => imageryPayloads(record)).map(payload => imageryDescriptor(payload, context.services.locationResolver, facilities));

    let mapView = null;
    // A picture record without a written title takes the name of the site it refers to.
    const titleOf = item => { const site = facilities.find(record => [record.facility_id, record.id].includes(item.evidenceRecord.facility_ref || item.evidenceRecord.facility_id)); return mapTitle(item.evidenceRecord, item.point && item.point.label || site && site.name); };
    if (descriptors.length) {
      const selected = addSection(frame.article, 'Selected imagery', 'content-section imagery-selected-section');
      append(selected, 'p', 'section-note', 'An attack record establishes an event. A physical damage observation records what imagery or reporting shows. Operating effect requires separate evidence and is not inferred from visible damage alone.');
      const workspace = append(selected, 'div', 'imagery-review-workspace');
      const plate = append(workspace, 'figure', 'imagery-selected-plate');
      const detail = append(workspace, 'div', 'imagery-selected-detail');
      append(selected, 'p', 'chart-hint', `Each card is one record. A closed bracket is a confirmed place, and a broken one is not.${descriptors.some(item => item.imageUrl) ? '' : ' The Guide holds no picture files itself, so each card leads to the sources that describe or show the damage.'}`);
      const filmstrip = append(selected, 'div', 'imagery-filmstrip');
      filmstrip.setAttribute('role', 'list');
      const buttons = [];

      const tierTextFor = item => ({
        A: 'Image location confirmed.',
        B: 'Mapped site footprint confirmed.',
        C: 'Location confirmed; source material is linked in the record.',
        D: 'Source material is linked in the record; no confirmed image location is shown.'
      }[item.tier] || 'Imagery evidence remains bounded by the accepted record.');

      const renderSelected = index => {
        const item = descriptors[index];
        if (!item) return;
        plate.replaceChildren();
        detail.replaceChildren();
        selected.dataset.selectedImageryIndex = String(index);
        selected.dataset.selectedImageryTier = item.tier;
        const title = titleOf(item);
        const owner = imageryActor(item, facilities);
        if (item.imageUrl) {
          const image = append(plate, 'img', 'imagery-selected-image');
          image.src = item.imageUrl;
          image.alt = `Imagery evidence for ${title}`;
          image.loading = 'eager';
        } else {
          plate.hidden = true;
        }
        if (item.imageUrl) {
          plate.hidden = false;
          append(plate, 'figcaption', '', tierTextFor(item));
        }
        const observation = Boolean(item.evidenceRecord.observation_id);
        const card = addProvenanceCard(detail, context, {
          kicker: observation
            ? `Physical damage observation · ${plainLabel(item.evidenceRecord.damage_confidence, 'Evidence status recorded')}`
            : publicNarrative(item.record.imagery_type, 'Imagery evidence'),
          title,
          text: publicNarrative(item.evidenceRecord.observation || item.record.limitations || item.evidenceRecord.event && item.evidenceRecord.event.summary, tierTextFor(item)),
          meta: observation
            ? `${tierTextFor(item)} Location certainty: ${plainLabel(item.evidenceRecord.location_confidence, 'Unresolved')}. Operating effect is shown separately.`
            : tierTextFor(item),
          item: evidenceEnvelope(item.evidenceRecord)
        });
        appendActorIdentities(card, context, [owner || 'Actor unresolved']);
        if (!item.imageUrl) {
          const sourceLinks = card.querySelector('details.evidence-drawer');
          if (sourceLinks) {
            sourceLinks.open = true;
            const summary = sourceLinks.querySelector(':scope > summary');
            if (summary) summary.textContent = 'Imagery and source links';
          }
        }
        if (observation) card.dataset.damageObservationId = item.evidenceRecord.observation_id;
        buttons.forEach((button, buttonIndex) => button.setAttribute('aria-pressed', String(buttonIndex === index)));
        if (mapView && typeof mapView._atlasFocusRecord === 'function') mapView._atlasFocusRecord(item.evidenceRecord);
      };

      descriptors.forEach((item, index) => {
        const button = append(filmstrip, 'button', 'imagery-filmstrip-button');
        button.type = 'button';
        button.setAttribute('role', 'listitem');
        button.setAttribute('aria-pressed', 'false');
        button.dataset.imageryTier = item.tier;
        const owner = imageryActor(item, facilities);
        append(button, 'span', 'card-kicker', publicNarrative(item.record.imagery_type, item.evidenceRecord.observation_id ? 'Physical damage observation' : 'Imagery evidence'));
        append(button, 'strong', '', titleOf(item));
        const readerForm = item.imageUrl ? 'Image available' : item.tier === 'B' ? 'Mapped footprint' : item.point ? 'Location confirmed' : 'Source links';
        append(button, 'small', '', [owner, readerForm].filter(Boolean).join(' · '));
        button.addEventListener('click', () => renderSelected(index));
        buttons.push(button);
      });

      const initialIndex = Math.max(0, descriptors.findIndex(item => item.imageUrl));
      renderSelected(initialIndex);
    }

    mapView = createRepresentativeMap(context, {
      typeLabel: 'DAMAGE IMAGERY · LOCATION CONTEXT',
      cameraModes: ['theater', 'gulf'],
      title: 'Locations with imagery or damage-review records',
      records: imageryRecords,
      relatedRecords: facilities,
      imagery: true,
      description: 'Mapped locations show where imagery or damage-review records are tied to a confirmed site. Records without a confirmed map location remain available through their source links.'
    });
    frame.article.append(mapView);

    const section = addSection(frame.article, 'Imagery review');
    append(section, 'p', 'section-note', 'An attack record establishes an event. A physical damage observation records what imagery or reporting shows. Operating effect requires separate evidence and is not inferred from visible damage alone.');
    const list = append(section, 'div', 'imagery-summary-list');
    descriptors.forEach(item => {
      const tierText = {
        A: 'Image location confirmed.',
        B: 'Mapped site footprint confirmed.',
        C: 'Location confirmed; source material is linked in the record.',
        D: 'Source material is linked in the record; no confirmed image location is shown.'
      }[item.tier];
      const observation = Boolean(item.evidenceRecord.observation_id);
      const owner = imageryActor(item, facilities);
      const details = append(list, 'details', 'imagery-summary-row');
      details.dataset.imagerySummary = item.evidenceRecord.observation_id || item.record.overlay_id || mapTitle(item.evidenceRecord);
      const summary = append(details, 'summary', 'imagery-summary');
      summary.append(context.services.actorIdentity.create(context.documentObject, owner || 'Actor unresolved'));
      const summaryText = append(summary, 'span', 'imagery-summary-copy');
      append(summaryText, 'strong', '', titleOf(item));
      append(summaryText, 'small', '', observation ? `${plainLabel(item.evidenceRecord.damage_confidence, 'Evidence status recorded')} · ${tierText}` : tierText);
      const detailBody = append(details, 'div', 'imagery-detail-body');
      const card = addProvenanceCard(detailBody, context, {
        kicker: observation
          ? `Physical damage observation · ${plainLabel(item.evidenceRecord.damage_confidence, 'Evidence status recorded')}`
          : publicNarrative(item.record.imagery_type, 'Imagery evidence'),
        title: titleOf(item),
        text: publicNarrative(item.evidenceRecord.observation || item.record.limitations || item.evidenceRecord.event && item.evidenceRecord.event.summary, tierText),
        meta: observation
          ? `${tierText} Location certainty: ${plainLabel(item.evidenceRecord.location_confidence, 'Unresolved')}. Operating effect is shown separately.`
          : tierText,
        item: evidenceEnvelope(item.evidenceRecord)
      });
      appendActorIdentities(card, context, [owner || 'Actor unresolved']);
      if (!item.imageUrl) {
        const sourceLinks = card.querySelector('details.evidence-drawer');
        if (sourceLinks) {
          sourceLinks.open = true;
          const summary = sourceLinks.querySelector(':scope > summary');
          if (summary) summary.textContent = 'Imagery and source links';
        }
      }
      if (observation) card.dataset.damageObservationId = item.evidenceRecord.observation_id;
    });

    const audits = addSection(frame.article, 'What claims about these facilities hold up?');
    append(audits, 'p', 'section-note', 'Facility claims, imagery, damage and operating status.');
    const auditList = append(audits, 'div', 'record-list two-column-list');
    facilityClaimAudits.forEach(audit => {
      const facility = facilities.find(record => record.facility_id === audit.facility_id);
      const card = addProvenanceCard(auditList, context, {
        kicker: 'Claim review linked to a facility record',
        title: publicNarrative(audit.facility_name, audit.facility_id),
        text: facility
          ? `Related facility: ${publicNarrative(facility.name, facility.facility_id)}. Open the review to see what is confirmed, misleading, unsubstantiated or unresolved.`
          : 'The related facility identity is unresolved in the current public model.'
      });
      card.dataset.facilityAuditId = audit.facility_audit_id;
      card.dataset.facilityId = audit.facility_id;
      appendFacilityAudit(card, context, audit);
      const facilityLink = append(card, 'a', 'inline-route-link', 'Open related facility record');
      facilityLink.href = routeHref('military.facilities', { facility: audit.facility_id });
    });
    renderRelatedLinks(frame.article, context);
    return frame.article;
  }

  function HormuzOverviewPage(context) {
    const frame = pageFrame(
      context,
      'How pressure on shipping, oil, finance, and commercial risk shapes the wider war economy.'
    );
    const hormuz = modelData(context.model, 'analysis.hormuz');
    const sanctions = modelData(context.model, 'analysis.sanctions_network');
    const reality = hormuz.hormuz_reality_check;
    const localSanctionsSources = localSourceMap(sanctions);

    const drivers = addSection(frame.article, 'Why the pressure matters', 'content-section lead-story');
    const driverGrid = append(drivers, 'div', 'hormuz-pressure-grid');

    const hormuzCard = append(driverGrid, 'section', 'pressure-explainer-card pressure-explainer-hormuz');
    append(hormuzCard, 'p', 'card-kicker', 'PHYSICAL AND COMMERCIAL CHOKEPOINT');
    append(hormuzCard, 'h3', '', 'Why Hormuz Matters');
    append(hormuzCard, 'p', 'lead-copy', publicNarrative(reality.bottom_line));
    const hormuzPoints = append(hormuzCard, 'ol', 'plain-number-list');
    [
      ['Hormuz is a narrow shipping choke point.', 'A small stretch of water carries a large share of global oil and LNG flows.'],
      ['Partial disruption is enough to matter.', 'Cargo can still move while delays, rerouting and uncertainty raise cost.'],
      ['Risk changes behavior before a total closure.', 'Insurers, shipowners and traders can pull back because a voyage becomes harder to cover or price.'],
      ['Passage and normal commerce are different questions.', 'The key question is not only whether a ship can get through, but whether routine traffic can do so safely and economically.']
    ].forEach(([title, text]) => {
      const li = append(hormuzPoints, 'li');
      append(li, 'strong', '', title);
      append(li, 'span', '', text);
    });
    const metrics = append(hormuzCard, 'div', 'metric-grid compact-metric-grid');
    asArray(reality.metrics).slice(0, 3).forEach(metric => addMetric(metrics, metric.value, publicNarrative(metric.label), publicNarrative(metric.note)));
    const hormuzAction = append(hormuzCard, 'a', 'inline-route-link pressure-card-link', 'Open Shipping & Trade →');
    hormuzAction.href = routeHref('hormuz.shipping');

    const sanctionsCard = append(driverGrid, 'section', 'pressure-explainer-card pressure-explainer-sanctions');
    append(sanctionsCard, 'p', 'card-kicker', 'FINANCIAL AND COMMERCIAL PRESSURE');
    append(sanctionsCard, 'h3', '', 'Why Sanctions Matter');
    append(sanctionsCard, 'p', 'lead-copy', publicNarrative(sanctions.why_now && sanctions.why_now.lead));
    const sanctionsPoints = append(sanctionsCard, 'ol', 'plain-number-list');
    asArray(sanctions.why_now && sanctions.why_now.points).forEach(point => {
      const li = append(sanctionsPoints, 'li');
      append(li, 'strong', '', publicNarrative(point.title));
      append(li, 'span', '', publicNarrative(point.text));
    });
    const miniFlow = append(sanctionsCard, 'div', 'sanctions-mini-flow');
    ['Iran-linked transaction', 'Middleman / bank / insurer', 'Secondary-sanctions risk', 'Fewer willing counterparties'].forEach((label, index) => {
      const node = append(miniFlow, 'span', 'sanctions-mini-node', label);
      if (index < 3) node.dataset.hasArrow = 'true';
    });
    const sanctionsAction = append(sanctionsCard, 'a', 'inline-route-link pressure-card-link', 'Open Sanctions & Economy →');
    sanctionsAction.href = routeHref('hormuz.sanctions');

    const sequence = addSection(frame.article, 'From wartime claim to current talks');
    const controlTrack = asArray(hormuz.mou_position_tracks).find(track => /legal sovereignty/i.test(track.topic || ''));
    const shipping = mergeCurrentRecords(modelData(context.model, 'ledger.shipping'), modelData(context.model, 'gate3.shipping'), ['shipping_id', 'id']);
    const latestShipping = shipping.filter(item => item.date).slice(-2);
    addSequence(sequence, context, [
      { title: 'Iran claimed a controlling role', text: publicNarrative(controlTrack && controlTrack.iran_max, 'Iran publicly sought control or dominant management of the Strait.'), item: controlTrack || {}, localSources: localSourceMap(hormuz) },
      { title: 'The Strait became commercially disrupted', text: 'Some physical transit continued, but tracked commercial traffic, insurance and operator willingness fell far below normal. “Open” and “closed” did not describe the same thing.', item: latestShipping[0] || {} },
      { title: 'Iran retained practical gatekeeping leverage', text: 'The record shows threats, delays and selective passage used as leverage. That coercion did not create internationally recognized sovereignty or a permanent toll right.', item: controlTrack || {}, localSources: localSourceMap(hormuz) },
      { title: 'The negotiating lane became shared', text: 'Iran originally said it would control and manage the Strait. It is now negotiating a shared arrangement with Oman and other Gulf states. That is a step backward from its original claim. The final terms are still being negotiated.', item: controlTrack || {}, localSources: localSourceMap(hormuz) },
      { title: 'The end state remains unresolved', text: 'Final authority, revenue, mine-clearing, inspection and permanent passage rules have not been settled. The record therefore shows a walk-back and concession, not total Iranian capitulation.', item: latestShipping[1] || {} }
    ]);

    const contextMap = createRepresentativeMap(context, {
      typeLabel: 'MAP + ECONOMY · AUTHORITATIVE MAP VIEW',
      cameraModes: ['gulf', 'hormuz'],
      title: 'Hormuz and connected conflict locations',
      records: asArray(hormuz.current_board_delta),
      description: 'Mapped maritime incidents by date and reported location.'
    });
    frame.article.append(contextMap);
    const economicContext = addSection(frame.article, 'Map selection and economic date context');
    economicContext.dataset.hormuzEconomicContext = 'accepted-record-only';
    append(economicContext, 'p', 'section-note', 'Select a documented point on the map. Its event date is shown beside the separately sourced 2026 growth-forecast comparison; matching placement is chronological context, not a claim of economic causation.');
    const selectedEvent = append(economicContext, 'div', 'hormuz-economic-selected-event');
    selectedEvent.setAttribute('aria-live', 'polite');
    const dateText = append(selectedEvent, 'p', 'card-kicker', 'NO MAP EVENT SELECTED');
    const titleText = append(selectedEvent, 'strong', '', 'Choose a documented map event');
    const effectText = append(selectedEvent, 'p', '', 'Selection does not alter accepted economic values.');
    const resetEconomic = append(economicContext, 'button', 'visualization-mode-button', 'Reset event context');
    resetEconomic.type = 'button';
    const contextTable = append(economicContext, 'details', 'hormuz-economic-forecast-context');
    append(contextTable, 'summary', '', 'Accepted Hormuz economic indicators · separate date bases');
    append(contextTable, 'p', 'section-note', 'Hormuz indicators by source and reporting period.');
    const comparisonTable = append(contextTable, 'table', 'hormuz-forecast-table');
    const headings = append(comparisonTable, 'tr');
    ['Existing indicator','Accepted reading','Basis and limitations'].forEach(x => append(headings,'th','',x));
    asArray(reality.metrics).forEach(row => {
      const tr = append(comparisonTable,'tr');
      append(tr,'th','',publicNarrative(row.label));
      append(tr,'td','',String(row.value));
      append(tr,'td','',publicNarrative(row.note));
    });
    const detailEconomy = append(contextTable,'a','inline-route-link','Open forecast-revision comparison and its original source records');
    detailEconomy.href=routeHref('hormuz.economy');
    const clearEconomicContext = () => {
      dateText.textContent='NO MAP EVENT SELECTED';
      titleText.textContent='Choose a documented map event';
      effectText.textContent='Selection does not alter accepted economic values.';
      selectedEvent.dataset.selected = 'false';
    };
    contextMap.addEventListener('guide:map-selection',event => {
      const item=event.detail && event.detail.type==='record' ? event.detail.record : null;
      if (!item) {clearEconomicContext();return;}
      dateText.textContent='ACCEPTED EVENT DATE · '+String(item.date || 'Date not established');
      titleText.textContent=publicNarrative(item.title);
      effectText.textContent=publicNarrative(item.effect || '')+' Chronological context only; no quantified GDP effect attributed.';
      selectedEvent.dataset.selected='true';
    });
    resetEconomic.addEventListener('click',()=>{
      contextMap.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      clearEconomicContext();
    });

    const adaptation = addSection(frame.article, 'What prolonged disruption changed');
    const cards = append(adaptation, 'div', 'record-list two-column-list');
    asArray(reality.erosion_mechanisms).forEach(mechanism => addProvenanceCard(cards, context, {
      title: publicNarrative(mechanism.mechanism),
      text: publicNarrative(mechanism.effect),
      item: mechanism,
      localSources: localSourceMap(hormuz)
    }));

    const sanctionsLink = addSection(frame.article, 'Sanctions and the wider economy');
    append(sanctionsLink, 'p', 'lead-copy', 'The sanctions page follows the financial plumbing separately from oil prices and Hormuz traffic: what was legally targeted, which routes were affected, what still works around the restrictions, and which effects are actually observed.');
    const latestSanctions = asArray(sanctions.wartime_actions).slice(-3);
    const sanctionsPreview = append(sanctionsLink, 'div', 'record-list three-column-list');
    latestSanctions.forEach(action => addProvenanceCard(sanctionsPreview, context, {
      kicker: readableDate(action.date),
      title: publicNarrative(action.title),
      text: publicNarrative(action.observed_effect),
      meta: 'Designation and observed effect are kept separate.',
      item: action,
      localSources: localSanctionsSources
    }));
    const openSanctions = append(sanctionsLink, 'a', 'inline-route-link', 'Open Sanctions & Economy →');
    openSanctions.href = routeHref('hormuz.sanctions');

    renderRelatedLinks(frame.article, context);
    return frame.article;
  }

  function ShippingPage(context) {
    const frame = pageFrame(context, 'Hormuz vessel counts, transits, insurance and commercial access.'); const shipping = mergeCurrentRecords(modelData(context.model, 'ledger.shipping'), modelData(context.model, 'gate3.shipping'), ['shipping_id', 'id']); const hormuz = modelData(context.model, 'analysis.hormuz'); const routeRecords = asArray(modelData(context.model, 'analysis.oil_routes').routes); const materialLosses = recordArray(modelData(context.model, 'current.material_losses')); const shippingMapRecords = asArray(hormuz.current_board_delta).filter(record => /SHIPPING|HORMUZ|IRAN OIL EXPORTS/i.test(String(record.category || ''))); frame.article.append(createRepresentativeMap(context, { typeLabel: 'SHIPPING & TRADE · ACCEPTED ROUTES', cameraModes: ['theater', 'gulf', 'hormuz'], title: 'Shipping pressure and strategic bypass corridors', records: shippingMapRecords, routes: routeRecords, maxZoom: 5, description: 'The map shows Red Sea/Suez maritime context, the Saudi East–West pipeline, and China/Russia–Iran rail routes from the existing corridor records. Every line is simplified. It is not live tracking and is not precise enough for navigation or targeting.' })); renderUnplottedRegionalEvents(frame.article, context, 'maritime'); const renderer = root && root.AtlasVisualizationRenderer; const numericShipping = shipping.filter(record => record.date && typeof record.value === 'number').map(record => ({ label: record.date, value: record.value, display: `${record.value} · ${publicNarrative(record.metric)}` })); const undatedShipping = shipping.filter(record => !record.date); if (renderer && typeof renderer.createTimeSeries === 'function' && numericShipping.length) { const trend = addSection(frame.article, 'Reported traffic observations'); append(trend, 'p', 'section-note', 'These are dated traffic observations from the accepted record. Counts from different sources may cover different kinds of vessels, so they are shown as individual observations rather than a continuous trend.'); if (undatedShipping.length) append(trend, 'p', 'section-note', `${undatedShipping.length.toLocaleString()} shipping observation${undatedShipping.length === 1 ? '' : 's'} in the record ${undatedShipping.length === 1 ? 'has' : 'have'} no established date, so ${undatedShipping.length === 1 ? 'it is' : 'they are'} shown in the record list below and not plotted on this date axis.`); trend.append(renderer.createTimeSeries(context, { typeLabel: 'DATED TRAFFIC OBSERVATIONS', title: 'Reported traffic observations by date', description: 'Each point is a dated reported count. Because the reports do not always count the same kinds of vessels, the points are not joined into a single trend line.', rows: numericShipping, pointsOnly: true, axisName: 'reported count', key: 'shipping-numeric-observations', valuesLabel: 'Reported traffic observations', tableCaption: 'Reported traffic observations by date', categoryLabel: 'Date', valueLabel: 'Reported count', numericNote: 'These are reported observations, not continuous tracking. Different reports may count different kinds of vessels.' })); } const reading = addSection(frame.article, 'How to read the traffic observations'); append(reading, 'p', 'lead-copy', 'AIS-visible counts are useful observations, not a complete count. AIS-off vessels are outside those visible counts, providers count different vessel categories, and a single successful transit does not show that normal commercial traffic has returned.'); const observations = addSection(frame.article, 'Observed shipping record'); const list = append(observations, 'div', 'record-list'); shipping.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).forEach(record => addProvenanceCard(list, context, { kicker: readableDate(record.date), title: record.metric && record.value !== undefined ? `${publicNarrative(record.metric)}: ${String(record.value)}` : publicNarrative(record.vessel_name || record.status || 'Shipping update'), text: publicNarrative(record.notes || record.observed_state || record.status), meta: record.baseline ? `Comparison basis: ${publicNarrative(record.baseline)}` : '', item: record })); const routes = addSection(frame.article, 'Alternative routes and trade changes'); append(routes, 'p', '', publicNarrative(modelData(context.model, 'analysis.oil_routes').geometry_policy, 'Route geometry is schematic and describes transport corridors, not live vessel tracks.')); const routeList = append(routes, 'div', 'record-list two-column-list'); routeRecords.forEach(route => { const card = addProvenanceCard(routeList, context, { kicker: `${plainLabel(route.mode, 'Transport mode')} · ${routeAuthority(route) === 'SCHEMATIC_REFERENCE_ROUTE' ? 'Schematic reference route' : plainLabel(routeAuthority(route), 'Documented route')}`, title: publicNarrative(route.name), text: publicNarrative(route.note), technicalId: route.id, technicalIdLabel: 'Stable corridor ID', item: route }); card.dataset.routeId = route.id; card.dataset.routeMode = String(route.mode || '').toLowerCase(); }); const merchantLosses = materialLosses.filter(record => record.side === 'CIVILIAN/COMMERCIAL' || String(record.side || '').includes('COMMERCIAL')); const merchant = addSection(frame.article, 'Merchant-vessel losses'); append(merchant, 'p', 'section-note', `${merchantLosses.length.toLocaleString()} commercial-vessel records remain separate from military equipment totals.`); const merchantDetails = append(merchant, 'details', 'merchant-loss-details'); append(merchantDetails, 'summary', '', `Browse ${merchantLosses.length.toLocaleString()} merchant-vessel records`); const merchantList = append(merchantDetails, 'div', 'record-list two-column-list'); merchantLosses.forEach(record => addLossCard(merchantList, context, record)); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function EconomyPage(context) {
    const frame = pageFrame(context, 'Oil flows, sanctions, insurance, infrastructure and growth forecasts.'); const economics = modelData(context.model, 'ledger.economics'); const currentEconomics = mergeCurrentRecords(economics, modelData(context.model, 'gate3.economics'), ['economic_id', 'id']); const china = modelData(context.model, 'analysis.china_oil_shift'); const oilRouteData = modelData(context.model, 'analysis.oil_routes'); const oilRoutes = asArray(oilRouteData.routes); frame.article.append(createRepresentativeMap(context, { typeLabel: 'TRANSPORT CONTEXT · ACCEPTED ROUTES', cameraModes: ['theater', 'gulf'], title: 'Economic exposure and transport alternatives', routes: oilRoutes, maxZoom: 5, description: 'Maritime, pipeline and rail corridor records connect chokepoint exposure with transport alternatives. Geometry is schematic and does not state capacity, current movement, exact alignment, or causation.' })); const forecast = addSection(frame.article, '2026 growth forecasts'); addBarChart(forecast, asArray(economics.forecast_context.rows).map(row => ({ label: row.country, value: row.delta, display: `${row.delta > 0 ? '+' : ''}${row.delta.toFixed(1)} points` })), { label: 'Change in 2026 real GDP growth forecasts, percentage points', note: publicNarrative(economics.forecast_context.note) }); const comparison = addSection(frame.article, 'GCC and Iran: forecast changes'); append(comparison, 'p', 'section-note', `${publicNarrative(economics.forecast_context.metric)} These are forecasts, not realized GDP or a measure of military success. Pre-war and current forecasts are compared within the same series.`); const comparisonGrid = append(comparison, 'div', 'comparison-grid economic-comparison'); const forecastRows = asArray(economics.forecast_context.rows); const gccNames = new Set(['Saudi Arabia', 'Oman', 'United Arab Emirates', 'Bahrain', 'Kuwait', 'Qatar']); [['GCC states', forecastRows.filter(row => gccNames.has(row.country))], ['Iran', forecastRows.filter(row => row.country === 'Iran')]].forEach(([label, rows]) => { const column = append(comparisonGrid, 'section', 'comparison-column'); append(column, 'h3', '', label); rows.forEach(row => { const card = addProvenanceCard(column, context, { kicker: 'Forecast · percentage points', title: row.country, text: `Pre-war forecast: ${row.prewar.toFixed(1)}%. Current forecast: ${row.current.toFixed(1)}%. Change: ${row.delta > 0 ? '+' : ''}${row.delta.toFixed(1)} percentage points.`, meta: 'Forecast comparison; not actual GDP output.', item: row }); card.dataset.economicComparisonCountry = row.country; appendActorIdentities(card, context, [row.country]); }); }); const current = addSection(frame.article, 'Recorded economic effects'); const list = append(current, 'div', 'record-list two-column-list'); currentEconomics.slice().reverse().forEach(record => addProvenanceCard(list, context, { kicker: readableDate(record.date), title: publicNarrative(record.topic || record.metric || record.economic_id), text: publicNarrative(record.finding || record.observed_state || record.status), meta: publicNarrative(record.causation_note || record.adjudication || record.status), item: record })); const trade = addSection(frame.article, 'China and trade adaptation'); append(trade, 'p', 'lead-copy', publicNarrative(china.assessment)); const tradeRoutes = append(trade, 'div', 'record-list'); asArray(china.routes).forEach(route => addProvenanceCard(tradeRoutes, context, { kicker: `${plainLabel(route.status)} · ${plainLabel(route.line_class)}`, title: publicNarrative(route.name), text: publicNarrative(route.flow_evidence), meta: publicNarrative(route.note), item: route })); const arcticLinks = asArray(china.linked_existing_routes); if (arcticLinks.length) { const arctic = append(trade, 'details', 'secondary-context arctic-context'); append(arctic, 'summary', '', 'Secondary context: Arctic / Northern Sea Route'); append(arctic, 'p', '', 'Russia’s Arctic oil route to China is relevant as alternative supply context. It is not evidence of Iranian wartime shipments or a measured replacement for lost Iranian volume.'); arcticLinks.forEach(route => { const card = addProvenanceCard(arctic, context, { kicker: 'Contextual link · not mapped', title: route.route_id, text: publicNarrative(route.note), item: route }); card.dataset.arcticRouteId = route.route_id; }); } const corridorIndex = addSection(frame.article, 'Strategic transport corridors'); append(corridorIndex, 'p', '', publicNarrative(oilRouteData.geometry_policy)); const corridorList = append(corridorIndex, 'div', 'record-list two-column-list'); oilRoutes.forEach(route => { const card = addProvenanceCard(corridorList, context, { kicker: `${plainLabel(route.mode)} · Schematic`, title: publicNarrative(route.name), text: publicNarrative(route.note), technicalId: route.id, technicalIdLabel: 'Stable corridor ID', item: route }); card.dataset.economyRouteId = route.id; }); const note = append(frame.article, 'aside', 'scope-note'); append(note, 'strong', '', 'What these numbers do not combine'); append(note, 'p', '', publicNarrative(economics.separation_rule)); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function SanctionsPage(context) {
    const frame = pageFrame(
      context,
      'Which sanctions restrict banks, payments and trade, and what can still move through other routes.'
    );
    frame.article.dataset.sanctionsPage = 'true';

    const network = modelData(context.model, 'analysis.sanctions_network');
    const localSources = localSourceMap(network);
    const liveSanctions = context.model.chronology
      .filter(item => {
        const type = eventType(item);
        const record = item && item.event && typeof item.event === 'object' ? item.event : item || {};
        return /(SANCTION|FINANCIAL_NETWORK|FINANCIAL_ACTION)/i.test(type) || /sanction/i.test(String(record.summary || ''));
      })
      .slice(-8)
      .reverse();
    const currentEconomics = mergeCurrentRecords(
      modelData(context.model, 'ledger.economics'),
      modelData(context.model, 'gate3.economics'),
      ['economic_id', 'id']
    ).filter(item => /sanction|financial|bank|currency|foreign exchange|aviation/i.test(JSON.stringify(item))).slice(-6).reverse();

    const currentTalkIds = new Set([
      'G3-IRAN-HORMUZ-REOPENING-OFFER-20260922',
      'G3-US-IRAN-PHASED-HORMUZ-BLOCKADE-20260924',
      'G3-IRAN-POST-REJECTION-HORMUZ-POSITION-20260927',
      'G3-US-IRAN-OFFER-REPORT-DENIAL-20260929'
    ]);
    const currentTalks = context.model.chronology.filter(item => currentTalkIds.has(item.event_id));

    const summary = addSection(frame.article, 'What changed', 'content-section sanctions-summary-section');
    append(summary, 'p', 'lead-copy', 'The wartime campaign increasingly targets the routes around sanctioned Iranian actors: financial facilitators, exchange houses, foreign banks, aviation and procurement networks, shipping and insurance structures, digital-asset infrastructure, and industrial suppliers.');
    const summaryGrid = append(summary, 'div', 'sanctions-summary-grid');
    [
      ['WHAT CHANGED', 'The target set widened from Iran itself to more of the middlemen, foreign institutions and commercial routes that keep transactions moving.'],
      ['WHY IT MATTERS', 'The practical pressure comes when banks and businesses decide Iran-linked business is not worth the compliance, correspondent-banking or market-access risk.'],
      ['WHAT STILL FLOWS', 'Local-currency trade, barter, digital assets, front companies and third-country settlement remain possible in parts of the network.'],
      ['EVIDENCE RULE', 'Being sanctioned restricts an institution. Actual financial losses require separate evidence.']
    ].forEach(([title, text], index) => {
      const card = append(summaryGrid, 'article', `sanctions-summary-card sanctions-summary-${index + 1}`);
      append(card, 'p', 'card-kicker', title);
      append(card, 'p', '', text);
    });

    const why = addSection(frame.article, 'Why sanctions matter now', 'content-section lead-story');
    append(why, 'p', 'lead-copy', publicNarrative(network.why_now && network.why_now.lead));
    const whyGrid = append(why, 'div', 'sanctions-why-grid');
    const pointList = append(whyGrid, 'ol', 'plain-number-list sanctions-why-list');
    asArray(network.why_now && network.why_now.points).forEach(point => {
      const li = append(pointList, 'li');
      append(li, 'strong', '', publicNarrative(point.title));
      append(li, 'span', '', publicNarrative(point.text));
    });
    const beforeNow = append(whyGrid, 'aside', 'sanctions-before-now');
    append(beforeNow, 'h3', '', 'How the sanctions campaign changed');
    [['BEFORE', network.why_now && network.why_now.before_now && network.why_now.before_now.before], ['NOW', network.why_now && network.why_now.before_now && network.why_now.before_now.now]].forEach(([kicker, item]) => {
      const block = append(beforeNow, 'div', `sanctions-era sanctions-era-${String(kicker).toLowerCase()}`);
      append(block, 'p', 'card-kicker', kicker);
      append(block, 'strong', '', publicNarrative(item && item.label));
      append(block, 'p', '', publicNarrative(item && item.text));
    });

    if (sourceIdsFrom(network.why_now || {}).length) {
      why.append(EvidenceDrawer.create(context, sourceEnvelope(network.why_now), { localSources }));
    }

    const definitions = append(why, 'div', 'sanctions-definition-grid');
    asArray(network.definitions).forEach(item => {
      const card = append(definitions, 'article', 'sanctions-definition-card');
      append(card, 'strong', '', publicNarrative(item.term));
      append(card, 'p', '', publicNarrative(item.plain));
      if (sourceIdsFrom(item).length) card.append(EvidenceDrawer.create(context, sourceEnvelope(item), { localSources }));
    });

    frame.article.append(createRepresentativeMap(context, {
      typeLabel: 'SANCTIONS & IMPACT · NAMED-NODE GEOGRAPHY',
      cameraModes: ['theater', 'gulf'],
      title: 'Where named financial and commercial nodes sit',
      records: asArray(network.map_nodes),
      localSources,
      maxZoom: 4,
      description: 'Points identify the jurisdiction or city associated with a named banking, trade or sanctions node. They are analytical location markers, not office-level coordinates and not targeting-quality data.'
    }));

    if (liveSanctions.length) {
      const latest = addSection(frame.article, 'Latest accepted sanctions updates');
      append(latest, 'p', 'section-note', 'This section is fed by the normal accepted chronology, so later ROOK/Evidence Integration sanctions updates can appear without changing the financial-plumbing model.');
      const latestList = append(latest, 'div', 'record-list two-column-list');
      liveSanctions.forEach(item => renderEventCard(latestList, item, context, { detail: true, topic: 'Sanctions' }));
    }

    const reach = addSection(frame.article, 'Primary vs secondary sanctions');
    const reachGrid = append(reach, 'div', 'sanctions-reach-grid');
    asArray(network.sanctions_types).forEach(item => {
      const card = append(reachGrid, 'article', 'record-card sanctions-reach-card');
      append(card, 'h3', '', publicNarrative(item.type));
      append(card, 'p', '', publicNarrative(item.plain));
      if (sourceIdsFrom(item).length) card.append(EvidenceDrawer.create(context, sourceEnvelope(item), { localSources }));
    });
    const behavior = append(reach, 'aside', 'scope-note sanctions-behavior-note');
    append(behavior, 'strong', '', 'Why foreign banks may stop doing business');
    append(behavior, 'p', '', publicNarrative(network.governing_rules && network.governing_rules.legal_reach_is_not_behavioral_reach));

    // Visual IA: an evidence-led sanctions breakdown, not category-box art.
    // Associated actions are illustrative matches on approved target categories,
    // never transaction-level joins, inferred closures or new factual adjudications.
    const routeBreakdown = addSection(frame.article, 'Which routes were pressured — and what is established');
    routeBreakdown.classList.add('sanctions-route-breakdown');
    append(routeBreakdown,'p','section-note','Expand a route for its function, enforcement history, operating status, workarounds and source documents.');
    const routeMatrix = append(routeBreakdown,'div','sanctions-route-matrix');
    const pathwayRules = {
      'foreign-bank': /foreign bank|foreign financial|correspondent|banking access/i,
      'exchange-house': /exchange house|currency facilit|shadow-currency/i,
      'shipping-insurance': /maritime|insurance|transport/i,
      'trader-front': /front compan|shell.company|procurement|financial.network facilitator/i,
      'crypto': /digital.asset|crypto/i,
      'local-currency': /local.currency|barter|non.dollar settlement/i
    };
    const routeModels = [...asArray(network.plumbing?.intermediaries),...asArray(network.plumbing?.alternatives)];
    routeModels.forEach((item,index)=>{
      const profile=append(routeMatrix,'details','sanctions-route-profile');
      profile.dataset.sanctionsRouteId=item.id;
      if(index===0) profile.open=true;
      const head=append(profile,'summary','sanctions-route-profile-summary');
      append(head,'strong','',publicNarrative(item.label));
      const status=append(head,'span','sanctions-route-state',plainLabel(item.state||'unknown'));
      status.dataset.sanctionsState=item.state||'unknown';
      const content=append(profile,'div','sanctions-route-profile-content');
      const summary=append(content,'div','sanctions-route-overview');
      const role=append(summary,'section','sanctions-route-field');
      append(role,'h3','','What this route does');
      append(role,'p','',publicNarrative(item.explanation));
      const consequence=append(summary,'section','sanctions-route-field');
      append(consequence,'h3','','What is established');
      append(consequence,'p','','The accepted route model classifies this pathway as '+plainLabel(item.state||'unknown')+'. This describes legal/commercial exposure or remaining usability; it is not a measured transaction-loss count.');
      const residual=append(summary,'section','sanctions-route-field');
      append(residual,'h3','','Remaining access / limits');
      append(residual,'p','',item.id==='local-currency'
        ? 'Non-dollar settlement remains a possible workaround, but its use does not remove compliance, shipping or counterparty risks.'
        : item.id==='crypto'
        ? 'Digital settlement remains technically possible; targeted exchanges and facilitators face increased screening and sanctions risk.'
        : 'A designation or warning does not demonstrate that every other institution, shipper or settlement route has stopped. Remaining throughput is not quantified in this record.');
      const actions=asArray(network.wartime_actions).filter(action=>pathwayRules[item.id]?.test(String(action.targeted_node||'')));
      const chronology=append(content,'div','sanctions-route-chronology');
      append(chronology,'h3','','Dated enforcement and observed consequences');
      if(!actions.length)append(chronology,'p','scope-note','No named legal action is established as a direct match for this generic pathway. Status is a model-level assessment, not a named-case finding.');
      for(const action of actions){
        const caseCard=append(chronology,'article','sanctions-route-case');
        append(caseCard,'time','sanctions-route-case-date',String(action.date||'Date not recorded'));
        append(caseCard,'h4','',publicNarrative(action.title));
        append(caseCard,'p','', 'Targeted: '+publicNarrative(action.targeted_node));
        append(caseCard,'p','', 'Recorded outcome / limitation: '+publicNarrative(action.observed_effect));
        if(sourceIdsFrom(action).length)caseCard.append(EvidenceDrawer.create(context,sourceEnvelope(action),{localSources}));
      }
      append(content,'p','scope-note','These are explicitly category-related accepted examples, not assertions of a common payment chain. A sanctioned actor, commercial pullback and quantified economic impact are different findings.');
    });

    const plumbingSection = addSection(frame.article, 'How the money moved');
    append(plumbingSection, 'p', 'section-note', 'This is a functional model of the payment and trade network. It shows why hitting an intermediary can affect several downstream routes without pretending that every route is physically blocked.');
    const plumbing = append(plumbingSection, 'div', 'sanctions-plumbing');
    plumbing.setAttribute('role', 'group');
    plumbing.setAttribute('aria-label', 'Explore Iran-linked revenue, finance, intermediary and alternative settlement routes. Select a node to inspect its accepted status and stated role.');
    plumbing.dataset.sanctionsInteractive = 'true';
    const selectedRoute = append(plumbingSection, 'aside', 'sanctions-selected-route');
    selectedRoute.setAttribute('aria-live', 'polite');
    append(selectedRoute, 'strong', 'sanctions-selected-title', 'Explore a financial route');
    append(selectedRoute, 'p', 'sanctions-selected-description', 'Select an intermediary or alternative below. Legal exposure and observed commercial effects remain distinct; an unselected route is not assumed blocked.');
    const relatedNamedExample = append(selectedRoute, 'div', 'sanctions-selected-evidence');
    const setSelected = (node, item) => {
      for (const other of plumbing.querySelectorAll('[data-sanctions-node-id]')) {
        other.dataset.selected = other === node ? 'true' : 'false';
        other.setAttribute('aria-pressed', other === node ? 'true' : 'false');
      }
      selectedRoute.querySelector('.sanctions-selected-title').textContent = publicNarrative(item.label);
      selectedRoute.querySelector('.sanctions-selected-description').textContent =
        'Recorded state: ' + publicNarrative(item.state || 'not classified') + '. ' +
        publicNarrative(item.explanation || item.sublabel || '') +
        ' This state is not proof of a specific transaction being stopped.';
      // Generic plumbing categories are NOT the identities of named geographic entities.
      // Only show a mapped case as an illustrative named example when the approved
      // record explicitly identifies that kind of institution; never imply an edge.
      relatedNamedExample.replaceChildren();
      const relatedId = item.id === 'foreign-bank' ? 'node-russia' : null;
      const namedExample = relatedId && asArray(network.map_nodes).find(record => record.id === relatedId);
      if (namedExample) {
        append(relatedNamedExample, 'strong', '', 'Named geographic example (not this generic route)');
        append(relatedNamedExample, 'p', '', publicNarrative(namedExample.name) + ': ' + publicNarrative(namedExample.note));
        append(relatedNamedExample, 'p', 'scope-note', 'This accepted geographic example illustrates a related institution type; it does not establish that the generic selected pathway ran through the same entity.');
        if (sourceIdsFrom(namedExample).length) relatedNamedExample.append(EvidenceDrawer.create(context, sourceEnvelope(namedExample), { localSources }));
      } else {
        append(relatedNamedExample, 'p', 'scope-note', 'No one-to-one named geographic entity or transaction-level source is established for this generic pathway. See named-node geography and wartime actions for independently documented cases.');
      }
    };
    const enableSelection = (node, item) => {
      node.dataset.sanctionsNodeId = item.id;
      node.dataset.selected = 'false';
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.setAttribute('aria-pressed', 'false');
      node.setAttribute('aria-label', 'Inspect ' + publicNarrative(item.label) + ' financial route');
      node.addEventListener('click', () => setSelected(node, item));
      node.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setSelected(node, item);
        }
      });
    };

    const sourceRow = append(plumbing, 'div', 'sanctions-plumbing-row sanctions-plumbing-sources');
    asArray(network.plumbing && network.plumbing.sources).forEach(item => {
      const node = append(sourceRow, 'div', 'sanctions-node sanctions-node-source');
      append(node, 'strong', '', publicNarrative(item.label));
    });
    const coreRow = append(plumbing, 'div', 'sanctions-plumbing-row sanctions-plumbing-core');
    const core = append(coreRow, 'div', 'sanctions-node sanctions-node-core');
    append(core, 'strong', '', publicNarrative(network.plumbing && network.plumbing.core && network.plumbing.core.label));
    append(core, 'small', '', publicNarrative(network.plumbing && network.plumbing.core && network.plumbing.core.sublabel));

    const middleRow = append(plumbing, 'div', 'sanctions-plumbing-row sanctions-plumbing-middle');
    asArray(network.plumbing && network.plumbing.intermediaries).forEach(item => {
      const node = append(middleRow, 'article', 'sanctions-node sanctions-node-intermediary');
      node.dataset.sanctionsState = item.state || 'unknown';
      append(node, 'strong', '', publicNarrative(item.label));
      append(node, 'p', '', publicNarrative(item.explanation));
      enableSelection(node, item);
    });
    const altRow = append(plumbing, 'div', 'sanctions-plumbing-row sanctions-plumbing-alternatives');
    asArray(network.plumbing && network.plumbing.alternatives).forEach(item => {
      const node = append(altRow, 'article', 'sanctions-node sanctions-node-alternative');
      node.dataset.sanctionsState = item.state || 'unknown';
      append(node, 'strong', '', publicNarrative(item.label));
      if (item.sublabel) append(node, 'small', '', publicNarrative(item.sublabel));
      append(node, 'p', '', publicNarrative(item.explanation));
      enableSelection(node, item);
    });

    const legend = append(plumbingSection, 'div', 'sanctions-state-legend');
    Object.entries(network.plumbing && network.plumbing.legend || {}).forEach(([state, explanation]) => {
      const item = append(legend, 'span', 'sanctions-state-key');
      item.dataset.sanctionsState = state;
      append(item, 'strong', '', plainLabel(state));
      append(item, 'span', '', publicNarrative(explanation));
    });

    const cascadeSection = addSection(frame.article, 'Why one node can matter');
    append(cascadeSection, 'p', 'lead-copy', 'A relatively obscure facilitator can matter more than its name suggests when several banks, suppliers or shipping relationships depend on it.');
    const cascade = append(cascadeSection, 'ol', 'sanctions-cascade');
    asArray(network.cascade).forEach(item => {
      const step = append(cascade, 'li', 'sanctions-cascade-step');
      append(step, 'span', 'step-number', String(item.step).padStart(2, '0'));
      append(step, 'strong', '', publicNarrative(item.title));
      append(step, 'p', '', publicNarrative(item.text));
    });

    const timeline = addSection(frame.article, 'Wartime sanctions and entities named');
    append(timeline, 'p', 'section-note', 'Each entry separates the legal action from what is actually observed afterward. Open the evidence drawer for the primary action or supporting reporting.');
    addSequence(timeline, context, asArray(network.wartime_actions).map(action => ({
      date: action.date,
      title: publicNarrative(action.title),
      text: `${publicNarrative(action.targeted_node)} — ${publicNarrative(action.function)}`,
      item: action,
      localSources
    })), { className: 'story-sequence sanctions-action-sequence' });

    const talks = addSection(frame.article, 'Current talks', 'content-section sanctions-current-talks');
    append(talks, 'p', 'section-note', 'Sanctions, blockade relief and commercial access are central to negotiations.');
    const talkList = append(talks, 'div', 'record-list two-column-list');
    currentTalks.forEach(item => renderEventCard(talkList, item, context, { detail: true, topic: 'Sanctions / negotiations' }));
    const talkActions = append(talks, 'div', 'record-actions');
    const hormuzTalks = append(talkActions, 'a', 'inline-route-link', 'Open Current Hormuz Talks →');
    hormuzTalks.href = routeHref('hormuz.talks');
    const widerTalks = append(talkActions, 'a', 'inline-route-link', 'Open Talks & Deals →');
    widerTalks.href = routeHref('talks.overview');

    const effects = addSection(frame.article, 'What has actually changed');
    if (currentEconomics.length) {
      const currentRecord = append(effects, 'details', 'secondary-context sanctions-current-economic-record');
      append(currentRecord, 'summary', '', 'Current economic observations tied to sanctions or financial pressure');
      const currentList = append(currentRecord, 'div', 'record-list two-column-list');
      currentEconomics.forEach(item => addProvenanceCard(currentList, context, {
        kicker: readableDate(item.date || item.event_date),
        title: publicNarrative(item.topic || item.metric || item.status, 'Recorded economic observation'),
        text: publicNarrative(item.finding || item.observed_state || item.assessment || item.note),
        meta: publicNarrative(item.causation_note || item.adjudication, ''),
        item
      }));
    }
    const effectGrid = append(effects, 'div', 'comparison-grid sanctions-effect-grid');
    const observed = append(effectGrid, 'section', 'comparison-column');
    append(observed, 'h3', '', 'Observed effects');
    asArray(network.observed_effects).forEach(item => addProvenanceCard(observed, context, {
      kicker: publicNarrative(item.status),
      title: publicNarrative(item.title),
      text: publicNarrative(item.text),
      item,
      localSources
    }));
    const potential = append(effectGrid, 'section', 'comparison-column');
    append(potential, 'h3', '', 'What the actions are designed to pressure');
    asArray(network.wartime_actions).slice(-5).forEach(action => addProvenanceCard(potential, context, {
      kicker: 'Potential consequence — not automatically observed',
      title: publicNarrative(action.targeted_node),
      text: publicNarrative(action.potential_effect),
      item: action,
      localSources
    }));

    const routes = addSection(frame.article, 'What still flows around the sanctions');
    append(routes, 'p', 'section-note', 'A workaround means a route remains possible. It does not mean the route is frictionless, cheap, legal in every circumstance, or immune from later enforcement.');
    const routeGrid = append(routes, 'div', 'record-list two-column-list');
    asArray(network.remaining_routes).forEach(item => {
      const card = append(routeGrid, 'article', 'record-card sanctions-workaround-card');
      append(card, 'p', 'card-kicker', publicNarrative(item.status));
      append(card, 'h3', '', publicNarrative(item.title));
      append(card, 'p', '', publicNarrative(item.text));
    });

    const watch = addSection(frame.article, 'What to watch');
    const watchGrid = append(watch, 'div', 'sanctions-watch-grid');
    asArray(network.watch).forEach(item => {
      const card = append(watchGrid, 'article', 'sanctions-watch-card');
      append(card, 'strong', '', publicNarrative(item.label));
      append(card, 'p', '', publicNarrative(item.text));
    });

    const boundary = append(frame.article, 'aside', 'scope-note sanctions-evidence-boundary');
    append(boundary, 'strong', '', 'Designation ≠ damage.');
    append(boundary, 'p', '', publicNarrative(network.governing_rules && network.governing_rules.designation_is_not_damage));

    renderRelatedLinks(frame.article, context);
    return frame.article;
  }

  function HormuzNegotiationsPage(context) {
    const frame = pageFrame(context, 'Current talks concern passage, mine-clearing, inspections, fees and future administration. The terms are being negotiated.'); const hormuz = modelData(context.model, 'analysis.hormuz'); const tracks = asArray(hormuz.mou_position_tracks).filter(track => /Hormuz/i.test(track.topic || '')); const answer = addSection(frame.article, 'Is there an agreement?', 'content-section negotiation-answer'); append(answer, 'p', 'status-banner negotiation-answer-status', 'The terms are being negotiated.'); const lanes = addSection(frame.article, 'Party positions by issue', 'content-section negotiation-position-lanes'); const laneControls = append(lanes, 'form', 'negotiation-issue-controls'); laneControls.addEventListener('submit', event => event.preventDefault()); const issueLabel = append(laneControls, 'label', '', 'Issue'); const issueSelect = append(issueLabel, 'select'); tracks.forEach((track, index) => { const option = append(issueSelect, 'option', '', publicNarrative(track.topic)); option.value = String(index); }); const laneHost = append(lanes, 'div', 'negotiation-lane-grid'); const renderLane = index => { const track = tracks[index]; laneHost.replaceChildren(); if (!track) return; [['Iran position', track.iran_max], ['U.S. position', track.us_max], ['Accepted track state', track.current_status]].forEach(([label, value]) => { const card = append(laneHost, 'article', 'negotiation-lane'); append(card, 'p', 'card-kicker', label); append(card, 'p', '', publicNarrative(value, 'No separate position recorded.')); }); const baseline = append(laneHost, 'article', 'negotiation-lane negotiation-lane-baseline'); append(baseline, 'p', 'card-kicker', 'Recorded framework / analysis'); append(baseline, 'p', '', publicNarrative(track.mou, 'No framework text recorded for this issue.')); append(baseline, 'small', '', publicNarrative(track.analysis, '')); if (sourceIdsFrom(track).length) baseline.append(EvidenceDrawer.create(context, track, { localSources: localSourceMap(hormuz) })); }; issueSelect.addEventListener('change', () => renderLane(Number(issueSelect.value))); renderLane(0); const statement = addSection(frame.article, 'What is being negotiated now', 'content-section lead-story'); append(statement, 'p', 'lead-copy', 'Iran originally said it would control and manage the Strait. It is now negotiating a shared arrangement with Oman and other Gulf states. That is a step backward from its original claim. The final terms are still being negotiated.'); const issues = addSection(frame.article, 'Issue by issue'); const list = append(issues, 'div', 'record-list'); tracks.forEach(track => addProvenanceCard(list, context, { kicker: plainLabel(track.current_status), title: publicNarrative(track.topic), text: publicNarrative(track.analysis), meta: `Evidence strength: ${plainLabel(track.confidence)}`, item: track, localSources: localSourceMap(hormuz) })); const currentEvents = context.model.chronology.filter(item => /(HORMUZ|QATAR_TEHRAN_MEDIATION|MARITIME|MINE_CLEAR)/.test(eventType(item))).slice(-8).reverse(); const updates = addSection(frame.article, 'Latest negotiation and implementation record'); const eventList = append(updates, 'div', 'record-list'); currentEvents.forEach(item => renderEventCard(eventList, item, context, { detail: true, topic: eventTopic(item) })); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function DiplomacyPage(context) {
    const frame = pageFrame(context, 'The record moves from proposals to ceasefires, interim agreements, implementation, breakdown and renewed mediation.');
    const agreements = mergeCurrentRecords(modelData(context.model, 'ledger.agreements'), modelData(context.model, 'gate3.agreements'), ['agreement_id', 'id']);
    const hormuzAnalysis = modelData(context.model, 'analysis.hormuz');
    const hormuzLocalSources = localSourceMap(hormuzAnalysis);
    const current = addSection(frame.article, 'Current diplomatic state', 'content-section lead-story'); current.dataset.diplomaticState = 'current';
    append(current, 'p', 'lead-copy', 'The June MOU has expired. Current negotiations cover Hormuz access, nuclear restrictions, sanctions and regional de-escalation.');
    const currentLinks = append(current, 'div', 'record-actions diplomatic-current-links');
    [['talks.mou', 'June MOU'], ['hormuz.talks', 'Current Hormuz Talks'], ['talks.nuclear', 'Nuclear Talks']].forEach(([key, label]) => { const link = append(currentLinks, 'a', 'inline-route-link', label); link.href = routeHref(key); });

    const renderAgreement = (host, agreement) => {
      const formalized = agreement.signed_or_formalized_date;
      const card = addProvenanceCard(host, context, { kicker: `${formalized ? `Signed / formalized ${readableDate(formalized)}` : `Origin ${readableDate(agreement.origin_date)}`} · ${plainLabel(agreement.status)}`, title: publicNarrative(agreement.name, agreement.agreement_id), text: publicNarrative(agreement.current_assessment || agreement.what_it_proves), technicalId: agreement.agreement_id, technicalIdLabel: 'Stable agreement ID', item: agreement, relatedRecords: agreement.relevant_drawdown_or_event_refs });
      card.dataset.agreementId = agreement.agreement_id; card.dataset.agreementFormalized = formalized ? 'true' : 'false';
      if (asArray(agreement.parties).length) appendActorIdentities(card, context, agreement.parties);
      addFactList(card, [['Type', plainLabel(agreement.agreement_type)], ['Status', plainLabel(agreement.status)], ['Host or mediator', publicNarrative(agreement.host_or_mediator, '')], ['What happened', publicNarrative(agreement.what_it_proves, '')], ['What remains uncertain', publicNarrative(agreement.what_it_does_not_prove, '')]]);
      if (agreement.agreement_id === 'AGR-US-IRN-14POINT-MOU-2026') { const links = append(card, 'div', 'agreement-route-links'); const mou = append(links, 'a', 'inline-route-link', 'Open the June MOU record'); mou.href = routeHref('talks.mou'); const nuclear = append(links, 'a', 'inline-route-link', 'Open the nuclear-talks record'); nuclear.href = routeHref('talks.nuclear'); }
    };
    const isWartime = agreement => String(agreement.signed_or_formalized_date || agreement.origin_date || '') >= '2026-02-28';
    const wartimeAgreements = agreements.filter(isWartime); const earlierAgreements = agreements.filter(agreement => !isWartime(agreement));
    const matrix = addSection(frame.article, 'Diplomatic track status', 'content-section diplomacy-status-matrix');
    append(matrix, 'p', 'section-note', 'Current status and latest accepted milestone for each diplomatic track.');
    const table = append(matrix, 'table', 'diplomacy-track-table');
    const thead = append(table, 'thead'); const hr = append(thead, 'tr');
    ['Track', 'Parties', 'Mediator / host', 'Accepted status', 'Latest accepted milestone'].forEach(label => { const th = append(hr, 'th', '', label); th.scope = 'col'; });
    const tbody = append(table, 'tbody');
    const acceptedChronology = recordArray(modelData(context.model, 'current.chronology'));
    wartimeAgreements.forEach(agreement => {
      const tr = append(tbody, 'tr'); tr.dataset.diplomaticStatus = String(agreement.status || '').toLowerCase();
      const track = append(tr, 'th', '', publicNarrative(agreement.name, agreement.agreement_id)); track.scope = 'row';
      append(tr, 'td', '', asArray(agreement.parties).map(name => context.services.actorIdentity.resolve(name).label).join(' · ') || 'Parties not recorded');
      append(tr, 'td', '', publicNarrative(agreement.host_or_mediator, 'Not separately recorded'));
      append(tr, 'td', '', plainLabel(agreement.status, 'Status recorded'));
      append(tr, 'td', '', readableDate(agreement.signed_or_formalized_date || agreement.origin_date));
      const detailRow = append(tbody, 'tr', 'diplomacy-track-detail-row');
      detailRow.dataset.diplomacyTrackId = String(agreement.agreement_id || '');
      const detailCell = append(detailRow, 'td'); detailCell.colSpan = 5;
      const disclosure = append(detailCell, 'details', 'diplomacy-track-disclosure');
      append(disclosure, 'summary', '', 'Show track timeline');
      const relatedIds = new Set(asArray(agreement.relevant_drawdown_or_event_refs).map(String));
      const milestones = acceptedChronology.filter(item => relatedIds.has(String(item.event_id || item.id || '')));
      const steps = [];
      const isJuneMou = agreement.agreement_id === 'AGR-US-IRN-14POINT-MOU-2026';
      if (isJuneMou) {
        const mainSequence = asArray(hormuzAnalysis.sequence).filter(item => item.track === 'MAIN');
        const june17 = mainSequence.find(item => item.date === '2026-06-17');
        const june25 = mainSequence.find(item => item.date === '2026-06-25');
        const july07 = mainSequence.find(item => item.date === '2026-07-07');
        const paragraphFive = asArray(hormuzAnalysis.mou_position_tracks).find(item => String(item.clause) === '5B')
          || asArray(hormuzAnalysis.mou_position_tracks).find(item => String(item.clause).startsWith('5'));
        const breach = hormuzAnalysis.mou_breach_assessment || {};
        if (june17) steps.push({
          date: june17.date,
          title: publicNarrative(june17.title, agreement.name),
          text: publicNarrative(june17.result || june17.washington_response || agreement.what_it_proves, ''),
          item: june17,
          localSources: hormuzLocalSources
        });
        else if (agreement.origin_date || agreement.signed_or_formalized_date) steps.push({
          date: agreement.signed_or_formalized_date || agreement.origin_date,
          title: publicNarrative(agreement.name, agreement.agreement_id),
          text: publicNarrative(agreement.what_it_proves || agreement.current_assessment, plainLabel(agreement.status)),
          item: agreement,
          relatedRecords: agreement.relevant_drawdown_or_event_refs
        });
        if (june25) steps.push({
          date: june25.date,
          title: publicNarrative(june25.title, 'Commercial-vessel attack'),
          text: publicNarrative(june25.result || june25.iran_move, ''),
          item: june25,
          localSources: hormuzLocalSources
        });
        if (breach.tehran_claimed_trigger) steps.push({
          date: june25 && june25.date || '2026-06-25',
          title: 'Iran’s stated route-authority claim',
          text: publicNarrative(breach.tehran_claimed_trigger, ''),
          item: { sources: asArray(breach.sources) },
          localSources: hormuzLocalSources
        });
        if (paragraphFive) steps.push({
          date: agreement.signed_or_formalized_date || agreement.origin_date,
          title: 'Paragraph 5 — safe passage and future administration',
          text: publicNarrative(paragraphFive.mou, ''),
          item: paragraphFive,
          localSources: hormuzLocalSources
        });
        if (july07) steps.push({
          date: july07.date,
          title: publicNarrative(july07.title, 'Practical collapse of the June MOU'),
          text: publicNarrative(july07.result || july07.washington_response, ''),
          item: july07,
          localSources: hormuzLocalSources
        });
      } else {
        if (agreement.origin_date || agreement.signed_or_formalized_date) steps.push({
          date: agreement.signed_or_formalized_date || agreement.origin_date,
          title: publicNarrative(agreement.name, agreement.agreement_id),
          text: publicNarrative(agreement.what_it_proves || agreement.current_assessment, plainLabel(agreement.status)),
          item: agreement,
          relatedRecords: agreement.relevant_drawdown_or_event_refs
        });
        milestones.forEach(item => steps.push({
          date: item.timeline && item.timeline.date || item.event && item.event.event_date || item.date,
          title: publicNarrative(item.event && item.event.summary || item.summary, 'Accepted milestone'),
          text: publicNarrative(item.event && item.event.observed_fact || item.observed_fact || eventTopic(item), ''),
          item
        }));
      }
      if (steps.length) addSequence(disclosure, context, steps, { className: 'story-sequence diplomacy-track-sequence' });
      else append(disclosure, 'p', 'section-note', 'No additional dated milestones are linked to this track in the accepted record.');
      if (isJuneMou) {
        const links = append(disclosure, 'div', 'record-actions');
        const mou = append(links, 'a', 'inline-route-link', 'Open the June MOU record'); mou.href = routeHref('talks.mou');
        const ledger = append(links, 'a', 'inline-route-link', 'Open the Lie Ledger'); ledger.href = routeHref('evidence.information');
      }
    });
    const regionRenderer = root && root.AtlasVisualizationRenderer;
    if (regionRenderer && typeof regionRenderer.createRegionMap === 'function') {
      const states = [];
      const seenStates = new Set();
      wartimeAgreements.flatMap(agreement => asArray(agreement.parties)).forEach(name => {
        const identity = context.services.actorIdentity.resolve(name);
        const stateName = identity.parentState || identity.canonicalName || name;
        if (!stateName || seenStates.has(stateName)) return;
        seenStates.add(stateName);
        states.push({ actorId: identity.actorId || stateName, name: stateName });
      });
      if (states.length) frame.article.append(regionRenderer.createRegionMap(context, {
        typeLabel: 'DIPLOMACY · ACCEPTED PARTICIPANT GEOGRAPHY',
        title: 'States participating in accepted wartime diplomatic tracks',
        description: 'Participating governments appear on the regional map.',
        regions: states
      }));
    }
    const wartime = addSection(frame.article, 'Wartime agreements and negotiations'); wartime.dataset.agreementGroup = 'wartime';
    append(wartime, 'p', 'section-note', `${wartimeAgreements.length.toLocaleString()} wartime agreement, framework or proposal record${wartimeAgreements.length === 1 ? '' : 's'} are grouped here by relevance to the conflict, not treated as interchangeable legal states.`);
    const wartimeList = append(wartime, 'div', 'record-list agreement-directory'); wartimeAgreements.forEach(agreement => renderAgreement(wartimeList, agreement));
    const earlier = addSection(frame.article, 'Earlier agreements relevant to the war'); earlier.dataset.agreementGroup = 'historical';
    append(earlier, 'p', 'section-note', `${earlierAgreements.length.toLocaleString()} earlier agreement or framework record${earlierAgreements.length === 1 ? '' : 's'} remain available as context and retain their original dates.`);
    const earlierList = append(earlier, 'div', 'record-list agreement-directory'); earlierAgreements.forEach(agreement => renderAgreement(earlierList, agreement));

    const diplomacy = modelData(context.model, 'ledger.diplomacy'); const diplomacyRecords = mergeCurrentRecords(diplomacy, modelData(context.model, 'gate3.diplomacy'), ['diplomacy_id', 'id']);
    const sequence = addSection(frame.article, 'Detailed negotiation sequence'); sequence.dataset.diplomaticState = 'sequence';
    append(sequence, 'p', 'section-note', publicNarrative(diplomacy.rule));
    addSequence(sequence, context, diplomacyRecords.map(record => ({ date: record.date, title: publicNarrative(record.position_change, 'Diplomatic development'), text: asArray(record.actors).map(actor => context.services.actorIdentity.resolve(actor).label).join(' · '), item: record, relatedRecords: record.event_refs })));
    renderRelatedLinks(frame.article, context); return frame.article;
  }

  function MouPage(context) {
    const frame = pageFrame(context, 'The June MOU was an interim bargain, not a final peace settlement. This page shows what each side wanted, what the text did, what happened afterward and where the agreement stands now.'); const publicView = modelData(context.model, 'analysis.endgame_public_view'); const hormuz = modelData(context.model, 'analysis.hormuz'); const localSources = localSourceMap(publicView); const before = addSection(frame.article, 'What each side wanted'); const wants = append(before, 'div', 'comparison-grid'); ['Iran', 'United States / coalition'].forEach(side => { const column = append(wants, 'section', 'comparison-column'); const heading = append(column, 'h3', 'actor-section-heading'); heading.append(context.services.actorIdentity.create(context.documentObject, side === 'Iran' ? 'Iran' : 'United States')); if (side !== 'Iran') append(heading, 'span', '', ' / coalition'); const values = side === 'Iran' ? hormuz.non_mou_demands.iran : hormuz.non_mou_demands.us; asArray(values).slice(0, 5).forEach(value => { const title = itemTitle(value, 'Recorded negotiating demand'); const text = itemSummary(value); addProvenanceCard(column, context, { title, text, item: value, localSources: localSourceMap(hormuz) }); }); }); const exchange = addSection(frame.article, 'What the MOU actually did'); const exchangeGrid = append(exchange, 'div', 'comparison-grid'); Object.entries(publicView.who_got).forEach(([side, gains]) => { const column = append(exchangeGrid, 'section', 'comparison-column'); const heading = append(column, 'h3', 'actor-section-heading'); const actor = /iran/i.test(side) ? 'Iran' : /(u\.s\.|united states|coalition)/i.test(side) ? 'United States' : null; if (actor) { heading.append(context.services.actorIdentity.create(context.documentObject, actor)); if (actor === 'United States' && !/^United States$/i.test(side)) append(heading, 'span', '', ' / coalition'); } else heading.textContent = side; const list = append(column, 'ul', 'method-list'); asArray(gains).forEach(gain => append(list, 'li', '', publicNarrative(gain))); }); const obligations = addSection(frame.article, 'What the agreement required'); append(obligations, 'p', '', 'The interim text combined immediate ceasefire, passage and restraint obligations with final-deal issues that still required negotiation, monitoring and continued performance.'); const obligationGrid = append(obligations, 'div', 'comparison-grid'); const immediate = append(obligationGrid, 'section', 'comparison-column'); append(immediate, 'h3', '', 'Immediate or interim obligations'); [1, 4, 5, 9, 10].map(number => publicView.clauses.find(clause => clause.paragraph === String(number))).filter(Boolean).forEach(clause => addProvenanceCard(immediate, context, { kicker: `Paragraph ${clause.paragraph}`, title: clause.title, text: clause.summary })); const deferred = append(obligationGrid, 'section', 'comparison-column'); append(deferred, 'h3', '', 'Deferred or final-deal work'); [3, 6, 7, 8, 11, 12, 13, 14].map(number => publicView.clauses.find(clause => clause.paragraph === String(number))).filter(Boolean).forEach(clause => addProvenanceCard(deferred, context, { kicker: `Paragraph ${clause.paragraph}`, title: clause.title, text: clause.summary })); const implementation = addSection(frame.article, 'What happened afterward'); addSequence(implementation, context, asArray(publicView.mou_death).map(step => ({ kicker: step.date, title: publicNarrative(step.title), text: publicNarrative(step.detail), item: step, localSources }))); const reversed = append(implementation, 'div', 'scope-note'); append(reversed, 'strong', '', 'Gains reversed or never realized'); const reversedList = append(reversed, 'ul', 'method-list'); asArray(hormuz.agreement_balance.iran_lost_after_collapse).forEach(value => append(reversedList, 'li', '', publicNarrative(value))); const status = addSection(frame.article, 'Where it stands now', 'content-section lead-story'); append(status, 'p', 'lead-copy', 'The June MOU no longer controls what either side has to do. Washington called it over. Iran later called it suspended. Neither side agreed to extend it, and no final deal replaced it. Parts of it are still being used as a starting point in new talks.'); append(status, 'p', 'section-note', publicNarrative(publicView.mou_status.afterlife)); const influence = addSection(frame.article, 'How it still shapes current talks'); append(influence, 'p', '', publicNarrative(publicView.mou_now.text)); influence.append(EvidenceDrawer.create(context, sourceEnvelope(publicView.mou_now), { localSources })); const explorer = addSection(frame.article, 'Read the agreement clause by clause'); append(explorer, 'p', 'section-note', 'Clause summaries preserve the recorded finding. Open the linked evidence for the supporting document and source context.'); const clauseDisclosure = append(explorer, 'details', 'ux-disclosure'); append(clauseDisclosure, 'summary', '', `Read all ${asArray(publicView.clauses).length.toLocaleString()} clauses`); const clauseGrid = append(clauseDisclosure, 'div', 'clause-grid'); asArray(publicView.clauses).forEach(clause => addProvenanceCard(clauseGrid, context, { kicker: `Paragraph ${clause.paragraph}`, title: publicNarrative(clause.title), text: publicNarrative(clause.summary), item: { source_ids: publicView.mou_now.source_ids }, localSources })); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function NuclearPage(context) {
    const frame = pageFrame(context, 'Iran moved from saying key nuclear terms were non-negotiable to negotiating enrichment, inspections and stockpile limits. No final nuclear settlement has been reached.'); const messaging = modelData(context.model, 'analysis.iran_messaging'); const series = asArray(messaging.series).find(item => /Nuclear/i.test(item.issue || '')); const publicView = modelData(context.model, 'analysis.endgame_public_view'); const clause = asArray(publicView.clauses).find(item => /Nuclear weapon/i.test(item.title || '')); const sequence = addSection(frame.article, 'Position and negotiating sequence'); addSequence(sequence, context, [{ date: series.said.date, title: 'Earlier public position', text: publicNarrative(series.said.text), item: series.said, localSources: localSourceMap(messaging) }, { date: '2026-06-17', title: 'What the interim MOU did', text: publicNarrative(clause.summary), item: { source_ids: ['R_MOU_JUN17'] }, localSources: localSourceMap(messaging) }, { date: series.shifted_to.date, title: 'Later position', text: publicNarrative(series.shifted_to.text), item: series.shifted_to, localSources: localSourceMap(messaging) }, { kicker: 'Supported conclusion', title: 'Movement, with final terms unresolved', text: publicNarrative(series.occurred.text), item: series.assessment }]); const boundary = append(frame.article, 'aside', 'scope-note'); append(boundary, 'strong', '', 'What this does not establish'); append(boundary, 'p', '', 'There is no controlling final nuclear settlement. The record supports movement toward negotiating practical terms while Iran continues to harden some inspection positions; it does not support describing the entire nuclear issue as settled or surrendered.'); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function RegionalDiplomacyPage(context) {
    const frame = pageFrame(context, 'Regional mediation and security arrangements by country, date and participating government.');
    const agreements = mergeCurrentRecords(modelData(context.model, 'ledger.agreements'), modelData(context.model, 'gate3.agreements'), ['agreement_id', 'id']);
    const alignment = agreements.find(agreement => agreement.agreement_id === 'AGR-SAUDI-MARITIME-COALITION-2026');
    const participants = asArray(alignment && alignment.parties).map(name => ({ name, identity: context.services.actorIdentity.resolve(name) }));
    const regionRenderer = root && root.AtlasVisualizationRenderer;

    const stateName = name => {
      const identity = context.services.actorIdentity.resolve(name);
      return identity.parentState || identity.canonicalName || name;
    };
    const allStateRows = [];
    const allStateSeen = new Set();
    agreements.flatMap(agreement => asArray(agreement.parties)).forEach(name => {
      const identity = context.services.actorIdentity.resolve(name);
      const resolvedName = identity.parentState || identity.canonicalName || name;
      if (!resolvedName || allStateSeen.has(resolvedName)) return;
      allStateSeen.add(resolvedName);
      allStateRows.push({ actorId: identity.actorId || resolvedName, name: resolvedName });
    });
    ['United States', 'Saudi Arabia'].forEach(name => {
      const identity = context.services.actorIdentity.resolve(name);
      const resolvedName = identity.parentState || identity.canonicalName || name;
      if (!resolvedName || allStateSeen.has(resolvedName)) return;
      allStateSeen.add(resolvedName);
      allStateRows.push({ actorId: identity.actorId || resolvedName, name: resolvedName });
    });

    const relationships = [];
    const addRelationship = (agreement, from, to, relationClass, suffix) => {
      if (!agreement) return;
      relationships.push({
        relationshipId: `${agreement.agreement_id}-${suffix}`,
        from: stateName(from),
        to: stateName(to),
        relationClass,
        sourceType: agreement.agreement_type,
        label: publicNarrative(agreement.name, agreement.agreement_id),
        status: plainLabel(agreement.status),
        source_ids: sourceIdsFrom(agreement)
      });
    };

    const iranMou = agreements.find(agreement => agreement.agreement_id === 'AGR-US-IRN-14POINT-MOU-2026');
    addRelationship(iranMou, 'United States', 'Iran', 'agreement', 'US-IRAN');

    const lebanonFramework = agreements.find(agreement => agreement.agreement_id === 'AGR-ISR-LBN-FRAMEWORK-2026');
    addRelationship(lebanonFramework, 'Israel', 'Lebanon', 'mediation', 'ISR-LBN');

    if (alignment) {
      asArray(alignment.parties).filter(name => stateName(name) !== stateName('Saudi Arabia')).forEach((name, index) => {
        addRelationship(alignment, 'Saudi Arabia', name, 'proposal', `SAU-SUPPORT-${index + 1}`);
      });
    }

    const mecca = agreements.find(agreement => agreement.agreement_id === 'AGR-MECCA-JOINT-DEFENSE-2026');
    ['Türkiye', 'Pakistan'].forEach((name, index) => addRelationship(mecca, 'Saudi Arabia', name, 'agreement', `MECCA-${index + 1}`));

    let regionalMap = null;
    if (regionRenderer && typeof regionRenderer.createRegionMap === 'function' && allStateRows.length) {
      regionalMap = regionRenderer.createRegionMap(context, {
        typeLabel: 'REGIONAL DIPLOMACY · ACCEPTED RELATIONSHIPS',
        title: 'Regional diplomatic participation',
        description: 'Highlighted states appear as accepted parties in the agreement ledger. Relationship lines appear only where the accepted record identifies an agreement, mediation role, or supported proposal; proximity alone never creates a relationship.',
        regions: allStateRows,
        relationships
      });
      const actorControls = append(frame.article, 'form', 'regional-actor-controls');
      actorControls.addEventListener('submit', event => event.preventDefault());
      const actorLabel = append(actorControls, 'label', 'visualization-select-control');
      append(actorLabel, 'span', '', 'State');
      const actorSelect = append(actorLabel, 'select');
      append(actorSelect, 'option', '', 'All accepted states').value = '';
      allStateRows.slice().sort((a, b) => String(a.name).localeCompare(String(b.name))).forEach(row => {
        const option = append(actorSelect, 'option', '', String(row.name));
        option.value = String(row.actorId || '');
      });
      actorSelect.addEventListener('change', () => {
        if (actorSelect.value && regionalMap && typeof regionalMap._atlasFocusRegion === 'function') regionalMap._atlasFocusRegion(actorSelect.value);
        else if (!actorSelect.value && regionalMap && typeof regionalMap._atlasMapLibre !== 'undefined') regionalMap.querySelector('.visualization-mode-button')?.click();
      });
      const actorRoster = append(frame.article, 'div', 'regional-actor-roster');
      allStateRows.slice().sort((a, b) => String(a.name).localeCompare(String(b.name))).forEach(row => {
        const actor = append(actorRoster, 'button', 'regional-actor-identity');
        actor.type = 'button';
        actor.dataset.regionalActorId = String(row.actorId || '');
        actor.append(context.services.actorIdentity.create(context.documentObject, row.actorId || row.name));
        actor.addEventListener('click', () => {
          actorSelect.value = String(row.actorId || '');
          actorSelect.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
      const relationshipLegend = append(frame.article, 'div', 'visualization-legend regional-relationship-legend');
      relationshipLegend.setAttribute('aria-label', 'Regional relationship legend');
      [
        ['agreement', '━━', 'Accepted agreement / framework'],
        ['mediation', '┄┄', 'Accepted mediation / broker role'],
        ['proposal', '┈┈', 'Accepted proposal / support record']
      ].forEach(([kind, mark, label]) => {
        if (!relationships.some(item => item.relationClass === kind)) return;
        const legendItem = append(relationshipLegend, 'span', 'visualization-legend-item');
        legendItem.dataset.relationshipClass = kind;
        append(legendItem, 'b', '', mark);
        append(legendItem, 'span', '', label);
      });
      frame.article.append(regionalMap);
    }

    const alignmentSection = addSection(frame.article, '14-state maritime support', 'content-section alignment-section');
    append(alignmentSection, 'p', 'section-note', alignment ? publicNarrative(alignment.what_it_proves) : 'The alignment record is unavailable.');
    if (alignment) {
      append(alignmentSection, 'p', 'map-context-note', 'Participant-state geography does not identify capitals, headquarters, command nodes, deployments, or operating areas.');
      const roster = append(alignmentSection, 'div', 'alignment-roster');
      participants.forEach(item => {
        const card = append(roster, 'article', 'alignment-participant');
        card.dataset.alignmentActorId = item.identity.actorId || '';
        card.append(context.services.actorIdentity.create(context.documentObject, item.name, { subtitle: true }));
      });
      alignmentSection.append(EvidenceDrawer.create(context, alignment, { relatedRecords: alignment.relevant_drawdown_or_event_refs }));
      const boundary = append(alignmentSection, 'aside', 'scope-note');
      append(boundary, 'strong', '', 'What participation does not show');
      append(boundary, 'p', '', publicNarrative(alignment.what_it_does_not_prove));
    }

    const chronology = addSection(frame.article, 'Regional agreement chronology', 'content-section regional-diplomacy-chronology');
    const datedAgreements = agreements
      .filter(agreement => agreement.signed_or_formalized_date || agreement.origin_date)
      .slice()
      .sort((a, b) => String(a.signed_or_formalized_date || a.origin_date).localeCompare(String(b.signed_or_formalized_date || b.origin_date)));
    addSequence(chronology, context, datedAgreements.map(agreement => ({
      date: agreement.signed_or_formalized_date || agreement.origin_date,
      title: publicNarrative(agreement.name, agreement.agreement_id),
      text: `${plainLabel(agreement.status)} · ${asArray(agreement.parties).map(name => context.services.actorIdentity.resolve(name).label).join(' · ')}`,
      item: agreement,
      relatedRecords: agreement.relevant_drawdown_or_event_refs
    })), { className: 'story-sequence regional-diplomacy-sequence' });

    const section = addSection(frame.article, 'Regional agreements and arrangements');
    const controls = append(section, 'form', 'regional-relationship-controls');
    controls.addEventListener('submit', event => event.preventDefault());
    const typeLabel = append(controls, 'label', '', 'Relationship type');
    const typeSelect = append(typeLabel, 'select');
    append(typeSelect, 'option', '', 'All accepted relationship types').value = '';
    Array.from(new Set(agreements.map(agreement => String(agreement.agreement_type || '')).filter(Boolean))).sort().forEach(type => {
      const option = append(typeSelect, 'option', '', plainLabel(type));
      option.value = type;
    });
    const count = append(controls, 'span', 'filter-result-count');
    count.setAttribute('aria-live', 'polite');
    const list = append(section, 'div', 'record-list');
    agreements.forEach(agreement => {
      const card = addProvenanceCard(list, context, {
        kicker: `${readableDate(agreement.signed_or_formalized_date || agreement.origin_date)} · ${plainLabel(agreement.status)}`,
        title: publicNarrative(agreement.name),
        text: publicNarrative(agreement.what_it_proves || agreement.current_assessment),
        meta: publicNarrative(agreement.what_it_does_not_prove),
        item: agreement,
        relatedRecords: agreement.relevant_drawdown_or_event_refs
      });
      card.dataset.regionalRelationshipType = String(agreement.agreement_type || '');
    });
    const filter = () => {
      let visible = 0;
      list.querySelectorAll('[data-regional-relationship-type]').forEach(card => {
        card.hidden = Boolean(typeSelect.value && card.dataset.regionalRelationshipType !== typeSelect.value);
        if (!card.hidden) visible += 1;
      });
      count.textContent = `${visible.toLocaleString()} of ${agreements.length.toLocaleString()} accepted records shown`;
      if (regionalMap && typeof regionalMap._atlasSetRelationshipType === 'function') regionalMap._atlasSetRelationshipType(typeSelect.value);
    };
    typeSelect.addEventListener('change', filter);
    filter();
    renderRelatedLinks(frame.article, context);
    return frame.article;
  }

  function ObjectivesPage(context) {
    const frame = pageFrame(context, 'These are the objectives each side publicly set. Atlas compares them with what the evidence shows happened, without reducing the conflict to a single winner score. Achievement against a later narrowed objective does not erase the outcome against the original benchmark.'); const benchmark = addSection(frame.article, 'Objective benchmarks'); append(benchmark, 'p', 'section-note', 'Every outcome must identify the benchmark being used. A victory claim is an actor statement; it does not certify achievement.'); const benchmarkGrid = append(benchmark, 'div', 'definition-grid objective-benchmark-grid'); [['Original stated objective', 'Initial materially relevant public objective.'], ['Maximal demand', 'Most expansive public demand; not automatically the minimum acceptable settlement condition.'], ['Supporting military goal', 'A military task that supports a broader war goal.'], ['Subsequent stated objective', 'Later public objective.'], ['Narrowed objective', 'Later objective materially smaller in scope than the earlier objective.'], ['Bargaining position', 'Diplomatic demand or offer; not automatically a war objective.'], ['Outcome against original objective', 'Result measured against the original stated objective.'], ['Outcome against revised objective', 'Result measured against the later objective.'], ['Damage limitation', 'Preservation or minimization of further losses; not the same as achieving the original objective.'], ['Victory claim', 'An actor publicly describes the outcome as victory or success.']].forEach(([title, text]) => { const card = append(benchmarkGrid, 'article', 'definition-card'); append(card, 'strong', '', title); append(card, 'p', '', text); }); const objectives = modelData(context.model, 'analysis.endgame_us_objectives'); const corrections = modelData(context.model, 'analysis.endgame_objective_corrections'); const objectiveSources = localSourceMap(objectives); const applyOverrides = (records, overrides) => records.map(record => { const correction = asArray(overrides).find(item => String(record.objective || '').toLowerCase().includes(String(item.match || '').toLowerCase())); return correction ? { ...record, ...correction, objective: record.objective } : record; }); const usObjectives = applyOverrides(asArray(objectives.us_objectives), corrections.us_overrides); const iranObjectives = applyOverrides(asArray(objectives.iran_objectives), corrections.iran_overrides); const original = addSection(frame.article, 'Original and wartime objectives'); append(original, 'p', 'section-note', 'These are documented objectives and public benchmarks. Result labels come from the existing finding; official claims do not certify their own success.'); const columns = append(original, 'div', 'comparison-grid'); [['United States / coalition', usObjectives], ['Iran', iranObjectives]].forEach(([side, rows]) => { const column = append(columns, 'section', 'comparison-column'); const heading = append(column, 'h3', 'actor-section-heading'); heading.append(context.services.actorIdentity.create(context.documentObject, side === 'Iran' ? 'Iran' : 'United States')); if (side !== 'Iran') append(heading, 'span', '', ' / coalition'); rows.forEach(record => addProvenanceCard(column, context, { kicker: record.origin ? publicNarrative(record.origin) : 'Documented objective', title: publicNarrative(record.objective), text: publicNarrative(record.assessment), meta: plainLabel(record.status), item: record, localSources: objectiveSources })); }); const demands = addSection(frame.article, 'Negotiating demands and later changes'); addSequence(demands, context, asArray(objectives.iran_walkbacks).map(change => ({ date: change.date, title: objectiveChangeLabel(change), text: `${publicNarrative(change.from)} → ${publicNarrative(change.to)}`, item: change, localSources: objectiveSources }))); const outcomes = modelData(context.model, 'analysis.iran_outcomes'); const issues = addSection(frame.article, 'Outcomes by level'); const list = append(issues, 'div', 'record-list'); asArray(outcomes.outcomes).forEach(outcome => { const card = addProvenanceCard(list, context, { kicker: `${publicNarrative(outcome.level)} · ${plainLabel(outcome.trend)}`, title: publicNarrative(outcome.headline || outcome.label), text: publicNarrative(outcome.strongest_supported_conclusion), meta: `Evidence strength: ${plainLabel(outcome.confidence)}`, item: outcome, relatedRecords: [...asArray(outcome.supporting_record_refs), ...asArray(outcome.contrary_or_limiting_refs)] }); const balance = append(card, 'div', 'outcome-balance'); append(balance, 'p', '', `Retained: ${publicNarrative(outcome.what_iran_retained, 'Not separately stated.')}`); append(balance, 'p', '', `Lost or constrained: ${publicNarrative(outcome.what_iran_lost, 'Not separately stated.')}`); if (outcome.what_this_does_not_prove) append(balance, 'p', '', `Does not prove: ${publicNarrative(outcome.what_this_does_not_prove)}`); }); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function PositionChangesPage(context) {
    const frame = pageFrame(context, 'This page compares earlier positions with what happened next and what actors later said or did. “Walkback” is used only where the existing finding records a material retreat from an earlier position.'); const rule = append(frame.article, 'aside', 'scope-note'); append(rule, 'strong', '', 'What “walkback” means here'); append(rule, 'p', '', 'A wording change, negotiating change, tactical adjustment or public reframing is not automatically a walkback. Atlas uses the finding already recorded in the evidence; this page does not create a new one.'); const objectives = modelData(context.model, 'analysis.endgame_us_objectives'); const messaging = modelData(context.model, 'analysis.iran_messaging'); const changes = addSection(frame.article, 'Recorded changes'); asArray(objectives.iran_walkbacks).forEach(change => { const group = append(changes, 'article', 'position-sequence'); append(group, 'p', 'card-kicker', readableDate(change.date)); append(group, 'h3', '', objectiveChangeLabel(change)); const grid = append(group, 'div', 'position-grid'); addProvenanceCard(grid, context, { kicker: 'Earlier position', title: 'What Iran said it required', text: publicNarrative(change.from) }); addProvenanceCard(grid, context, { kicker: 'Later position or behavior', title: 'What changed', text: publicNarrative(change.to) }); if (change.assessment) append(group, 'p', 'supported-conclusion', publicNarrative(change.assessment)); group.append(EvidenceDrawer.create(context, sourceEnvelope(change), { localSources: localSourceMap(objectives) })); }); const explanation = addSection(frame.article, 'What changed'); const list = append(explanation, 'div', 'record-list'); asArray(messaging.series).forEach(series => addProvenanceCard(list, context, { kicker: plainLabel(series.status), title: publicNarrative(series.issue), text: publicNarrative(series.assessment && series.assessment.text), meta: series.assessment && `Evidence strength: ${plainLabel(series.assessment.confidence)}`, item: { source_ids: [...sourceIdsFrom(series.said), ...sourceIdsFrom(series.shifted_to)] }, localSources: localSourceMap(messaging) })); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function IranMessagingPage(context) {
    const frame = pageFrame(context, "This page compares Iran’s earlier statements with later statements and actions. Where motive remains unresolved, Atlas says so."); const threatBoundary = append(frame.article, 'aside', 'scope-note'); append(threatBoundary, 'strong', '', 'Threat → trigger → outcome'); append(threatBoundary, 'p', '', 'When a threatened response is not carried out within the period covered here, Atlas records that directly. This records the nonoccurrence only. The evidence here does not establish that the original threat was a bluff or knowingly false.'); const messaging = modelData(context.model, 'analysis.iran_messaging'); asArray(messaging.series).forEach(series => { const section = addSection(frame.article, publicNarrative(series.issue), 'content-section messaging-series'); append(section, 'p', 'status-banner', plainLabel(series.status)); addSequence(section, context, [{ date: series.said.date, title: 'What Iran said', text: publicNarrative(series.said.text), item: series.said, localSources: localSourceMap(messaging) }, { kicker: 'Intervening record', title: 'What happened', text: publicNarrative(series.occurred.text), item: series.occurred, localSources: localSourceMap(messaging) }, { date: series.shifted_to.date, title: 'What Iran said or did later', text: publicNarrative(series.shifted_to.text), item: series.shifted_to, localSources: localSourceMap(messaging) }, { kicker: 'Finding', title: objectiveChangeLabel(series.assessment), text: publicNarrative(series.assessment.text), item: { source_ids: [...sourceIdsFrom(series.said), ...sourceIdsFrom(series.shifted_to)] }, localSources: localSourceMap(messaging) }]); if (asArray(series.assessment.alternatives).length) { const alternatives = append(section, 'div', 'scope-note'); append(alternatives, 'strong', '', 'Unresolved explanation'); append(alternatives, 'p', '', `The record does not establish which explanation is correct: ${series.assessment.alternatives.map(value => publicNarrative(value)).join(', ')}.`); } }); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function ClaimChecksPage(context) {
    const frame = pageFrame(context, 'A claim is not fact because a government, military, party or armed group said it. Each case shows the claim, current finding, observed outcome, evidence and unresolved questions.'); const claims = recordArray(modelData(context.model, 'current.claims')); claims.forEach(claim => { const section = addSection(frame.article, publicNarrative(claim.claim), 'content-section claim-case'); const header = append(section, 'div', 'claim-finding'); append(header, 'p', 'card-kicker', `Claimed by ${publicNarrative(claim.claimant, 'claimant not identified')}`); append(header, 'strong', '', plainLabel(claim.current_verdict)); append(header, 'p', '', publicNarrative(claim.what_actually_happened)); const unresolved = append(section, 'div', 'unresolved-box'); append(unresolved, 'h3', '', 'What remains unresolved'); const unresolvedList = append(unresolved, 'ul', 'method-list'); asArray(claim.unresolved_questions).forEach(value => append(unresolvedList, 'li', '', publicNarrative(value))); const reasoning = append(section, 'details', 'ux-disclosure claim-reasoning'); append(reasoning, 'summary', '', 'Why we reached this finding'); const columns = append(reasoning, 'div', 'evidence-columns'); const support = append(columns, 'section', 'evidence-column support-column'); append(support, 'h3', '', 'Evidence supporting the claim'); const supportList = append(support, 'ul', 'method-list'); const supporting = asArray(claim.evidence_supporting_claim); if (supporting.length) supporting.forEach(value => append(supportList, 'li', '', publicNarrative(value))); else append(supportList, 'li', '', 'No supporting evidence is recorded in this case file.'); const contrary = append(columns, 'section', 'evidence-column contrary-column'); append(contrary, 'h3', '', 'Contrary or limiting evidence'); const contraryList = append(contrary, 'ul', 'method-list'); asArray(claim.counterevidence).forEach(value => append(contraryList, 'li', '', publicNarrative(value, value))); reasoning.append(EvidenceDrawer.create(context, sourceEnvelope(claim), { relatedRecords: claim.chronology })); }); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function InformationEnvironmentPage(context) {
    const frame = pageFrame(context, 'Factual status and knowledge are separate findings. A false statement is not automatically a deliberate lie. This page shows what the evidence establishes about the claim and, separately, what it establishes about knowledge or intent.');
    const ledgerModel = modelData(context.model, 'gate3.lie_ledger') || {};
    const ledgerChains = asArray(ledgerModel.records);
    const propositions = ledgerChains.flatMap(chainRecord => asArray(chainRecord.proposition_records));
    const families = recordArray(modelData(context.model, 'gate3.narrative_families'));
    const chains = recordArray(modelData(context.model, 'gate3.information_chains'));
    const reliability = recordArray(modelData(context.model, 'gate3.source_reliability'));

    const boundary = addSection(frame.article, 'How the ledger reaches a finding', 'content-section lie-ledger-boundary');
    append(boundary, 'p', 'lead-copy', 'Factual status and knowledge are separate findings. A false statement is not automatically a deliberate lie. Knowledge findings use direct or circumstantial evidence, including what an institution controlled, possessed, observed, corrected, repeated or contradicted.');
    const authority = append(boundary, 'aside', 'scope-note knowledge-boundary');
    append(authority, 'strong', '', 'Finding and supporting evidence');
    append(authority, 'p', '', 'The factual finding and any knowledge finding are shown only when the public evidence supports them. When evidence for knowledge or intent is incomplete, that conclusion is withheld rather than softened or guessed.');
    const flow = append(boundary, 'ol', 'claim-event-tree');
    ['What was said', 'What the evidence showed at the time', 'Evidence about the claimant’s knowledge', 'Corrections, repetitions and substitutions', 'Factual finding', 'Knowledge finding', 'Combined finding'].forEach(step => append(flow, 'li', '', step));

    const section = addSection(frame.article, 'Narrative and proposition chains');
    append(section, 'p', 'section-note', `${ledgerChains.length.toLocaleString()} narrative / proposition chains contain ${propositions.length.toLocaleString()} claim instances in the current public model. Amplification and correction remain distinct from unique propositions.`);
    const controls = append(section, 'form', 'lie-ledger-controls');
    controls.addEventListener('submit', event => event.preventDefault());
    const searchLabel = append(controls, 'label', '', 'Search claims');
    const search = append(searchLabel, 'input'); search.type = 'search'; search.placeholder = 'Search propositions, claimants or narrative chains';
    const truthLabel = append(controls, 'label', '', 'Factual verdict');
    const truth = append(truthLabel, 'select'); append(truth, 'option', '', 'All factual verdicts').value = '';
    Array.from(new Set(propositions.map(record => record.truth_adjudication).filter(Boolean))).sort().forEach(value => { const option = append(truth, 'option', '', propositionStatusLabel(value)); option.value = value; });
    const knowledgeLabel = append(controls, 'label', '', 'Knowledge judgment');
    const knowledge = append(knowledgeLabel, 'select'); append(knowledge, 'option', '', 'All knowledge judgments').value = '';
    Array.from(new Set(propositions.map(record => record.public_knowledge_judgment).filter(Boolean))).sort().forEach(value => { const option = append(knowledge, 'option', '', knowledgeJudgmentDisplay({ public_knowledge_judgment: value })); option.value = value; });
    const relationLabel = append(controls, 'label', '', 'Claim relationship');
    const relation = append(relationLabel, 'select'); append(relation, 'option', '', 'All claim relationships').value = '';
    Array.from(new Set(propositions.map(record => record.actor_role || record.relation_type).filter(Boolean))).sort().forEach(value => { const option = append(relation, 'option', '', plainLabel(value)); option.value = value; });
    const count = append(controls, 'p', 'filter-result-count'); count.setAttribute('aria-live', 'polite');
    const chainHost = append(section, 'div', 'lie-ledger-chain-list');

    const evidenceComponentLabels = {
      what_was_said: 'What was said',
      factual_baseline: 'Factual baseline',
      contemporaneous_state: 'Contemporaneous evidence state',
      knowledge_access: 'Claimant knowledge access',
      knowledge_indicators: 'Knowledge indicators',
      contrary_evidence: 'Contrary evidence',
      corrections: 'Corrections',
      repetitions: 'Repetitions / amplification',
      credible_alternative: 'Credible alternative',
      comparative_inference: 'Comparative inference',
      falsifier: 'Falsifier'
    };
    const temporalText = value => {
      if (!value) return 'Not established';
      if (typeof value === 'string') return publicNarrative(value);
      if (typeof value !== 'object') return String(value);
      return firstText(value.iso, value.datetime, value.timestamp, value.date_time, value.date, value.time, value.value) || publicNarrative(JSON.stringify(value));
    };
    const renderStringList = (host, title, values, className) => {
      const rows = asArray(values).filter(Boolean);
      if (!rows.length) return;
      const block = append(host, 'section', className || 'lie-ledger-analysis-block');
      append(block, 'h4', '', title);
      const list = append(block, 'ul', 'method-list'); rows.forEach(value => append(list, 'li', '', publicNarrative(typeof value === 'string' ? value : value.summary || value.alternative || value.basis || JSON.stringify(value))));
    };

    const renderLedger = () => {
      const query = search.value.trim().toLowerCase();
      const visibleChains = ledgerChains.map(chainRecord => {
        const propositionRecords = asArray(chainRecord.proposition_records).filter(record => !query || JSON.stringify(record).toLowerCase().includes(query) || JSON.stringify(chainRecord).toLowerCase().includes(query)).filter(record => !truth.value || record.truth_adjudication === truth.value).filter(record => !knowledge.value || record.public_knowledge_judgment === knowledge.value).filter(record => !relation.value || (record.actor_role || record.relation_type) === relation.value);
        return { chainRecord, propositionRecords };
      }).filter(entry => entry.propositionRecords.length);
      chainHost.replaceChildren();
      let visiblePropositions = 0;
      visibleChains.forEach(({ chainRecord, propositionRecords }) => {
        const chainDetails = append(chainHost, 'details', 'lie-ledger-chain');
        chainDetails.dataset.chainId = chainRecord.chain_id || 'UNASSIGNED_CHAIN';
        const chainSummary = append(chainDetails, 'summary', 'lie-ledger-chain-summary');
        const chainCopy = append(chainSummary, 'span', 'lie-ledger-summary-copy');
        append(chainCopy, 'span', 'card-kicker', `${propositionRecords.length.toLocaleString()} claim instance${propositionRecords.length === 1 ? '' : 's'} · ${asArray(chainRecord.proposition_ids).length.toLocaleString()} proposition ID${asArray(chainRecord.proposition_ids).length === 1 ? '' : 's'}`);
        append(chainCopy, 'strong', '', publicNarrative(chainRecord.narrative_family_id || chainRecord.chain_id, 'Narrative / proposition chain'));
        append(chainCopy, 'small', '', asArray(chainRecord.claimants).length ? `Claimants: ${asArray(chainRecord.claimants).map(value => publicNarrative(value)).join(' · ')}` : 'Claimant unresolved');
        const chainBody = append(chainDetails, 'div', 'lie-ledger-chain-body');
        const chronology = asArray(chainRecord.chronology);
        if (chronology.length) {
          const chronologyBlock = append(chainBody, 'section', 'lie-ledger-chain-chronology');
          append(chronologyBlock, 'h4', '', 'Chain chronology');
          const chronologyList = append(chronologyBlock, 'ol', 'method-list');
          chronology.forEach(item => append(chronologyList, 'li', '', [temporalText(item.statement_time), publicNarrative(item.actor_role || item.relation_type, ''), publicNarrative(item.claim_instance_id, '')].filter(Boolean).join(' · ')));
        }
        if (asArray(chainRecord.publication_blockers).length) renderStringList(chainBody, 'Chain evidence qualification', chainRecord.publication_blockers, 'lie-ledger-chain-blockers');
        const list = append(chainBody, 'div', 'lie-ledger-proposition-list');
        propositionRecords.forEach(record => {
          visiblePropositions += 1;
          const details = append(list, 'details', 'lie-ledger-record');
          details.dataset.claimInstanceId = record.claim_instance_id || '';
          details.dataset.propositionId = record.proposition_id || '';
          details.dataset.truthAdjudication = String(record.truth_adjudication || '');
          details.dataset.knowledgeJudgment = String(record.public_knowledge_judgment || '');
          details.dataset.combinedAssessment = String(record.public_combined_assessment || '');
          details.dataset.publicationStatus = String(record.publication_status || '');
          details.dataset.actorRole = String(record.actor_role || '');
          details.dataset.relationType = String(record.relation_type || '');
          const summary = append(details, 'summary', 'lie-ledger-summary');
          const heading = append(summary, 'span', 'lie-ledger-summary-copy');
          append(heading, 'span', 'card-kicker', `${propositionStatusLabel(record.truth_adjudication)} · ${knowledgeJudgmentDisplay(record)}`);
          append(heading, 'strong', '', publicNarrative(record.proposition || record.claim, record.proposition_id));
          append(heading, 'small', '', `${publicNarrative(record.actor, 'Claimant unresolved')} · ${plainLabel(record.actor_role || record.relation_type, 'Relationship unresolved')}`);
          const body = append(details, 'article', 'record-card lie-ledger-detail');
          appendActorIdentities(body, context, [record.actor || 'Claimant unresolved']);
          addFactList(body, [
            ['Claim', publicNarrative(record.claim)],
            ['Testable proposition', publicNarrative(record.proposition)],
            ['Claimant / originator', publicNarrative(record.actor, 'Unresolved in the record')],
            ['Actor role', plainLabel(record.actor_role || record.relation_type, 'Not separately resolved')],
            ['Statement time', temporalText(record.statement_time)],
            ['Event time', temporalText(record.event_time)],
            ['Factual verdict', propositionStatusLabel(record.truth_adjudication)],
            ['Knowledge judgment', knowledgeJudgmentDisplay(record)],
            ['Combined ROOK assessment', record.public_combined_assessment || 'Not yet ROOK reassessed'],
            ['Proposition fidelity', plainLabel(record.proposition_fidelity, 'Unresolved')],
            ['Narrative function', firstText(record.narrative_function) ? publicNarrative(record.narrative_function) : null],
            ['Confidence', plainLabel(record.confidence, 'Unresolved')],
            ['Narrative family / chain', [record.narrative_family_id, record.chain_id].filter(Boolean).map(publicNarrative).join(' · ')],
            ['Publication qualification', record.publication_status === 'BLOCKED_EVIDENCE_COMPLETION' ? 'EVIDENCE COMPLETION REQUIRED' : plainLabel(record.publication_status, 'Public qualification not separately recorded')]
          ]);
          renderStringList(body, 'Observed facts', record.observed_facts, 'lie-ledger-observed-facts');
          if (record.analytic_inference) { const inference = append(body, 'section', 'lie-ledger-analysis-block rook-inference'); append(inference, 'h4', '', 'Why the evidence supports this finding'); append(inference, 'p', '', publicNarrative(record.analytic_inference)); }
          if (asArray(record.knowledge_indicators).length) {
            const indicatorBlock = append(body, 'section', 'lie-ledger-analysis-block knowledge-indicator-block'); append(indicatorBlock, 'h4', '', 'Knowledge indicators'); const indicatorList = append(indicatorBlock, 'ul', 'method-list');
            asArray(record.knowledge_indicators).forEach(indicator => append(indicatorList, 'li', '', [plainLabel(indicator.indicator || indicator.type, 'Indicator'), publicNarrative(indicator.summary || indicator.basis, ''), indicator.direction ? plainLabel(indicator.direction) : '', indicator.strength ? `Strength: ${plainLabel(indicator.strength)}` : ''].filter(Boolean).join(' · ')));
          }
          if (asArray(record.credible_alternatives).length) {
            const alternativeBlock = append(body, 'section', 'lie-ledger-analysis-block credible-alternative-block'); append(alternativeBlock, 'h4', '', 'Credible alternative'); const alternativeList = append(alternativeBlock, 'ul', 'method-list');
            asArray(record.credible_alternatives).forEach(alternative => append(alternativeList, 'li', '', [publicNarrative(alternative.alternative || alternative.basis || alternative), alternative.comparative_weight ? `Comparative weight: ${plainLabel(alternative.comparative_weight)}` : '', alternative.basis && alternative.alternative ? publicNarrative(alternative.basis) : ''].filter(Boolean).join(' · ')));
          }
          if (record.comparative_assessment) { const comparison = append(body, 'section', 'lie-ledger-analysis-block comparative-inference-block'); append(comparison, 'h4', '', 'Comparison with related claims'); append(comparison, 'p', '', publicNarrative(record.comparative_assessment)); }
          renderStringList(body, 'Falsifier / what would change the assessment', record.falsifier, 'lie-ledger-falsifier');
          const support = record.evidence_support && typeof record.evidence_support === 'object' ? record.evidence_support : {};
          Object.entries(evidenceComponentLabels).forEach(([key, label]) => {
            const refs = asArray(support[key]).filter(value => typeof value === 'string');
            if (!refs.length) return;
            const component = append(body, 'section', 'evidence-component');
            component.dataset.evidenceComponent = key;
            append(component, 'h4', '', label);
            component.append(EvidenceDrawer.create(context, { source_ids: refs }));
          });
          const componentRefs = new Set(Object.values(support).flatMap(value => asArray(value)).filter(value => typeof value === 'string'));
          const residualRefs = asArray(record.source_ids).filter(value => typeof value === 'string' && !componentRefs.has(value));
          if (residualRefs.length) { const residual = append(body, 'section', 'evidence-component'); residual.dataset.evidenceComponent = 'additional_source_context'; append(residual, 'h4', '', 'Additional source context'); residual.append(EvidenceDrawer.create(context, { source_ids: residualRefs })); }
        });
      });
      count.textContent = `${visiblePropositions.toLocaleString()} of ${propositions.length.toLocaleString()} claim instances shown in ${visibleChains.length.toLocaleString()} of ${ledgerChains.length.toLocaleString()} narrative / proposition chains`;
      if (!visibleChains.length) append(chainHost, 'p', 'empty-state', 'No narrative / proposition chains match these filters.');
    };
    search.addEventListener('input', renderLedger); [truth, knowledge, relation].forEach(control => control.addEventListener('change', renderLedger)); renderLedger();

    const familySection = addSection(frame.article, 'Recurring narrative families');
    append(familySection, 'p', 'section-note', 'Related public claims grouped by narrative and chronology.');
    const familyDetails = append(familySection, 'details', 'secondary-context narrative-family-directory'); append(familyDetails, 'summary', '', `Browse ${families.length.toLocaleString()} narrative families`);
    const familyList = append(familyDetails, 'div', 'record-list two-column-list'); families.forEach(record => { const card = addProvenanceCard(familyList, context, { kicker: plainLabel(record.status, 'Status recorded'), title: publicNarrative(record.claim_family), text: 'This family remains linked for cross-iteration reconstruction; its status is not promoted into a factual or knowledge finding.', item: record }); card.dataset.narrativeFamilyId = record.narrative_family_id; });

    const chainSection = addSection(frame.article, 'Legacy information-chain reconstruction');
    append(chainSection, 'p', 'section-note', 'These preserved chain records remain supporting context. The v2 narrative / proposition chain above is the primary public object and controls current proposition counting.');
    const chainDetails = append(chainSection, 'details', 'secondary-context information-chain-directory'); append(chainDetails, 'summary', '', `Browse ${chains.length.toLocaleString()} information chains`);
    const legacyChainList = append(chainDetails, 'div', 'record-list'); chains.forEach(record => { const chainRecords = asArray(record.records); const sources = [...new Set(chainRecords.flatMap(item => [item.source_id, ...asArray(item.later_evidence)]).filter(Boolean))]; const card = addProvenanceCard(legacyChainList, context, { kicker: `${chainRecords.length.toLocaleString()} linked record${chainRecords.length === 1 ? '' : 's'}`, title: publicNarrative(record.information_chain_id, 'Information chain'), text: chainRecords.length ? `${publicNarrative(chainRecords[0].exact_translated_claim || chainRecords[0].proposition, 'Original claim recorded')}${chainRecords[chainRecords.length - 1].subsequent_iranian_revision ? ` Later revision: ${publicNarrative(chainRecords[chainRecords.length - 1].subsequent_iranian_revision)}` : ''}` : 'No linked records are exposed in this chain.', item: { source_ids: sources } }); card.dataset.informationChainId = record.information_chain_id; });

    const reliabilitySection = addSection(frame.article, 'Descriptive source history');
    append(reliabilitySection, 'p', 'section-note', 'Reviewed claims and documented corrections.');
    const reliabilityDetails = append(reliabilitySection, 'details', 'secondary-context reliability-directory'); append(reliabilityDetails, 'summary', '', `Browse ${reliability.length.toLocaleString()} source and claimant histories`);
    const reliabilityList = append(reliabilityDetails, 'div', 'record-list two-column-list'); reliability.forEach(record => { const outcomes = Object.entries(record.proposition_outcomes || {}).map(([label, value]) => `${plainLabel(label)}: ${formatNumber(value)}`).join(' · '); const card = addProvenanceCard(reliabilityList, context, { kicker: plainLabel(record.subject_type, 'Recorded subject'), title: publicNarrative(record.display_name || record.subject_id_or_name), text: outcomes || 'No proposition outcomes recorded.', meta: `${formatNumber(record.correction_count)} corrections recorded · ${formatNumber(record.claim_count)} claims reviewed`, item: record }); card.dataset.reliabilityId = record.reliability_id; });

    const legacyClaims = modelData(context.model, 'analysis.information_war_claims');
    const legacySection = addSection(frame.article, 'Earlier curated narrative summaries');
    const legacyDetails = append(legacySection, 'details', 'secondary-context'); append(legacyDetails, 'summary', '', `Review ${asArray(legacyClaims).length.toLocaleString()} earlier narrative summaries preserved at the migration boundary`);
    const legacyList = append(legacyDetails, 'div', 'record-list'); asArray(legacyClaims).forEach((claim, claimIndex) => { const localSources = Object.fromEntries(asArray(claim.sources).map((source, sourceIndex) => [`INFO-${claimIndex}-${sourceIndex}`, source])); const card = addProvenanceCard(legacyList, context, { kicker: `${plainLabel(claim.verdict)} · ${publicNarrative(claim.date_window, 'Date window not established')}`, title: publicNarrative(claim.claim), text: publicNarrative(claim.assessment), meta: [claim.platform, claim.reach].filter(Boolean).map(value => publicNarrative(value)).join(' · '), item: { source_ids: Object.keys(localSources) }, localSources }); if (asArray(claim.status_tags).length) { const tags = append(card, 'div', 'tag-row'); claim.status_tags.forEach(tag => append(tags, 'span', '', plainLabel(tag))); } });
    const networks = modelData(context.model, 'analysis.influence_networks');
    const networkSection = addSection(frame.article, 'Observed amplification networks'); append(networkSection, 'p', 'section-note', 'Collected amplification activity by account, outlet and narrative.');
    const networkList = append(networkSection, 'div', 'record-list two-column-list'); asArray(networks.networks).forEach(network => addProvenanceCard(networkList, context, { title: publicNarrative(network.name), text: `${formatNumber(network.posts_approx)} approximate posts · at least ${formatNumber(network.views_min)} views · ${formatNumber(network.sampled_accounts)} sampled accounts`, meta: asArray(network.notes).map(note => publicNarrative(note)).filter(Boolean).join(' ') }));
    renderRelatedLinks(frame.article, context); return frame.article;
  }

  function sourceFamilyForProfile(profile) {
    const type = String(profile && profile.outlet_type || '').toUpperCase();
    const reporting = new Set(['NEWS_OUTLET', 'NEWS_AGENCY', 'WIRE_SERVICE', 'NEWSPAPER', 'BROADCASTER', 'PUBLIC_BROADCASTER', 'SPECIALIST_MARKET_NEWS', 'STATE_MEDIA', 'STATE_NEWS_AGENCY']);
    const official = new Set(['OFFICIAL_GOVERNMENT', 'OFFICIAL_MILITARY', 'INTERNATIONAL_ORGANIZATION', 'OFFICIAL_INSTITUTION', 'TECHNICAL_GOVERNMENT']);
    const research = new Set(['THINK_TANK', 'RESEARCH_INSTITUTE', 'ACADEMIC', 'COMMERCIAL_DATA_PROVIDER', 'SATELLITE_PROVIDER', 'SHIPPING_DATA_PROVIDER', 'MARKET_DATA_PROVIDER']);
    const political = new Set(['ADVOCACY_ORGANIZATION', 'POLITICAL_MEDIA', 'POLITICAL_NEWS_COMMENTARY', 'COMMENTARY_CREATOR', 'SOCIAL_ACCOUNT']);
    if (reporting.has(type)) return 'Reporting'; if (official.has(type)) return 'Official & primary sources'; if (research.has(type)) return 'Research & technical data'; if (political.has(type)) return 'Political, advocacy & social sources'; return 'Other / not classified';
  }

  function sourceRatingContext(profile) {
    const ground = profile && profile.ground_news || {}; const status = String(ground.status || '').toUpperCase();
    if (status === 'RATED') {
      const bias = firstText(ground.bias_bucket_3, ground.bias_raw); const factuality = firstText(ground.factuality); return ['Ground News', bias && `Bias: ${plainLabel(bias)}`, factuality && `Factuality: ${publicNarrative(factuality)}`].filter(Boolean).join(' · ');
    }
    if (status === 'NOT_APPLICABLE') return 'Ground News: not applicable to this source type';
    if (status === 'NOT_RATED') return 'Ground News: no external rating available';
    return null;
  }

  function WebOfLiesPage(context) {
    const frame = pageFrame(context, 'Follow the propagation network, not just the headline. Web of Lies compiles proven Bullshitter patterns and the accounts that carry those claims outward.');
    const data = modelData(context.model, 'analysis.web_of_lies') || {};
    const profiles = asArray(data.source_profiles);
    const incidents = asArray(data.source_behavior_incidents);
    const amplificationObservations = asArray(data.amplification_observations);
    const families = asArray(data.claim_families);
    const events = asArray(data.information_events);
    const relationships = asArray(data.relationships);
    const graph = data.propagation_graph || { nodes: [], edges: [], summary: {} };
    const graphNodes = asArray(graph.nodes);
    const graphEdges = asArray(graph.edges);
    const profileById = new Map(profiles.map(profile => [profile.source_id, profile]));
    const qualifyingEventById = new Map([
      ...events.map(event => [event.event_id, event]),
      ...incidents.map(incident => [incident.incident_id, incident])
    ]);
    const graphNodeById = new Map(graphNodes.map(node => [node.node_id, node]));
    const graphEdgeById = new Map(graphEdges.map(edge => [edge.edge_id, edge]));
    const amplificationObservationById = new Map(amplificationObservations.map(row => [row.observation_id, row]));
    const familyById = new Map(families.map(family => [family.claim_family_id, family]));

    const nodeFlagAsset = node => {
      const code = String(node && node.country_code || '').trim().toUpperCase();
      if (!code || !context.services || !context.services.actorIdentity || typeof context.services.actorIdentity.flagFor !== 'function') return null;
      return context.services.actorIdentity.flagFor(code) || null;
    };
    const nodeMarkers = node => {
      const markers = [];
      if (node && node.authenticity_class === 'CONFIRMED_BOT') markers.push('🤖');
      if (asArray(node && node.award_codes).includes('BULLSHITTER')) markers.push('💩');
      if (asArray(node && node.node_roles).includes('AMPLIFIER')) markers.push('📣');
      return markers;
    };
    const nodeName = node => publicNarrative(node && node.display_name, 'Unknown source');
    const nodeRoleLabel = node => {
      const name = nodeName(node);
      const roles = [];
      if (asArray(node && node.award_codes).includes('BULLSHITTER') || node && node.node_type === 'BULLSHITTER') roles.push('Bullshitter');
      if (asArray(node && node.node_roles).includes('AMPLIFIER') || node && node.node_type === 'MEGAPHONE') roles.push('Amplifier');
      return roles.length ? `${name} · ${roles.join(' + ')}` : name;
    };
    const nodeLabel = node => [...nodeMarkers(node), nodeName(node)].filter(Boolean).join(' ');
    const actorDossierRequested = context.route.params.dossier === 'actor';
    const actorDossierNode = actorDossierRequested ? graphNodeById.get(context.route.params.source) : null;
    if (actorDossierRequested && (!actorDossierNode || actorDossierNode.node_type !== 'BULLSHITTER')) {
      throw new Error(`Requested Web of Lies actor dossier was not found: ${context.route.params.source || ''}`);
    }
    const appendNodeIdentity = (host, node, tagName = 'span', className = 'wol-node-identity') => {
      const wrapper = append(host, tagName, className);
      const asset = nodeFlagAsset(node);
      if (asset) {
        const flag = append(wrapper, 'img', 'wol-node-flag');
        flag.src = asset.path;
        flag.alt = `${publicNarrative(asset.label, node.country_region || 'Country')} flag`;
        flag.width = 28;
        flag.height = 20;
        flag.decoding = 'async';
      }
      const markers = nodeMarkers(node);
      if (markers.length) append(wrapper, 'span', 'wol-node-markers', markers.join(' '));
      append(wrapper, 'span', 'wol-node-identity-label', nodeRoleLabel(node));
      return wrapper;
    };
    const safeExternalHref = value => {
      try {
        const url = new URL(String(value || ''), context.windowObject && context.windowObject.location ? context.windowObject.location.href : 'https://ejronin.github.io/ISR/');
        return url.protocol === 'https:' ? url.href : '';
      } catch (_) {
        return '';
      }
    };
    const appendReceipts = (parent, receipts, emptyText = 'No public link is available for this connection.') => {
      const usable = asArray(receipts).map(receipt => ({ receipt, href: safeExternalHref(receipt && (receipt.url || receipt.archive_url)) }))
        .filter(row => row.href);
      if (!usable.length) {
        append(parent, 'p', 'section-note', emptyText);
        return;
      }
      const list = append(parent, 'ul', 'source-link-list wol-receipt-list');
      usable.forEach(({ receipt, href }, index) => {
        const item = append(list, 'li');
        let hostLabel = '';
        try {
          hostLabel = new URL(href).hostname.replace(/^www\./, '');
        } catch (_) {}
        const link = append(item, 'a', '', publicNarrative(
          receipt.display_name || receipt.account_handle || hostLabel,
          `Source ${index + 1}`
        ));
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const meta = [receipt.surface, receipt.published_at].filter(Boolean).map(value => plainLabel(value)).join(' · ');
        if (meta) append(item, 'small', '', meta);
      });
    };


    const awardEvidenceForNode = nodeId => {
      const profile = profileById.get(nodeId) || {};
      const awards = asArray(profile.source_awards).filter(award => award.award_code === 'BULLSHITTER');
      const evidenceIds = new Set(awards.flatMap(award => asArray(
        award.documented_incident_ids && award.documented_incident_ids.length
          ? award.documented_incident_ids
          : award.qualifying_incident_ids
      )));
      const sourceIncidents = [];
      const amplificationEvidence = [];
      evidenceIds.forEach(evidenceId => {
        const incident = qualifyingEventById.get(evidenceId);
        if (incident && incident.source_id === nodeId) sourceIncidents.push(incident);
        const observation = amplificationObservationById.get(evidenceId);
        if (observation && observation.amplifier_source_id === nodeId) amplificationEvidence.push(observation);
      });
      sourceIncidents.sort((a, b) => String(a.published_at || a.first_observed_at || '').localeCompare(String(b.published_at || b.first_observed_at || '')));
      amplificationEvidence.sort((a, b) => String(a.observed_at || '').localeCompare(String(b.observed_at || '')));
      return {
        profile,
        awards,
        roleFailures: asArray(profile.role_failure_appellations),
        roleFailureEvidence: asArray(profile.role_failure_evidence)
          .filter(row => String(row.qualification_status || '') === 'QUALIFIED_ROLE_FAILURE_EVIDENCE')
          .sort((a, b) => String(a.published_at || a.first_observed_at || '').localeCompare(String(b.published_at || b.first_observed_at || ''))),
        sourceIncidents,
        amplificationEvidence
      };
    };

    const incidentClaimText = incident => publicNarrative(
      incident && (incident.statement_identity || incident.exact_statement || incident.translated_statement),
      'Statement text unavailable'
    );

    const incidentFactText = incident => {
      const review = incident && incident.evidentiary_support_review || {};
      return publicNarrative(
        incident && incident.public_bullshit_summary,
        publicNarrative(review.claimant_basis_note, 'The documented evidence did not support the claim as published.')
      );
    };

    const incidentConductText = incident => {
      const eventType = String(incident && incident.event_type || '').toUpperCase();
      const correction = String(incident && incident.correction_state || '').toUpperCase();
      const findings = new Set(asArray(incident && incident.behavior_findings).map(value => String(value).toUpperCase()));
      const tags = new Set(asArray(incident && incident.role_failure_tags).map(value => String(value).toUpperCase()));
      const review = incident && incident.evidentiary_support_review || {};
      const basisStatus = String(review.claimant_basis_status || '').toUpperCase();

      if (eventType === 'REPEAT_AFTER_CORRECTION' || correction === 'REPEAT_AFTER_CORRECTION') {
        return 'They repeated the claim after the record already contained a correction or contrary evidence.';
      }
      if (eventType === 'NARRATIVE_MUTATION' || findings.has('NARRATIVE_MUTATION_OFFENDER')) {
        return 'They changed the underlying record into a materially different factual story.';
      }
      if (findings.has('NEWS_GRIFT')) {
        return 'This publication is part of WOL’s established pattern of repeated unsupported or materially distorted sensational news packaging tied to a monetized publishing operation.';
      }
      if (tags.has('JOURNALISTIC_VERIFICATION_FAILURE') && tags.has('SENSATIONALIZED_PRESENTATION')) {
        return 'They published a sensational version that failed basic verification against the contemporaneous record.';
      }
      if (tags.has('ANALYSIS_BRIDGE_FAILURE')) {
        return 'They presented an analytical leap as fact without evidence for the bridge they asserted.';
      }
      if (basisStatus === 'CIRCULAR') {
        return 'They used circular sourcing as if it were independent support.';
      }
      if (basisStatus === 'SELF_SEALING') {
        return 'They used a self-sealing claim instead of independently testable evidence.';
      }
      if (basisStatus === 'ASSERTION_ONLY' || basisStatus === 'NONE_PROVIDED') {
        return 'They published the claim as fact without an established factual basis.';
      }
      if (basisStatus === 'DOES_NOT_SUPPORT_ASSERTION') {
        return 'The documented basis did not support the version of events they published.';
      }
      return 'They published a factual version of events that the documented record did not establish.';
    };

    const roleFailureExplanation = (profile, appellation) => {
      const name = publicNarrative(profile && profile.display_name, 'This source');
      const code = String(appellation && appellation.appellation_code || '').toUpperCase();
      if (code === 'FAKE_ANALYST') {
        return `${name} calls their work analysis. WOL rates the documented pattern as Fake analyst.`;
      }
      if (code === 'YELLOW_JOURNALISM') {
        return `${name} calls their work journalism. WOL rates the documented pattern as Yellow journalism.`;
      }
      if (code === 'FAKE_HISTORIAN') {
        return `${name} claims to be a historian. WOL applies the Fake historian label because the videos repeatedly present historical accounts as fact that conflict with well-documented history. The record below shows the errors: wrong events, wrong offices, wrong chronology, and materially distorted historical context.`;
      }
      const role = plainLabel(appellation && appellation.claimed_role, 'claimed role').toLowerCase();
      const label = publicNarrative(appellation && appellation.public_label, plainLabel(code, 'this label'));
      return `${name} claims a ${role} role. WOL rates the documented pattern as ${label}.`;
    };

    const incidentLabelTags = (profile, incidentId, extra = []) => {
      const tags = ['Bullshitter'];
      asArray(profile && profile.role_failure_appellations).forEach(appellation => {
        if (asArray(appellation.basis_incident_ids).includes(incidentId)) {
          const label = publicNarrative(appellation.public_label, plainLabel(appellation.appellation_code, ''));
          if (label) tags.push(label);
        }
      });
      const grift = profile && profile.grift_pattern_review || {};
      if (
        String(grift.status || '') === 'INCIDENT_GATED_PATTERN_ESTABLISHED'
        && asArray(grift.basis_incident_ids).includes(incidentId)
      ) {
        tags.push(plainLabel(grift.class_code, 'News grift'));
      }
      extra.forEach(label => {
        if (label) tags.push(label);
      });
      return [...new Set(tags)];
    };

    const appendIncidentTags = (parent, tags) => {
      const row = append(parent, 'div', 'wol-incident-tags');
      tags.forEach(tag => append(row, 'span', 'wol-incident-tag', tag));
      return row;
    };

    const bullshitterExplanation = (profile, award, sourceIncidents, amplificationEvidence) => {
      const name = publicNarrative(profile && profile.display_name, 'This source');
      const count = sourceIncidents.length + amplificationEvidence.length;
      const route = String(award && award.qualification_route || '').toUpperCase();
      if (route === 'NETWORK_ASSISTED_AMPLIFICATION') {
        return `${name} earned Bullshitter because WOL documented a repeated pattern of publishing or adopting already-qualified bullshit from multiple upstream WOL sources. The ${count} qualifying publication${count === 1 ? '' : 's'} in this award record are listed below.`;
      }
      return `${name} earned Bullshitter because WOL documented a repeated pattern of false, materially misleading, or unsupported factual publishing—not a one-off mistake. The ${count} qualifying incident${count === 1 ? '' : 's'} in this award record are listed below.`;
    };

    const roleFailureEvidenceForAppellation = (profile, appellation) => {
      const basisIds = new Set(asArray(appellation && appellation.basis_incident_ids));
      return asArray(profile && profile.role_failure_evidence)
        .filter(row => (
          String(row.qualification_status || '') === 'QUALIFIED_ROLE_FAILURE_EVIDENCE'
          && basisIds.has(row.incident_id || row.event_id)
        ))
        .sort((a, b) => String(a.published_at || a.first_observed_at || '').localeCompare(String(b.published_at || b.first_observed_at || '')));
    };

    const historianFailureLabel = value => {
      const code = String(value || '').toUpperCase();
      return ({
        HISTORICAL_FACT_ERROR: 'Historical fact error',
        MATERIAL_HISTORICAL_OMISSION: 'Material historical omission',
        HISTORICAL_CONTEXT_DISTORTION: 'Historical context distortion',
        FALSE_HISTORICAL_CAUSATION: 'False historical causation',
        ANACHRONISTIC_PRESENTATION: 'Anachronistic presentation'
      })[code] || plainLabel(value, '');
    };

    const roleFailureEvidenceTags = (appellation, record) => {
      const review = record && record.historical_verification_review || {};
      const label = publicNarrative(
        appellation && appellation.public_label,
        plainLabel(appellation && appellation.appellation_code, 'Role failure')
      );
      const failure = historianFailureLabel(review.failure_type);
      return [...new Set([label, failure].filter(Boolean))];
    };

    const appendRoleFailureEvidenceCard = (parent, appellation, record) => {
      const review = record.historical_verification_review || {};
      const support = record.evidentiary_support_review || {};
      const card = append(parent, 'details', 'record-card wol-role-evidence-card');
      const summary = append(card, 'summary', 'wol-role-evidence-summary');
      append(summary, 'span', 'card-kicker', record.published_at || record.first_observed_at || 'Date not recorded');
      append(summary, 'strong', '', publicNarrative(review.exact_proposition, incidentClaimText(record)));
      appendIncidentTags(summary, roleFailureEvidenceTags(appellation, record));

      const body = append(card, 'div', 'wol-role-evidence-body');
      const claim = append(body, 'section', 'wol-evidence-explainer wol-evidence-claim');
      append(claim, 'strong', '', 'Claim');
      append(claim, 'p', '', publicNarrative(review.exact_proposition, incidentClaimText(record)));

      const fact = append(body, 'section', 'wol-evidence-explainer wol-evidence-fact');
      append(fact, 'strong', '', 'Fact');
      append(fact, 'p', '', publicNarrative(review.finding, incidentFactText(record)));

      const checked = append(body, 'section', 'wol-evidence-explainer wol-evidence-check');
      append(checked, 'strong', '', 'How we checked');
      append(checked, 'p', '', publicNarrative(
        support.search_scope,
        'We compared the source-recovered historical claim with reliable historical records.'
      ));
      if (support.checked_at) append(checked, 'small', '', `Checked: ${plainLabel(support.checked_at)}`);
      append(checked, 'span', 'wol-evidence-sources-label', 'Sources used');
      appendReceipts(checked, record.public_receipts, 'No public source link is available for this history check.');
      return card;
    };

    const appendRoleFailureEvidenceSection = (host, profile, appellation) => {
      const records = roleFailureEvidenceForAppellation(profile, appellation);
      if (!records.length) return null;
      const label = publicNarrative(
        appellation.public_label,
        plainLabel(appellation.appellation_code, 'this title')
      );
      const section = append(host, 'section', 'wol-role-failure-evidence');
      append(section, 'h4', '', `Why ${label}`);
      append(section, 'p', 'section-note', `${records.length} source-recovered historical failure${records.length === 1 ? '' : 's'} support this title. These checks are separate from the Bullshitter award count below.`);

      const list = append(section, 'ul', 'wol-role-failure-list');
      records.forEach(record => {
        const review = record.historical_verification_review || {};
        const item = append(list, 'li');
        append(item, 'strong', '', publicNarrative(review.exact_proposition, incidentClaimText(record)));
        appendIncidentTags(item, roleFailureEvidenceTags(appellation, record));
        append(item, 'span', '', publicNarrative(
          record.public_bullshit_summary,
          publicNarrative(review.finding, '')
        ));
      });

      const details = append(section, 'div', 'wol-role-evidence-list');
      append(details, 'h5', '', 'Claim-by-claim evidence');
      append(details, 'p', 'section-note', 'Open any claim for the corrected historical record and the sources used.');
      records.forEach(record => appendRoleFailureEvidenceCard(details, appellation, record));
      return section;
    };

    const appendAwardIncidentCard = (parent, profile, incident) => {
      const card = append(parent, 'details', 'record-card wol-award-evidence-card');
      const summary = append(card, 'summary', 'wol-award-evidence-summary');
      append(summary, 'span', 'card-kicker', incident.published_at || incident.first_observed_at || 'Date not recorded');
      append(summary, 'strong', '', incidentClaimText(incident));
      appendIncidentTags(summary, incidentLabelTags(profile, incident.incident_id || incident.event_id));
      const body = append(card, 'div', 'wol-award-evidence-body');

      const claim = append(body, 'section', 'wol-evidence-explainer wol-evidence-claim');
      append(claim, 'strong', '', 'Claim');
      append(claim, 'p', '', incidentClaimText(incident));

      const fact = append(body, 'section', 'wol-evidence-explainer wol-evidence-fact');
      append(fact, 'strong', '', 'Fact');
      append(fact, 'p', '', incidentFactText(incident));

      const conduct = append(body, 'section', 'wol-evidence-explainer wol-evidence-conduct');
      append(conduct, 'strong', '', 'What this record establishes');
      append(conduct, 'p', '', incidentConductText(incident));

      const review = incident.evidentiary_support_review || {};
      const checked = append(body, 'section', 'wol-evidence-explainer wol-evidence-check');
      append(checked, 'strong', '', 'How we checked');
      append(checked, 'p', '', publicNarrative(
        review.search_scope,
        'We compared the published claim with the contemporaneous record and the public sources preserved below.'
      ));
      if (review.checked_at) append(checked, 'small', '', `Checked: ${plainLabel(review.checked_at)}`);
      append(checked, 'span', 'wol-evidence-sources-label', 'Sources used');
      appendReceipts(checked, incident.public_receipts, 'No public source link is available for this publication.');
      return card;
    };

    const appendAmplificationAwardCard = (parent, profile, observation) => {
      const upstream = qualifyingEventById.get(observation.bullshitter_event_id);
      const upstreamNode = graphNodeById.get(observation.bullshitter_source_id);
      const card = append(parent, 'details', 'record-card wol-award-evidence-card wol-amplification-award-card');
      const summary = append(card, 'summary', 'wol-award-evidence-summary');
      append(summary, 'span', 'card-kicker', observation.observed_at || 'Observation date not recorded');
      append(summary, 'strong', '', incidentClaimText(upstream));
      appendIncidentTags(summary, incidentLabelTags(profile, observation.observation_id, ['Amplification']));
      const body = append(card, 'div', 'wol-award-evidence-body');

      const claim = append(body, 'section', 'wol-evidence-explainer wol-evidence-claim');
      append(claim, 'strong', '', 'Claim');
      append(claim, 'p', '', `${nodeName(upstreamNode || { display_name: observation.bullshitter_source_id || 'An upstream source' })}: ${incidentClaimText(upstream)}`);

      const fact = append(body, 'section', 'wol-evidence-explainer wol-evidence-fact');
      append(fact, 'strong', '', 'Fact');
      append(fact, 'p', '', incidentFactText(upstream));

      const conduct = append(body, 'section', 'wol-evidence-explainer wol-evidence-conduct');
      append(conduct, 'strong', '', 'What this record establishes');
      append(conduct, 'p', '', 'This source republished or adopted an already-qualified bullshit claim as factual. The publication itself is the conduct that counted.');

      const checked = append(body, 'section', 'wol-evidence-explainer wol-evidence-check');
      append(checked, 'strong', '', 'How we checked');
      append(checked, 'p', '', 'We matched this publication to the already-qualified upstream claim and preserved the publication receipt showing who carried it, where, and when.');
      append(checked, 'span', 'wol-evidence-sources-label', 'Sources used');
      appendReceipts(checked, observation.public_receipts, 'No public source link is available for this amplification.');
      return card;
    };

    const appendAwardEvidenceBlocks = (host, nodeId) => {
      const evidence = awardEvidenceForNode(nodeId);
      const { profile, awards, roleFailures, roleFailureEvidence, sourceIncidents, amplificationEvidence } = evidence;
      const titleBlock = append(host, 'section', 'wol-earned-titles');
      append(titleBlock, 'h4', '', 'Award and earned titles');
      const titleList = append(titleBlock, 'div', 'wol-earned-title-list');
      const titles = [
        ...awards.map(award => publicNarrative(award.public_label, 'Bullshitter')),
        ...roleFailures.map(row => publicNarrative(row.public_label, '')).filter(Boolean)
      ];
      titles.forEach(title => append(titleList, 'span', 'wol-earned-title', title));
      if (!titles.length) append(titleBlock, 'p', 'section-note', 'No WOL award or adverse role-failure title is attached to this source.');

      awards.forEach(award => {
        const block = append(titleBlock, 'article', 'scope-note wol-award-summary');
        append(block, 'strong', '', publicNarrative(award.public_label, 'Bullshitter'));
        append(block, 'p', '', bullshitterExplanation(profile, award, sourceIncidents, amplificationEvidence));
      });

      roleFailures.forEach(appellation => {
        const block = append(titleBlock, 'article', 'record-card wol-role-failure-card');
        append(block, 'h5', '', publicNarrative(appellation.public_label, plainLabel(appellation.appellation_code)));
        append(block, 'p', '', roleFailureExplanation(profile, appellation));
        const roleOnlyEvidence = roleFailureEvidenceForAppellation(profile, appellation);
        append(block, 'small', 'section-note', roleOnlyEvidence.length
          ? `The ${roleOnlyEvidence.length} source-recovered checks below are the evidence behind this title.`
          : 'The incident ledger below is the evidence behind this label.');
        appendReceipts(block, appellation.claimed_role_receipts, 'No public role receipt is available for this title.');
      });

      if (roleFailureEvidence.length) {
        roleFailures.forEach(appellation => appendRoleFailureEvidenceSection(host, profile, appellation));
      }

      const grift = profile.grift_pattern_review || {};
      if (String(grift.status || '') === 'INCIDENT_GATED_PATTERN_ESTABLISHED' && grift.pattern_summary) {
        const pattern = append(host, 'section', 'scope-note wol-pattern-finding');
        append(pattern, 'strong', '', 'Established pattern');
        append(pattern, 'p', '', publicNarrative(grift.pattern_summary, ''));
        const linkage = grift.same_publication_linkage || {};
        if (linkage.significance) append(pattern, 'p', 'section-note', publicNarrative(linkage.significance, ''));
      }

      const bullshitBlock = append(host, 'section', 'wol-bullshit-ledger');
      append(bullshitBlock, 'h4', '', 'What was bullshit');
      append(bullshitBlock, 'p', 'section-note', `${sourceIncidents.length + amplificationEvidence.length} documented qualifying publication${sourceIncidents.length + amplificationEvidence.length === 1 ? '' : 's'} in this award record.`);
      const bullshitList = append(bullshitBlock, 'ul', 'wol-bullshit-list');
      sourceIncidents.forEach(incident => {
        const item = append(bullshitList, 'li');
        append(item, 'strong', '', incidentClaimText(incident));
        appendIncidentTags(item, incidentLabelTags(profile, incident.incident_id || incident.event_id));
        const summary = incidentFactText(incident);
        if (summary) append(item, 'span', '', summary);
      });
      amplificationEvidence.forEach(observation => {
        const upstream = qualifyingEventById.get(observation.bullshitter_event_id);
        const item = append(bullshitList, 'li');
        append(item, 'strong', '', incidentClaimText(upstream));
        appendIncidentTags(item, incidentLabelTags(profile, observation.observation_id, ['Amplification']));
        append(item, 'span', '', 'Republished or adopted as factual by this source.');
      });
      if (!sourceIncidents.length && !amplificationEvidence.length) {
        append(bullshitBlock, 'p', 'section-note', 'No public incident detail is available for this award route.');
      }

      const evidenceBlock = append(host, 'section', 'wol-award-evidence-list');
      append(evidenceBlock, 'h4', '', 'What the evidence actually supports');
      append(evidenceBlock, 'p', 'section-note', 'Open any claim for the fact check, what the record establishes about the publication, and the sources used.');
      sourceIncidents.forEach(incident => appendAwardIncidentCard(evidenceBlock, profile, incident));
      amplificationEvidence.forEach(observation => appendAmplificationAwardCard(evidenceBlock, profile, observation));
      return evidence;
    };

    if (actorDossierNode) {
      frame.article.classList.add('guide-wol-dossier');
      frame.article.dataset.dossierSource = actorDossierNode.node_id;
      const header = frame.article.querySelector('.page-intro');
      const breadcrumb = element(context.documentObject, 'nav', 'dossier-breadcrumb');
      breadcrumb.setAttribute('aria-label', 'Breadcrumb');
      const intelligence = append(breadcrumb, 'a', '', 'Intelligence');
      intelligence.href = routeHref('evidence.claims');
      append(breadcrumb, 'span', 'dossier-breadcrumb-separator', '›');
      const parent = append(breadcrumb, 'a', '', 'Web of Lies');
      parent.href = routeHref('evidence.web_of_lies');
      append(breadcrumb, 'span', 'dossier-breadcrumb-separator', '›');
      const current = append(breadcrumb, 'span', 'dossier-breadcrumb-current', nodeName(actorDossierNode));
      current.setAttribute('aria-current', 'page');
      const dossierHeading = header?.querySelector('h1');
      if (dossierHeading) dossierHeading.textContent = nodeName(actorDossierNode);
      header?.prepend(breadcrumb);
    }

    const companionNav = append(frame.article, 'nav', 'forensic-companion-nav');
    companionNav.setAttribute('aria-label', 'Lie Ledger and Web of Lies');
    const ledgerLink = append(companionNav, 'a', 'forensic-companion-link', 'Lie Ledger');
    ledgerLink.href = routeHref('evidence.information');
    const wolCurrent = append(companionNav, 'span', 'forensic-companion-link is-current', 'Web of Lies');
    wolCurrent.setAttribute('aria-current', 'page');

    const intro = addSection(frame.article, 'Web of Lies network', 'content-section wol-method');
    append(intro, 'p', 'lead-copy', 'This network shows who published a documented false or materially misleading claim and who carried it outward. Follow the arrows, select a person or outlet, and open the receipts behind each connection.');

    const graphSection = addSection(frame.article, 'Explore the connection web', 'content-section wol-network');
    const summary = graph.summary || {};
    append(graphSection, 'p', 'section-note',
      `${formatNumber(summary.bullshitter_nodes || 0)} Bullshitter source${Number(summary.bullshitter_nodes || 0) === 1 ? '' : 's'} · ` +
      `${formatNumber(summary.megaphone_nodes || 0)} amplifier${Number(summary.megaphone_nodes || 0) === 1 ? '' : 's'} · ` +
      `${formatNumber(summary.amplification_edges || 0)} documented connection${Number(summary.amplification_edges || 0) === 1 ? '' : 's'} · ` +
      `${formatNumber(summary.cross_bullshitter_megaphones || 0)} account${Number(summary.cross_bullshitter_megaphones || 0) === 1 ? '' : 's'} connected to multiple Bullshitter sources.`
    );

    const legend = append(graphSection, 'div', 'wol-graph-legend');
    [
      ['💩 Bullshitter', 'Source earned the Bullshitter award from its own documented publications.'],
      ['📣 Amplifier', 'Account carried one of those documented claims outward.'],
      ['→ Connection', 'Arrow direction shows the documented path from source to amplifier.'],
      ['Country flag', 'Shown only when that identity or affiliation is supported by the record.'],
      ['🤖 Bot', 'Shown only when bot status is confirmed.']
    ].forEach(([label, note]) => {
      const item = append(legend, 'span', 'wol-legend-item');
      append(item, 'strong', '', label);
      append(item, 'small', '', note);
    });

    const semanticLegend = append(graphSection, 'div', 'wol-semantic-legend');
    [
      ['BULLSHITTER', 'Accepted WOL node class'],
      ['MEGAPHONE', 'Accepted WOL node class'],
      ['AMPLIFIES_BULLSHIT', 'Accepted directed relationship'],
      ['SELF_AMPLIFICATION / EXTERNAL_AMPLIFICATION', 'Accepted amplification scope']
    ].forEach(([term, meaning]) => {
      const item = append(semanticLegend, 'span', 'wol-semantic-item');
      append(item, 'strong', '', term);
      append(item, 'small', '', meaning);
    });
    append(graphSection, 'p', 'section-note wol-graph-tip', 'Choose a person or outlet to inspect its observed connections and source receipts.');
    const graphControls = append(graphSection, 'div', 'wol-graph-controls');
    const pickerLabel = append(graphControls, 'label', '', 'Find a person or outlet');
    const picker = append(pickerLabel, 'select', 'wol-node-picker');
    append(picker, 'option', '', 'Whole network').value = '';
    graphNodes.slice().sort((a, b) => nodeLabel(a).localeCompare(nodeLabel(b))).forEach(node => {
      const option = append(picker, 'option', '', nodeLabel(node));
      option.value = node.node_id;
    });
    const reset = append(graphControls, 'button', 'action wol-graph-reset', 'Clear selection');
    reset.type = 'button';
    reset.hidden = true;
    const modeControls = append(graphSection, 'div', 'wol-mode-controls');
    modeControls.setAttribute('role', 'group');
    modeControls.setAttribute('aria-label', 'Network reader mode');
    let applyGraphMode = () => {};
    const modeButtons = new Map();
    [['full', 'FULL NETWORK'], ['direct', 'DIRECT CONNECTIONS'], ['trace', 'TRACE PROPAGATION']].forEach(([mode, label]) => {
      const button = append(modeControls, 'button', 'wol-mode-button', label);
      button.type = 'button';
      button.dataset.wolMode = mode;
      button.addEventListener('click', () => applyGraphMode(mode));
      modeButtons.set(mode, button);
    });
    const fitGraphButton = append(modeControls, 'button', 'wol-mode-button', 'FIT');
    fitGraphButton.type = 'button';
    const zoomGraphButton = append(modeControls, 'button', 'wol-mode-button', 'ZOOM');
    zoomGraphButton.type = 'button';
    zoomGraphButton.setAttribute('aria-pressed', 'false');

    const workspace = append(graphSection, 'div', 'wol-graph-workspace');
    const graphColumn = append(workspace, 'div', 'wol-graph-column');
    const graphHost = append(graphColumn, 'div', 'wol-cytoscape-host');
    graphHost.setAttribute('role', 'group');
    graphHost.setAttribute('aria-label', 'Interactive Web of Lies connection network');
    const graphStatus = append(graphColumn, 'p', 'section-note wol-graph-status');
    graphStatus.setAttribute('aria-live', 'polite');
    const mobileTrace = append(graphColumn, 'div', 'wol-mobile-trace');
    mobileTrace.hidden = true;
    append(mobileTrace, 'h3', '', 'Propagation trace');
    const mobileTraceList = append(mobileTrace, 'ol', 'wol-mobile-trace-list');

    const detailSection = append(workspace, 'aside', 'wol-node-detail');
    append(detailSection, 'h3', '', 'Selection details');
    const dossierAction = append(detailSection, 'a', 'inline-route-link wol-dossier-link', 'Open dossier');
    dossierAction.hidden = true;
    const detailHost = append(detailSection, 'div', 'wol-node-detail-host');

    const adjacencyFor = nodeId => {
      const ids = new Set();
      graphEdges.forEach(edge => {
        if (edge.from_node_id === nodeId) ids.add(edge.to_node_id);
        if (edge.to_node_id === nodeId) ids.add(edge.from_node_id);
      });
      return ids;
    };
    const edgeDisplayLabel = edge => {
      const count = Number(edge && edge.amplified_claim_count || 1);
      if (edge && edge.amplification_scope === 'SELF_AMPLIFICATION') {
        return count > 1 ? `Reposted own claims · ${count}` : 'Reposted own claim';
      }
      return count > 1 ? `Carried ${count} claims` : 'Carried claim';
    };
    const cytoscapeElements = () => [
      ...graphNodes.map(node => ({
        group: 'nodes',
        data: {
          id: node.node_id,
          node_type: node.node_type,
          label: nodeLabel(node),
          display_name: node.display_name,
          bullshitter_source_count: Number(node.bullshitter_source_count || 0),
          authenticity_class: node.authenticity_class || 'UNKNOWN',
          country_code: node.country_code || '',
          ...(nodeFlagAsset(node) ? { flag_path: nodeFlagAsset(node).path } : {})
        }
      })),
      ...graphEdges.map(edge => ({
        group: 'edges',
        data: {
          id: edge.edge_id,
          source: edge.from_node_id,
          target: edge.to_node_id,
          edge_label: edgeDisplayLabel(edge),
          relationship_type: edge.relationship_type || '',
          amplification_scope: edge.amplification_scope || '',
          amplified_claim_count: Number(edge.amplified_claim_count || 1)
        }
      }))
    ];

    const renderDetail = nodeId => {
      detailHost.replaceChildren();
      if (!nodeId || !graphNodeById.has(nodeId)) {
        detailSection.dataset.selectionState = 'empty';
        dossierAction.hidden = true;
        dossierAction.removeAttribute('href');
        const prompt = append(detailHost, 'aside', 'scope-note wol-node-prompt');
        append(prompt, 'strong', '', 'Select a person, outlet, or connection');
        append(prompt, 'p', '', 'Choose from the picker or click the graph. The network will isolate that path and show the supporting receipts here.');
        return;
      }
      detailSection.dataset.selectionState = 'node';
      const node = graphNodeById.get(nodeId);
      dossierAction.hidden = actorDossierRequested || node.node_type !== 'BULLSHITTER';
      dossierAction.href = node.node_type === 'BULLSHITTER'
        ? routeHref('evidence.web_of_lies', { dossier: 'actor', source: nodeId })
        : '';
      const heading = append(detailHost, 'div', 'wol-selected-heading');
      append(heading, 'p', 'card-kicker', node.node_type === 'BULLSHITTER' ? 'BULLSHITTER AWARDEE' : 'AMPLIFIER');
      appendNodeIdentity(heading, node, 'h3', 'wol-node-identity wol-selected-node-identity');
      addFactList(heading, [
        ['Country', publicNarrative(node.country_region, nodeFlagAsset(node)?.label || 'Not established')],
        ['Platform', publicNarrative(node.primary_platform, 'Not established')],
        ['Account type', plainLabel(node.authenticity_class, 'Unknown')],
        ['Direct connections', formatNumber(adjacencyFor(nodeId).size)]
      ]);
      if (node.node_type === 'BULLSHITTER') {
        appendAwardEvidenceBlocks(detailHost, nodeId);

        const outgoing = graphEdges.filter(edge => edge.from_node_id === nodeId);
        const ampBlock = append(detailHost, 'div', 'wol-selected-megaphones');
        append(ampBlock, 'h4', '', `Amplifiers (${outgoing.length})`);
        if (!outgoing.length) append(ampBlock, 'p', 'section-note', 'No downstream amplifier receipt is documented for this source yet.');
        outgoing.forEach(edge => {
          const target = graphNodeById.get(edge.to_node_id);
          const row = append(ampBlock, 'article', 'record-card wol-megaphone-card');
          append(row, 'h4', '', nodeLabel(target || { display_name: 'Amplifier', node_type: 'MEGAPHONE' }));
          append(row, 'p', '', `${formatNumber(edge.amplified_claim_count || 0)} documented claim${Number(edge.amplified_claim_count || 0) === 1 ? '' : 's'} carried from this Bullshitter.`);
          appendReceipts(row, edge.public_receipts);
        });
      }

      const incoming = graphEdges.filter(edge => edge.to_node_id === nodeId);
      if (incoming.length || node.node_type === 'MEGAPHONE') {
        const repeated = append(detailHost, 'div', 'wol-selected-upstream');
        append(repeated, 'h4', '', `Upstream Bullshitter sources (${incoming.length})`);
        if (!incoming.length) append(repeated, 'p', 'section-note', 'No upstream Bullshitter connection is documented for this amplifier.');
        incoming.forEach(edge => {
          const source = graphNodeById.get(edge.from_node_id);
          const block = append(repeated, 'article', 'record-card wol-amplified-source');
          append(block, 'h4', '', nodeLabel(source || { display_name: 'Source', node_type: 'BULLSHITTER' }));
          asArray(edge.bullshitter_event_ids).forEach(eventId => {
            const incident = qualifyingEventById.get(eventId);
            if (!incident) return;
            const claim = append(block, 'div', 'wol-amplified-claim');
            append(claim, 'strong', '', publicNarrative(
              incident.statement_identity || incident.exact_statement || incident.translated_statement,
              eventId
            ));
            const published = incident.published_at || incident.first_observed_at;
            if (published) append(claim, 'small', '', `Upstream publication: ${published}`);
          });
          appendReceipts(block, edge.public_receipts);
        });
      }
    };

    const renderEdgeDetail = edgeId => {
      detailHost.replaceChildren();
      detailSection.dataset.selectionState = 'connection';
      const edge = graphEdgeById.get(edgeId);
      if (!edge) {
        renderDetail('');
        return;
      }
      const source = graphNodeById.get(edge.from_node_id);
      const target = graphNodeById.get(edge.to_node_id);
      const heading = append(detailHost, 'div', 'wol-selected-heading wol-connection-detail');
      append(heading, 'p', 'card-kicker', 'DOCUMENTED CONNECTION');
      append(heading, 'h3', '', edgeDisplayLabel(edge));
      const route = append(heading, 'div', 'wol-connection-route');
      appendNodeIdentity(route, source || { display_name: 'Source' }, 'div');
      append(route, 'span', 'wol-connection-arrow', '→');
      appendNodeIdentity(route, target || { display_name: 'Amplifier' }, 'div');
      addFactList(heading, [
        ['Connection', edge.amplification_scope === 'SELF_AMPLIFICATION' ? 'Reposted its own claim' : 'Carried the source claim'],
        ['Documented claims', formatNumber(edge.amplified_claim_count || 0)],
        ['Receipts', formatNumber(asArray(edge.public_receipts).length)]
      ]);
      appendReceipts(detailHost, edge.public_receipts, 'No public receipt is available for this connection.');
    };

    let selectedNodeId = context.route.params.source && graphNodeById.has(context.route.params.source)
      ? context.route.params.source
      : '';
    let selectedEdgeId = '';
    let graphMode = actorDossierRequested && selectedNodeId ? 'direct' : 'full';
    let cyGraph = null;
    let traceFrame = null;
    let graphZoomEnabled = false;
    fitGraphButton.addEventListener('click', () => { if (cyGraph) cyGraph.fit(cyGraph.elements(), 48); });
    zoomGraphButton.addEventListener('click', () => {
      graphZoomEnabled = !graphZoomEnabled;
      zoomGraphButton.setAttribute('aria-pressed', String(graphZoomEnabled));
      zoomGraphButton.textContent = graphZoomEnabled ? 'ZOOM ON' : 'ZOOM';
      if (cyGraph && typeof cyGraph.userZoomingEnabled === 'function') cyGraph.userZoomingEnabled(graphZoomEnabled);
    });

    const stopTraceMotion = () => {
      if (traceFrame && root && typeof root.cancelAnimationFrame === 'function') root.cancelAnimationFrame(traceFrame);
      traceFrame = null;
    };
    const setModePressed = () => modeButtons.forEach((button, mode) => button.setAttribute('aria-pressed', String(mode === graphMode)));

    const updateResetVisibility = () => {
      reset.hidden = !(selectedNodeId || selectedEdgeId);
    };
    const revealSelectionDetail = () => {
      if (!root || Number(root.innerWidth || 1440) > 1120 || typeof detailSection.scrollIntoView !== 'function') return;
      detailSection.scrollIntoView({ block: 'start' });
    };

    const focusGraph = (nodeId, edgeId) => {
      if (!cyGraph) return;
      stopTraceMotion();
      mobileTrace.hidden = true;
      mobileTraceList.replaceChildren();
      cyGraph.elements().removeClass('dimmed focused connected focused-link trace-edge');
      const motionReduced = root && root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const fit = (elements, padding) => {
        if (!elements || !elements.length) return;
        if (motionReduced) cyGraph.fit(elements, padding);
        else cyGraph.animate({ fit: { eles: elements, padding }, duration: 220 });
      };

      if (edgeId && graphEdgeById.has(edgeId)) {
        const edge = cyGraph.getElementById(edgeId);
        if (!edge || edge.empty()) return;
        const endpoints = edge.connectedNodes();
        const selection = edge.union(endpoints);
        cyGraph.elements().not(selection).addClass('dimmed');
        edge.addClass('connected focused-link');
        endpoints.addClass('connected');
        fit(selection, 110);
        const record = graphEdgeById.get(edgeId);
        const source = graphNodeById.get(record.from_node_id);
        const target = graphNodeById.get(record.to_node_id);
        graphStatus.textContent = record.amplification_scope === 'SELF_AMPLIFICATION'
          ? `${nodeRoleLabel(source)} · reposted its own documented claim.`
          : `${nodeRoleLabel(source)} → ${nodeRoleLabel(target)} · ${formatNumber(record.amplified_claim_count || 0)} documented claim${Number(record.amplified_claim_count || 0) === 1 ? '' : 's'} carried.`;
        return;
      }

      if (!nodeId || !graphNodeById.has(nodeId)) {
        cyGraph.fit(cyGraph.elements(), 48);
        graphStatus.textContent = graphMode === 'full'
          ? `Showing the full network: ${graphNodes.length} people/outlets and ${graphEdges.length} documented connections.`
          : 'Choose a person or outlet to use this reader mode.';
        graphHost.dataset.graphMode = graphMode;
        return;
      }

      const target = cyGraph.getElementById(nodeId);
      if (!target || target.empty()) return;
      target.addClass('focused');

      if (graphMode === 'trace') {
        const visitedNodes = new Set([nodeId]);
        const visitedEdges = new Set();
        const queue = [nodeId];
        while (queue.length) {
          const sourceId = queue.shift();
          graphEdges.filter(edge => edge.from_node_id === sourceId).forEach(edge => {
            visitedEdges.add(edge.edge_id);
            if (!visitedNodes.has(edge.to_node_id)) {
              visitedNodes.add(edge.to_node_id);
              queue.push(edge.to_node_id);
            }
          });
        }
        const nodeCollection = Array.from(visitedNodes).reduce((collection, id) => collection.union(cyGraph.getElementById(id)), cyGraph.collection());
        const edgeCollection = Array.from(visitedEdges).reduce((collection, id) => collection.union(cyGraph.getElementById(id)), cyGraph.collection());
        const trace = nodeCollection.union(edgeCollection);
        cyGraph.elements().not(trace).addClass('dimmed');
        nodeCollection.not(target).addClass('connected');
        edgeCollection.addClass('connected trace-edge');
        fit(trace, 92);
        graphStatus.textContent = `${nodeRoleLabel(graphNodeById.get(nodeId))} · ${visitedEdges.size} accepted directed propagation edge${visitedEdges.size === 1 ? '' : 's'} in this trace.`;
        mobileTrace.hidden = false;
        if (!visitedEdges.size) {
          append(mobileTraceList, 'li', '', 'No downstream accepted propagation edge is recorded from this selection.');
        } else {
          Array.from(visitedEdges).map(id => graphEdgeById.get(id)).filter(Boolean).forEach(edge => {
            const source = graphNodeById.get(edge.from_node_id);
            const targetNode = graphNodeById.get(edge.to_node_id);
            const item = append(mobileTraceList, 'li', 'wol-mobile-trace-step');
            appendNodeIdentity(item, source || { display_name: edge.from_node_id }, 'span');
            append(item, 'span', 'wol-mobile-trace-arrow', '→');
            appendNodeIdentity(item, targetNode || { display_name: edge.to_node_id }, 'span');
          });
        }
        if (!motionReduced && visitedEdges.size && root && typeof root.requestAnimationFrame === 'function') {
          let offset = 0;
          let previousStamp = 0;
          const animateTrace = stamp => {
            if (!cyGraph || !graphHost.isConnected || graphMode !== 'trace') { stopTraceMotion(); return; }
            if (!previousStamp || stamp - previousStamp >= 120) {
              offset = (offset + 1) % 18;
              edgeCollection.style('line-dash-offset', offset);
              previousStamp = stamp;
            }
            traceFrame = root.requestAnimationFrame(animateTrace);
          };
          traceFrame = root.requestAnimationFrame(animateTrace);
        }
      } else {
        const neighborhood = target.closedNeighborhood();
        cyGraph.elements().not(neighborhood).addClass('dimmed');
        target.neighborhood('node').addClass('connected');
        target.connectedEdges().addClass('connected');
        if (graphMode === 'direct') fit(neighborhood, 84);
        else cyGraph.fit(cyGraph.elements(), 48);
        const connections = adjacencyFor(nodeId).size;
        graphStatus.textContent = graphMode === 'direct'
          ? `${nodeRoleLabel(graphNodeById.get(nodeId))} · ${connections} direct connection${connections === 1 ? '' : 's'}.`
          : `${nodeRoleLabel(graphNodeById.get(nodeId))} selected · direct relationships emphasized within the full network.`;
      }
      graphHost.dataset.graphMode = graphMode;
    };

    applyGraphMode = mode => {
      if (!['full', 'direct', 'trace'].includes(mode)) return;
      graphMode = mode;
      setModePressed();
      focusGraph(selectedNodeId, selectedEdgeId);
    };
    setModePressed();

    const initializeGraph = () => {
      if (!graphNodes.length) {
        graphHost.replaceChildren();
        const empty = append(graphHost, 'aside', 'scope-note wol-empty-state');
        append(empty, 'strong', '', 'No documented network connections yet');
        append(empty, 'p', '', 'This view has no people or outlets with a documented Web of Lies connection yet.');
        graphStatus.textContent = 'No network connections are available.';
        return;
      }
      const cytoscape = root && root.cytoscape;
      if (typeof cytoscape !== 'function') {
        graphHost.replaceChildren();
        const failure = append(graphHost, 'aside', 'scope-note wol-empty-state');
        append(failure, 'strong', '', 'Interactive network unavailable');
        append(failure, 'p', '', 'The network could not be drawn in this browser. The supporting records remain available on this page.');
        graphStatus.textContent = 'Interactive network unavailable.';
        return;
      }

      graphHost.replaceChildren();
      try {
        cyGraph = cytoscape({
        container: graphHost,
        elements: cytoscapeElements(),
        minZoom: 0.25,
        maxZoom: 2.6,
        wheelSensitivity: 0.22,
        userZoomingEnabled: false,
        boxSelectionEnabled: false,
        autoungrabify: false,
        style: [
          {
            selector: 'node',
            style: {
              'label': 'data(label)',
              'text-wrap': 'wrap',
              'text-max-width': 150,
              'font-size': 12,
              'font-weight': 650,
              'text-valign': 'center',
              'text-halign': 'center',
              'color': themeTone('--text-primary', '#eef5f8'),
              'background-color': themeTone('--surface-3', '#143247'),
              'border-color': themeTone('--accent-blue', '#76bfdc'),
              'border-width': 2,
              'width': 172,
              'height': 58,
              'padding': 8
            }
          },
          {
            selector: 'node[node_type = "BULLSHITTER"]',
            style: {
              'shape': 'round-rectangle',
              'background-color': themeTone('--statement-wash', '#421b20'),
              'border-color': themeTone('--statement', '#e08a93'),
              'width': 196,
              'height': 64
            }
          },
          {
            selector: 'node[node_type = "MEGAPHONE"]',
            style: {
              'shape': 'round-rectangle',
              'background-color': themeTone('--surface-2', '#10222f'),
              'border-color': themeTone('--accent-blue', '#76bfdc'),
              'width': 172,
              'height': 54
            }
          },
          {
            selector: 'node[flag_path]',
            style: {
              'background-image': 'data(flag_path)',
              'background-fit': 'none',
              'background-width': 28,
              'background-height': 20,
              'background-position-x': '10px',
              'background-position-y': '8px',
              'background-repeat': 'no-repeat'
            }
          },
          {
            selector: 'edge',
            style: {
              'width': 'mapData(amplified_claim_count, 1, 8, 1.5, 4.5)',
              'line-color': themeTone('--border-strong', '#55788d'),
              'target-arrow-color': themeTone('--border-strong', '#55788d'),
              'target-arrow-shape': 'triangle',
              'arrow-scale': 1.05,
              'curve-style': 'bezier',
              'label': 'data(edge_label)',
              'font-size': 9,
              'font-weight': 650,
              'color': themeTone('--text-primary', '#cbd9e2'),
              'text-rotation': 'autorotate',
              'text-margin-y': -8,
              'text-background-color': themeTone('--canvas', '#071018'),
              'text-background-opacity': 0.9,
              'text-background-padding': 3,
              'opacity': 0.82
            }
          },
          {
            selector: '.dimmed',
            style: {
              'opacity': 0.12,
              'text-opacity': 0.12
            }
          },
          {
            selector: 'node.focused',
            style: {
              'border-color': themeTone('--statement-text', '#ffd27a'),
              'border-width': 5,
              'z-index': 20
            }
          },
          {
            selector: 'node.connected',
            style: {
              'border-color': themeTone('--statement-text', '#ffd27a'),
              'border-width': 3
            }
          },
          {
            selector: 'edge.connected',
            style: {
              'line-color': themeTone('--statement-text', '#ffd27a'),
              'target-arrow-color': themeTone('--statement-text', '#ffd27a'),
              'width': 3.6,
              'opacity': 1
            }
          },
          {
            selector: 'edge.focused-link',
            style: {
              'line-color': themeTone('--statement-text', '#ffd27a'),
              'target-arrow-color': themeTone('--statement-text', '#ffd27a'),
              'width': 4.5,
              'z-index': 25
            }
          }
        ],
        layout: { name: 'preset' }
      });

      const orderedBullshitters = graphNodes.filter(node => node.node_type === 'BULLSHITTER').map(node => node.node_id).sort();
      const orderedMegaphones = graphNodes.filter(node => node.node_type === 'MEGAPHONE').map(node => node.node_id).sort();
      const bullIndex = new Map(orderedBullshitters.map((id, index) => [id, index]));
      const megaIndex = new Map(orderedMegaphones.map((id, index) => [id, index]));
      cyGraph.layout({
        name: 'preset',
        animate: false,
        fit: true,
        padding: 28,
        positions: node => {
          const id = node.id();
          const type = node.data('node_type');
          const index = type === 'BULLSHITTER' ? (bullIndex.get(id) || 0) : (megaIndex.get(id) || 0);
          const perColumn = 10;
          const column = Math.floor(index / perColumn);
          const row = index % perColumn;
          return {
            x: type === 'BULLSHITTER' ? 140 + column * 230 : 610 + column * 210,
            y: 90 + row * 86
          };
        }
      }).run();

      cyGraph.on('tap', 'node', event => {
        selectNode(event.target.id());
        revealSelectionDetail();
      });
      cyGraph.on('tap', 'edge', event => {
        selectEdge(event.target.id());
        revealSelectionDetail();
      });
      cyGraph.on('tap', event => {
        if (event.target === cyGraph) selectNode('');
      });
      cyGraph.on('mouseover', 'node', () => {
        graphHost.classList.add('is-node-hover');
      });
      cyGraph.on('mouseout', 'node', () => {
        graphHost.classList.remove('is-node-hover');
      });

      if (root && typeof root.ResizeObserver === 'function') {
        const observer = new root.ResizeObserver(() => {
          if (!cyGraph || !graphHost.isConnected) return;
          cyGraph.resize();
        });
        observer.observe(graphHost);
      }

        graphHost.dataset.graphState = 'ready';
        graphHost.dataset.graphNodes = String(graphNodes.length);
        graphHost.dataset.graphEdges = String(graphEdges.length);
        focusGraph(selectedNodeId, selectedEdgeId);
      } catch (error) {
        cyGraph = null;
        graphHost.replaceChildren();
        graphHost.dataset.graphState = 'error';
        const failure = append(graphHost, 'aside', 'scope-note wol-empty-state');
        append(failure, 'strong', '', 'Interactive network unavailable');
        append(failure, 'p', '', 'The network could not be drawn. The supporting records remain available on this page.');
        graphStatus.textContent = 'Interactive network unavailable.';
        if (root && root.console && typeof root.console.error === 'function') {
          root.console.error('Web of Lies network rendering failed', error);
        }
      }
    };

    let renderAwardeeSelection = () => {};

    const selectNode = nodeId => {
      selectedEdgeId = '';
      selectedNodeId = nodeId && graphNodeById.has(nodeId) ? nodeId : '';
      picker.value = selectedNodeId;
      renderDetail(selectedNodeId);
      focusGraph(selectedNodeId, '');
      updateResetVisibility();
      renderAwardeeSelection(selectedNodeId);
    };
    const selectEdge = edgeId => {
      selectedNodeId = '';
      selectedEdgeId = edgeId && graphEdgeById.has(edgeId) ? edgeId : '';
      picker.value = '';
      renderEdgeDetail(selectedEdgeId);
      focusGraph('', selectedEdgeId);
      updateResetVisibility();
      renderAwardeeSelection('');
    };
    picker.addEventListener('change', () => selectNode(picker.value));
    reset.addEventListener('click', () => selectNode(''));
    renderDetail(selectedNodeId);
    updateResetVisibility();
    if (actorDossierNode) {
      workspace.prepend(detailSection);
      detailSection.dataset.guideSection = 'current-record';
      detailSection.id = 'current-record';
      const findings = detailHost.querySelector('.wol-earned-titles');
      const activity = detailHost.querySelector('.wol-bullshit-ledger');
      const chronology = detailHost.querySelector('.wol-award-evidence-list');
      if (findings) { findings.dataset.guideSection = 'findings'; findings.id = 'findings'; }
      if (activity) { activity.dataset.guideSection = 'claim-activity'; activity.id = 'claim-activity'; }
      if (chronology) { chronology.dataset.guideSection = 'chronology'; chronology.id = 'chronology'; }
      graphColumn.dataset.guideSection = 'network-claim-trails';
      graphColumn.id = 'network-claim-trails';
    }

    const initializeGraphWhenMounted = attempt => {
      if (graphHost.isConnected) {
        initializeGraph();
        return;
      }
      if (attempt >= 4) {
        graphHost.dataset.graphState = 'mount-missed';
        graphStatus.textContent = 'Interactive network unavailable.';
        return;
      }
      if (root && typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(() => initializeGraphWhenMounted(attempt + 1));
      } else if (root && typeof root.queueMicrotask === 'function') {
        root.queueMicrotask(() => initializeGraphWhenMounted(attempt + 1));
      } else {
        Promise.resolve().then(() => initializeGraphWhenMounted(attempt + 1));
      }
    };
    initializeGraphWhenMounted(0);

    const hall = data.hall_of_shame || {};
    const hallSection = addSection(frame.article, '🏆 Hall of Shame', 'content-section wol-hall-of-shame');
    append(hallSection, 'p', 'section-note', 'Hall placement follows the documented source behavior.');
    const hallViews = append(hallSection, 'div', 'wol-hall-views');
    let awardEvidenceSection = null;
    const renderHallView = (title, view, viewClass) => {
      const wrapper = append(hallViews, 'section', `wol-hall-view ${viewClass}`);
      append(wrapper, 'h3', '', title);
      const categories = Object.entries(view || {}).filter(([, rows]) => asArray(rows).length);
      if (!categories.length) {
        append(wrapper, 'p', 'section-note', 'No source currently qualifies in this view.');
        return;
      }
      const categoryGrid = append(wrapper, 'div', 'wol-hall-category-grid');
      categories.forEach(([category, rows]) => {
        const panel = append(categoryGrid, 'article', 'record-card wol-hall-category');
        append(panel, 'h4', '', plainLabel(category));
        const podium = append(panel, 'ol', 'wol-hall-podium');
        asArray(rows).slice().sort((a, b) => Number(a.rank || 99) - Number(b.rank || 99)).forEach(row => {
          const profile = profileById.get(row.source_id) || {};
          const graphNode = graphNodeById.get(row.source_id) || {};
          const identityNode = {
            node_id: row.source_id,
            display_name: profile.display_name || graphNode.display_name || row.source_id,
            country_code: profile.country_code || graphNode.country_code || '',
            country_region: profile.country_region || graphNode.country_region || '',
            authenticity_class: profile.authenticity_class || graphNode.authenticity_class || 'UNKNOWN',
            node_type: graphNode.node_type || 'SOURCE',
            node_roles: graphNode.node_roles || [],
            award_codes: graphNode.award_codes || [],
            bullshitter_source_count: graphNode.bullshitter_source_count || 0
          };
          const item = append(podium, 'li', 'wol-hall-entry');
          item.dataset.rank = String(row.rank || '');
          const rank = Number(row.rank || 0);
          append(item, 'span', `wol-hall-rank${rank === 1 ? ' wol-hall-king' : ''}`, rank === 1 ? '👑 #1' : rank === 2 ? '🥈 #2' : rank === 3 ? '🥉 #3' : `#${rank || '?'}`);
          const sourceButton = append(item, 'button', 'wol-hall-source-button');
          sourceButton.type = 'button';
          sourceButton.dataset.sourceId = row.source_id;
          sourceButton.setAttribute('aria-label', `Open evidence for ${publicNarrative(identityNode.display_name, row.source_id)}`);
          appendNodeIdentity(sourceButton, identityNode, 'span', 'wol-node-identity wol-hall-source');
          sourceButton.addEventListener('click', () => {
            selectNode(row.source_id);
            if (awardEvidenceSection && typeof awardEvidenceSection.scrollIntoView === 'function') awardEvidenceSection.scrollIntoView({ block: 'start' });
          });
          append(item, 'span', 'wol-hall-score', `Score ${formatNumber(row.score)}`);
          append(item, 'p', 'wol-hall-reason', publicNarrative(row.why_this_source_appears_here, 'Documented behavior supporting this placement is recorded.'));
        });
      });
    };
    renderHallView('All-time', hall.all_time, 'wol-hall-all-time');
    renderHallView(`Current ${formatNumber(hall.current_period_days || 30)}-day window`, hall.current_period, 'wol-hall-current');

    const indexSection = addSection(frame.article, 'Bullshitter awardees', 'content-section wol-hall-index');
    append(indexSection, 'p', 'section-note', 'The Bullshitter award is attached to the source that earned it. Amplifiers remain visible in the network without automatically inheriting the award. Select an awardee to see exactly what earned the award and any adverse role-failure titles.');
    const awardees = graphNodes.filter(node => node.node_type === 'BULLSHITTER');
    const indexGrid = append(indexSection, 'div', 'wol-awardee-index');
    awardees.forEach(node => {
      const button = append(indexGrid, 'button', 'record-card wol-awardee-button');
      button.type = 'button';
      button.dataset.sourceId = node.node_id;
      button.setAttribute('aria-pressed', 'false');
      appendNodeIdentity(button, node, 'strong', 'wol-node-identity wol-awardee-identity');
      append(button, 'small', '', `${formatNumber(node.award_incident_count || 0)} documented incident${Number(node.award_incident_count || 0) === 1 ? '' : 's'}`);
      button.addEventListener('click', () => selectNode(node.node_id));
    });
    const awardeeDetail = append(indexSection, 'section', 'wol-awardee-evidence');
    awardEvidenceSection = awardeeDetail;
    awardeeDetail.setAttribute('aria-live', 'polite');
    const awardeeDetailHost = append(awardeeDetail, 'div', 'wol-awardee-evidence-host');
    const renderAwardeePrompt = () => {
      awardeeDetailHost.replaceChildren();
      const prompt = append(awardeeDetailHost, 'aside', 'scope-note wol-awardee-evidence-prompt');
      append(prompt, 'strong', '', 'Select an awardee above');
      append(prompt, 'p', '', 'This panel will show the award and earned titles, the publications that triggered them, what was bullshit, what the evidence actually supports, the limit on any knowledge inference, and the receipts.');
    };
    renderAwardeeSelection = nodeId => {
      const node = graphNodeById.get(nodeId);
      const isAwardee = Boolean(node && node.node_type === 'BULLSHITTER');
      [...indexGrid.querySelectorAll('.wol-awardee-button')].forEach(button => {
        const active = isAwardee && button.dataset.sourceId === nodeId;
        button.classList.toggle('is-selected', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (!isAwardee) {
        renderAwardeePrompt();
        return;
      }
      awardeeDetailHost.replaceChildren();
      const heading = append(awardeeDetailHost, 'header', 'wol-awardee-evidence-heading');
      append(heading, 'p', 'card-kicker', 'AWARD EVIDENCE');
      appendNodeIdentity(heading, node, 'h3', 'wol-node-identity wol-awardee-evidence-identity');
      appendAwardEvidenceBlocks(awardeeDetailHost, nodeId);
    };
    renderAwardeeSelection(selectedNodeId);

    const lineageSection = addSection(frame.article, 'Claim trails', 'content-section wol-lineages');
    append(lineageSection, 'p', 'section-note', 'Open a claim trail to follow the publications and connections behind that story.');
    const familyControls = append(lineageSection, 'form', 'wol-lineage-controls');
    familyControls.addEventListener('submit', event => event.preventDefault());
    const familySearchLabel = append(familyControls, 'label', '', 'Search claim trails');
    const familySearch = append(familySearchLabel, 'input');
    familySearch.type = 'search';
    familySearch.placeholder = 'Claim, story or status';
    const familyCount = append(familyControls, 'p', 'filter-result-count');
    familyCount.setAttribute('aria-live', 'polite');
    const familyHost = append(lineageSection, 'div', 'wol-family-list');
    const drawFamilies = () => {
      const query = familySearch.value.trim().toLowerCase();
      const rows = families.filter(family => !query || JSON.stringify(family).toLowerCase().includes(query));
      familyHost.replaceChildren();
      rows.forEach(family => {
        const card = append(familyHost, 'article', 'record-card wol-family-card');
        append(card, 'p', 'card-kicker', plainLabel(family.trace_status, 'Untraced'));
        append(card, 'h3', '', publicNarrative(family.title, 'Untitled claim trail'));
        const link = append(card, 'a', 'inline-route-link', 'Open trace');
        link.href = routeHref('evidence.web_of_lies', { claim_family: family.claim_family_id });
      });
      familyCount.textContent = `${rows.length} of ${families.length} claim trails shown`;
    };
    familySearch.addEventListener('input', drawFamilies);
    drawFamilies();

    const selectedFamilyId = context.route.params.claim_family;
    if (selectedFamilyId && familyById.has(selectedFamilyId)) {
      const family = familyById.get(selectedFamilyId);
      const traceSection = addSection(frame.article, `Trace — ${publicNarrative(family.title, 'Claim trail')}`, 'content-section wol-trace');
      const selectedEvents = events.filter(event => event.claim_family_id === selectedFamilyId)
        .sort((a, b) => String(a.published_at || a.first_observed_at || '').localeCompare(String(b.published_at || b.first_observed_at || '')));
      const eventIds = new Set(selectedEvents.map(event => event.event_id));
      const selectedRelations = relationships.filter(relation => eventIds.has(relation.from_id) || eventIds.has(relation.to_id));
      append(traceSection, 'p', 'section-note', `${selectedEvents.length} publication${selectedEvents.length === 1 ? '' : 's'} and ${selectedRelations.length} documented connection${selectedRelations.length === 1 ? '' : 's'} are shown in this trail.`);
      if (!selectedEvents.length) {
        const empty = append(traceSection, 'aside', 'scope-note');
        append(empty, 'strong', '', 'No trace yet');
        append(empty, 'p', '', 'No recoverable propagation trail has been documented for this claim yet.');
      } else {
        const timeline = append(traceSection, 'ol', 'wol-trace-timeline');
        selectedEvents.forEach(event => {
          const item = append(timeline, 'li', 'wol-trace-event');
          append(item, 'p', 'card-kicker', event.published_at || event.first_observed_at || 'Date not recorded');
          const eventProfile = profileById.get(event.source_id) || {};
          const eventIdentity = graphNodeById.get(event.source_id) || {
            node_id: event.source_id,
            display_name: eventProfile.display_name || 'Source',
            country_code: eventProfile.country_code || '',
            country_region: eventProfile.country_region || '',
            authenticity_class: eventProfile.authenticity_class || 'UNKNOWN',
            node_roles: [],
            award_codes: []
          };
          appendNodeIdentity(item, eventIdentity, 'strong', 'wol-node-identity wol-trace-source');
          append(item, 'p', '', publicNarrative(event.exact_statement || event.translated_statement, 'Statement text not stored'));
          if (event.plain_english_verdict) append(item, 'p', 'wol-plain-verdict-text', publicNarrative(event.plain_english_verdict));
        });
      }
    }

    renderRelatedLinks(frame.article, context);
    return frame.article;
  }

  function SourcesDirectoryPage(context) {
    const frame = pageFrame(context, 'Browse the sources behind the current record by source type, origin and outlet. Search by outlet, title, topic or keyword.');
    const guide = addSection(frame.article, 'How source context works');
    append(guide, 'p', '', 'Publisher type, ownership or affiliation, outlet ratings and the Guide’s findings about individual claims answer different questions. State media is a publisher type, not a truth verdict.');
    append(guide, 'p', 'source-rating-note', 'Ratings describe the outlet, not whether a particular article or claim is true. The Guide checks individual claims against the evidence.');
    const controls = append(frame.article, 'form', 'source-controls'); controls.addEventListener('submit', event => event.preventDefault());
    const label = append(controls, 'label', '', 'Search all sources'); const search = append(label, 'input'); search.type = 'search'; search.placeholder = 'Outlet, title, topic, or keyword';
    const count = append(controls, 'p', 'filter-result-count'); count.setAttribute('aria-live', 'polite');
    const directory = append(frame.article, 'div', 'source-directory');
    const rawSources = asArray(context.model.sources && context.model.sources.records);
    const rawById = new Map(rawSources.map(source => [source.source_id, source]));
    const resolved = context.services.sourceResolver.catalog();
    const familyOrder = ['Reporting', 'Official & primary sources', 'Research & technical data', 'Political, advocacy & social sources', 'Other / not classified'];
    const draw = () => {
      const query = search.value.trim().toLowerCase();
      const rows = resolved.map(source => ({ source, raw: rawById.get(source.sourceId) || {} })).filter(row => !query || JSON.stringify(row).toLowerCase().includes(query));
      const grouped = new Map(familyOrder.map(name => [name, new Map()]));
      rows.forEach(row => {
        const profile = row.raw.outlet_profile || {};
        const family = sourceFamilyForProfile(profile);
        const origin = firstText(profile.country, profile.region) || 'Other / not classified';
        const sourceRecord = row.source.status === 'resolved' && row.source.selected ? row.source.selected.record : row.source.identity || {};
        const outlet = firstText(profile.display_name, sourceRecord.publisher, sourceRecord.title) || row.source.sourceId;
        const originMap = grouped.get(family);
        if (!originMap.has(origin)) originMap.set(origin, new Map());
        const outletMap = originMap.get(origin);
        if (!outletMap.has(outlet)) outletMap.set(outlet, []);
        outletMap.get(outlet).push(row);
      });
      directory.replaceChildren();
      familyOrder.forEach(familyName => {
        const originMap = grouped.get(familyName);
        const familyCount = Array.from(originMap.values()).flatMap(outletMap => Array.from(outletMap.values())).reduce((sum, values) => sum + values.length, 0);
        if (!familyCount) return;
        const family = append(directory, 'section', 'source-family');
        append(family, 'h2', '', familyName);
        append(family, 'p', '', `${familyCount.toLocaleString()} source record${familyCount === 1 ? '' : 's'}`);
        Array.from(originMap.entries()).sort(([left], [right]) => left.localeCompare(right)).forEach(([originName, outletMap]) => {
          const origin = append(family, 'section', 'source-origin'); append(origin, 'h3', '', displayTerm(originName, 'Other / not classified'));
          Array.from(outletMap.entries()).sort(([left], [right]) => left.localeCompare(right)).forEach(([outletName, outletRows]) => {
            const details = append(origin, 'details', 'source-outlet');
            const summary = append(details, 'summary'); append(summary, 'span', 'source-outlet-name', outletName); append(summary, 'span', 'source-outlet-count', `${outletRows.length.toLocaleString()} item${outletRows.length === 1 ? '' : 's'}`);
            const profile = outletRows.find(row => row.raw.outlet_profile && Object.keys(row.raw.outlet_profile).length)?.raw.outlet_profile || {};
            const meta = append(details, 'div', 'source-outlet-meta');
            if (profile.outlet_type) append(meta, 'span', '', plainLabel(profile.outlet_type));
            if (profile.state_affiliation) append(meta, 'span', '', publicNarrative(profile.state_affiliation));
            if (profile.ownership_note) append(meta, 'span', '', publicNarrative(profile.ownership_note));
            const rating = sourceRatingContext(profile); if (rating) append(meta, 'span', '', rating);
            const items = append(details, 'div', 'source-list');
            outletRows.slice().sort((left, right) => String(left.source.sourceId).localeCompare(String(right.source.sourceId))).forEach(row => {
              const source = row.source; const record = source.status === 'resolved' && source.selected ? source.selected.record : source.identity || {}; const card = append(items, 'article', 'source-card'); card.dataset.sourceId = source.sourceId;
              append(card, 'h4', '', publicNarrative(record.title || record.publisher, source.sourceId));
              const metaLine = append(card, 'div', 'record-meta'); if (record.publicationDate) append(metaLine, 'span', '', `Published ${record.publicationDate}`);
              const registry = row.raw.registry || {}; const retrieved = firstText(registry.retrieved_at, registry.retrieval_date, registry.retrieved_on); if (retrieved) append(metaLine, 'span', '', `Retrieved ${retrieved}`);
              if (record.role) append(metaLine, 'span', '', publicNarrative(record.role));
              const technical = append(card, 'details', 'source-variants'); append(technical, 'summary', '', 'More source details');
              const contextRow = append(card, 'div', 'source-context-row'); append(contextRow, 'span', '', source.conflict ? 'Source details differ across saved versions' : 'Source matched'); if (source.conflict) append(contextRow, 'span', '', `${source.variants.length} saved versions`);
              appendSourceResolution(context.documentObject, card, source);
            });
          });
        });
      });
      count.textContent = `${rows.length.toLocaleString()} of ${resolved.length.toLocaleString()} sources shown`;
      if (!rows.length) append(directory, 'p', 'empty-state', 'No sources match this search.');
    };
    search.addEventListener('input', draw); draw(); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function SourcesPage(context) { return SourcesDirectoryPage(context); }

  function MethodPage(context) {
    const frame = pageFrame(context, 'How the Guide turns reporting, official claims, imagery and later corrections into a public record, while keeping what is known separate from what is still open.'); const packageLineage = asArray(context.model.input_packages); const principles = addSection(frame.article, 'The rules in ordinary language'); const list = append(principles, 'ul', 'method-list'); ['Unknown ≠ zero. Unknown does not mean zero.', 'Claimed ≠ verified.', 'Reported ≠ established.', 'Unsupported ≠ false.', 'Disputed ≠ false.', 'False ≠ automatically knowingly deceptive.', 'What an organization knew is not automatically what one speaker knew.', 'A confirmed hit establishes a hit. Destruction and broader war effects require their own evidence.', 'A launch establishes a launch. Penetration, impact and damage require their own evidence.', 'Later evidence stays later. Historical pages show only what was known at that time.', 'A later correction or stronger source does not make the event happen twice.', 'Outcome against a revised objective does not erase outcome against the original objective.', 'Uncertainty ends where the evidence ends it—and no earlier.', 'A source rating describes the outlet. It does not decide whether a particular claim is true.'].forEach(text => append(list, 'li', '', text)); const flow = addSection(frame.article, 'From summary to evidence'); addSequence(flow, context, [{ title: 'Read the conclusion', text: 'The page leads with the supported finding in ordinary language.' }, { title: 'Open the evidence', text: 'Open a drawer for source links and related timeline records.' }, { title: 'Check status and dispute separately', text: 'Support describes the evidence. Dispute describes who contests it. One does not substitute for the other.' }, { title: 'Follow corrections through time', text: 'New evidence can clarify the current record while the earlier claim, date and revision history remain preserved.' }]); const current = addSection(frame.article, 'Current record'); append(current, 'p', '', `The current record contains ${formatNumber(context.model.counts.chronology_records)} timeline records and ${formatNumber(context.model.counts.canonical_source_records)} source records from ${formatNumber(packageLineage.length)} evidence collections. Evidence is current through ${formatEvidenceClock(context.model.release.current_osint_cutoff)}. Historical pages use evidence available through ${formatEvidenceClock(context.model.release.gate2_evidence_cutoff)}.`); const history = addSection(frame.article, 'What was known then / what was learned later'); append(history, 'p', '', 'Historical views show what the evidence supported at that time. Later sources may strengthen or change the current record, but they are not inserted into earlier views. Preserving an older view does not mean the Guide still reaches the same conclusion today.'); const stable = append(history, 'aside', 'scope-note'); append(stable, 'strong', '', 'Later evidence on the same event'); append(stable, 'p', '', 'A later source may make an existing event clearer or stronger. It remains the same event rather than appearing as a second event.'); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function ArchivePage(context) {
    const frame = pageFrame(context, 'Earlier public editions are preserved for historical reference. They do not change the current record.'); const section = addSection(frame.article, 'Archived editions'); const list = append(section, 'div', 'record-list'); recordArray(modelData(context.model, 'archive.snapshot_index')).forEach(snapshot => { const card = append(list, 'article', 'record-card'); append(card, 'h3', '', publicNarrative(snapshot.label, 'Archived edition')); append(card, 'p', '', snapshot.date || 'Date not stated'); append(card, 'p', '', 'Historical edition; not part of the current view.'); }); const note = append(frame.article, 'aside', 'scope-note'); append(note, 'strong', '', 'How archive pages work'); append(note, 'p', '', 'Earlier supporting records remain preserved for historical reference. They do not populate current public pages.'); renderRelatedLinks(frame.article, context); return frame.article;
  }

  const LOCAL_NAV_ROUTES = new Set(['military.campaigns', 'military.losses', 'military.imagery', 'hormuz.shipping', 'hormuz.economy', 'talks.overview', 'talks.mou', 'talks.regional', 'objectives.outcomes', 'objectives.positions', 'evidence.claims', 'evidence.information', 'evidence.web_of_lies', 'evidence.sources']);

  function addPageLocalNavigation(article, context) {
  if (!LOCAL_NAV_ROUTES.has(context.route.key)) return;
  const sections = Array.from(article.children).filter(node => node.matches && node.matches('section, .context-map, .related-section')).filter(node => {
    const heading = node.querySelector(':scope > h2');
    return heading && heading.textContent.trim() !== 'Continue exploring';
  });
  if (sections.length < 3) return;
  const nav = element(context.documentObject, 'nav', 'page-local-nav compact-section-index'); nav.setAttribute('aria-label', 'Jump to sections');
  const details = append(nav, 'details', 'section-index-disclosure');
  details.open = Number(context.windowObject && context.windowObject.innerWidth || 0) >= 900;
  append(details, 'summary', '', 'Jump to sections');
  const links = append(details, 'div', 'page-local-nav__links');
  sections.forEach(section => {
    const heading = section.querySelector(':scope > h2'); if (!heading) return;
    heading.tabIndex = -1;
    const button = append(links, 'button', 'section-index-link', heading.textContent.trim()); button.type = 'button';
    button.addEventListener('click', () => { heading.focus({ preventScroll: true }); section.scrollIntoView({ block: 'start', behavior: context.windowObject && context.windowObject.matchMedia && context.windowObject.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (Number(context.windowObject && context.windowObject.innerWidth || 0) < 900) details.open = false; });
  });
  const intro = article.querySelector('.page-intro'); const clocks = article.querySelector('.evidence-clock-bar'); const glance = article.querySelector('.at-a-glance'); const analyticalHero = article.querySelector('.analytical-hero'); (analyticalHero || clocks || glance || intro).after(nav);
}

  function addSafeAtAGlance(article, context) {
    const definitions = {
      'military.campaigns': [['reconciliation.strikes', 'strike records'], ['forensic.damage_observations', 'physical-damage records'], ['forensic.facility_claim_audits', 'facility claim checks']],
      'military.losses': [['current.material_losses', 'loss records'], ['gate3.casualties', 'casualty incident records'], ['forensic.leadership_casualties', 'named senior figures']],
      'evidence.information': [['gate3.lie_ledger', 'narrative / proposition chains'], ['gate3.narrative_families', 'narrative families'], ['gate3.information_chains', 'information chains']],
      'evidence.claims': [['current.claims', 'claim-check records']],
      'evidence.sources': [['current.sources', 'source records']]
    };
    const rows = definitions[context.route.key]; if (!rows) return;
    const section = element(context.documentObject, 'section', 'at-a-glance'); append(section, 'h2', '', 'At a glance'); const grid = append(section, 'div', 'metric-grid'); rows.forEach(([key, label]) => addMetric(grid, formatNumber(recordArray(modelData(context.model, key)).length), label)); const intro = article.querySelector('.page-intro'); intro.after(section);
  }

  function applyPresentationDisclosure(article, context) {
    if (context.route.key === 'military.campaigns') {
      ['What was physically damaged?', 'What did the damage change?'].forEach(title => {
        const section = Array.from(article.querySelectorAll('section')).find(node => node.querySelector(':scope > h2')?.textContent.trim() === title); if (!section) return;
        const candidates = Array.from(section.children).filter(node => node.matches && (node.matches('.record-list') || node.matches('.effect-proposition-group'))); if (!candidates.length) return;
        const details = append(section, 'details', 'ux-disclosure'); append(details, 'summary', '', title === 'What was physically damaged?' ? 'Browse detailed damage records' : 'Browse detailed facility damage and operating results'); candidates.forEach(node => details.append(node));
      });
    }
    if (context.route.key === 'military.losses') {
      const section = Array.from(article.querySelectorAll('section')).find(node => node.querySelector(':scope > h2')?.textContent.trim() === 'Aviation and pilot details'); if (section) { const children = Array.from(section.children).filter(node => node.tagName !== 'H2' && !node.classList.contains('section-note')); if (children.length) { const details = append(section, 'details', 'ux-disclosure'); append(details, 'summary', '', 'Browse aircraft and pilot details'); children.forEach(node => details.append(node)); } }
    }
  }


function visualSweepInsertAfterStatus(article, node) {
  const anchor = article.querySelector('.compact-section-index') || article.querySelector('.evidence-clock-bar') || article.querySelector('.at-a-glance') || article.querySelector('.page-intro');
  if (anchor) anchor.after(node); else article.prepend(node);
  return node;
}

function routeContextLabels(routes, endpointsOnly) {
  const labels = [];
  asArray(routes).forEach(route => {
    const nodes = asArray(route && route.nodes);
    nodes.forEach((node, index) => {
      const endpoint = index === 0 || index === nodes.length - 1;
      if (endpointsOnly && !endpoint) return;
      const priority = endpoint ? 0 : 3;
      if (Array.isArray(node) && node.length >= 3 && Number.isFinite(Number(node[1])) && Number.isFinite(Number(node[2]))) labels.push({ label: publicNarrative(node[0], 'Route node'), lat: Number(node[1]), lon: Number(node[2]), kind: String(route.mode || '').toLowerCase() === 'maritime' ? 'port' : 'place', priority });
      else if (node && typeof node === 'object') {
        const lat = Number(node.lat === undefined ? node.latitude : node.lat); const lon = Number(node.lon === undefined ? node.longitude : node.lon);
        if (validMapPoint([lat, lon])) labels.push({ label: publicNarrative(node.label || node.name, 'Route node'), lat, lon, kind: node.kind || 'place', priority });
      }
    });
  });
  return labels;
}

function enhanceTimelineVisual(article, context) {
  const explorer = article.querySelector('[data-timeline-controller]'); if (!explorer || explorer.querySelector('[data-timeline-density]')) return;
  const coverage = recordArray(modelData(context.model, 'gate3.daily_coverage'));
  const conflictStart = coverage[0] && coverage[0].date || '2026-02-28';
  const conflictEnd = coverage[coverage.length - 1] && coverage[coverage.length - 1].date || String(context.model.release.current_osint_cutoff).slice(0, 10);
  const eventDate = item => String(item.timeline && item.timeline.date || item.event && item.event.event_date || '');
  const wartime = context.model.chronology.filter(item => eventDate(item) >= conflictStart && eventDate(item) <= conflictEnd);
  const parseDay = value => new Date(`${value}T12:00:00Z`); const dayString = value => value.toISOString().slice(0, 10);
  const totalDays = Math.max(1, Math.round((parseDay(conflictEnd) - parseDay(conflictStart)) / 86400000) + 1);
  const binCount = Math.min(24, totalDays); const binSize = Math.ceil(totalDays / binCount);
  const bins = [];
  for (let index = 0; index < binCount; index += 1) {
    const start = new Date(parseDay(conflictStart).getTime() + index * binSize * 86400000); if (start > parseDay(conflictEnd)) break;
    const end = new Date(Math.min(parseDay(conflictEnd).getTime(), start.getTime() + (binSize - 1) * 86400000)); const startValue = dayString(start); const endValue = dayString(end);
    const records = wartime.filter(item => { const date = eventDate(item); return date >= startValue && date <= endValue; }); bins.push({ start: startValue, end: endValue, count: records.length });
  }
  const lanes = bins.map(bin => STORY_TOPICS.map(topic => wartime.filter(item => { const date = eventDate(item); return date >= bin.start && date <= bin.end && eventTopic(item) === topic; }).length));
  const density = element(context.documentObject, 'section', 'timeline-density-overview analytical-hero'); density.dataset.timelineDensity = 'record-count-only';
  append(density, 'h2', '', 'What the war was about, and when'); append(density, 'p', 'section-note', `Each column covers ${binSize} days and each row is one subject. The number is how many events are on record, and a stronger color means more of them. More records mean more was written down, not greater strategic importance. Select a column to show only those days below.`);
  const chart = append(density, 'div', 'story-topics'); monthRuler(chart, conflictStart, conflictEnd);
  const sorted = wartime.filter(item => eventTopic(item) !== 'Wider record').map(eventDate).sort().pop(); const unsorted = wartime.filter(item => eventDate(item) > sorted).length;
  if (unsorted) append(density, 'p', 'chart-hint', `The ${unsorted} records after ${readableDate(sorted)} are not sorted by subject yet. They all sit in “Wider record”, so an empty square there does not mean nothing happened.`);
  const names = append(chart, 'div', 'story-topic-names'); names.setAttribute('aria-hidden', 'true'); STORY_TOPICS.concat('All records').forEach(topic => append(names, 'span', '', topic));
  const strip = append(chart, 'div', 'timeline-density-strip'); strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Recorded event density across the full conflict');
  const activeWindow = append(density, 'p', 'timeline-density-selection', 'Full conflict selected. Choose a column to narrow the timeline below.'); activeWindow.setAttribute('aria-live', 'polite');
  const syncDensitySelection = () => {
    const inputs = explorer.querySelectorAll('.timeline-controls input[type="date"]'); if (inputs.length < 2) return;
    let matched = null;
    strip.querySelectorAll('.timeline-density-bin').forEach(button => { const active = button.dataset.start === inputs[0].value && button.dataset.end === inputs[1].value; button.classList.toggle('selected', active); button.setAttribute('aria-pressed', String(active)); if (active) matched = button; });
    activeWindow.textContent = matched ? `${readableDate(matched.dataset.start)} – ${readableDate(matched.dataset.end)} selected · ${matched.dataset.count} recorded event${Number(matched.dataset.count) === 1 ? '' : 's'} shown in the timeline below.` : (inputs[0].value === conflictStart && inputs[1].value === conflictEnd ? 'Full conflict selected. Choose a column to narrow the timeline below.' : `${readableDate(inputs[0].value)} – ${readableDate(inputs[1].value)} selected. The timeline below is limited to this date window.`);
  };
  bins.forEach((bin, index) => { const button = append(strip, 'button', 'timeline-density-bin'); button.type = 'button'; button.dataset.start = bin.start; button.dataset.end = bin.end; button.dataset.count = String(bin.count); button.setAttribute('aria-pressed', 'false'); button.setAttribute('aria-label', `${bin.count} recorded events from ${readableDate(bin.start)} through ${readableDate(bin.end)}: ${STORY_TOPICS.map((topic, row) => `${topic} ${lanes[index][row]}`).join(', ')}. Select to filter the timeline below to these dates.`); lanes[index].forEach(count => { const cell = append(button, 'span', 'story-cell', count ? String(count) : ''); cell.dataset.level = String(count > 15 ? 4 : count > 7 ? 3 : count > 2 ? 2 : count ? 1 : 0); }); append(button, 'small', '', String(bin.count)); button.addEventListener('click', () => { const inputs = explorer.querySelectorAll('.timeline-controls input[type="date"]'); if (inputs.length >= 2) { inputs[0].value = bin.start; inputs[1].value = bin.end; const EventCtor = context.windowObject && context.windowObject.Event; if (EventCtor) { inputs[0].dispatchEvent(new EventCtor('input', { bubbles: true })); inputs[1].dispatchEvent(new EventCtor('input', { bubbles: true })); } syncDensitySelection(); } }); });
  const dateInputs = explorer.querySelectorAll('.timeline-controls input[type="date"]'); dateInputs.forEach(input => input.addEventListener('input', syncDensitySelection));
  const controls = explorer.querySelector('.timeline-controls'); explorer.insertBefore(density, explorer.querySelector('.guide-event-density') || controls || explorer.firstChild); syncDensitySelection();
  const scaleSelect = explorer.querySelector('[data-timeline-scale-control="window"]');
  if (scaleSelect) { const options = [['all', 'Full'], [String(Math.ceil(totalDays / 4)), '4×'], [String(Math.ceil(totalDays / 8)), '8×'], [String(Math.ceil(totalDays / 16)), '16×']]; scaleSelect.replaceChildren(); options.forEach(([value, label]) => { const option = append(scaleSelect, 'option', '', label); option.value = value; }); scaleSelect.dataset.timelineScaleModel = 'semantic-conflict-span'; }
  const fullButton = Array.from(explorer.querySelectorAll('.timeline-navigation button')).find(button => /full war/i.test(button.textContent)); if (fullButton) fullButton.textContent = 'Back to full conflict';
}

function enhanceCampaignVisual(article, context) {
  const map = article.querySelector('.context-map'); if (!map || article.querySelector('[data-visual-sweep-hero="campaign"]')) return;
  map.dataset.mapScope = 'military-theater'; map.classList.add('hero-map'); const heading = map.querySelector(':scope > h2'); if (heading) heading.textContent = 'Strike geography';
  const hero = element(context.documentObject, 'section', 'analytical-hero campaign-hero'); hero.dataset.visualSweepHero = 'campaign'; append(hero, 'h2', '', 'Campaign picture');
  const layout = append(hero, 'div', 'analytical-hero-grid'); layout.append(map); const glance = article.querySelector('.at-a-glance'); if (glance) layout.append(glance); else { const note = append(layout, 'aside', 'hero-context-panel'); append(note, 'strong', '', 'Map-led campaign view'); append(note, 'p', '', 'Mapped strike and damage records appear first. Physical damage, operating effect and effect on war goals are shown separately below.'); }
  visualSweepInsertAfterStatus(article, hero);
}

function enhanceShippingVisual(article, context) {
  if (article.querySelector('[data-shipping-map-system]')) return;
  const oil = modelData(context.model, 'analysis.oil_routes') || {};
  const routes = asArray(oil.routes);
  if (!routes.length) {
    const warning = createStateNotice(context, { variant: 'dependency-unavailable', title: 'Route data unavailable', message: 'The Guide cannot render the broader shipping network because no supported route geometry is present in the current public model.', accounting: 'No route geometry is inferred to fill this gap.' });
    warning.dataset.shippingRouteDependency = 'missing';
    visualSweepInsertAfterStatus(article, warning);
    return;
  }
  const shippingRecords = [
    ...recordArray(modelData(context.model, 'ledger.shipping')),
    ...recordArray(modelData(context.model, 'gate3.shipping')),
    ...recordArray(modelData(context.model, 'current.material_losses')).filter(record => record.military_platform === false || String(record.side || '').includes('COMMERCIAL'))
  ];
  const inHormuz = shippingRecords.filter(record => {
    const point = pointFromRecord(record, context.services.locationResolver);
    return point && point.lat >= 22.4 && point.lat <= 28.9 && point.lon >= 50.8 && point.lon <= 60.8;
  });
  const system = element(context.documentObject, 'section', 'shipping-map-system analytical-hero');
  system.dataset.shippingMapSystem = 'continuous-maplibre';
  append(system, 'h2', '', 'From theater to Hormuz');
  append(system, 'p', 'section-note meaning-first-summary', 'Four strategic transport corridors are shown in one continuous map from the wider transport network to the Gulf and the Strait, without changing the accepted route geometry.');
  append(system, 'p', 'method-note', 'These are source-supported schematic routes, not precise vessel tracks, surveyed alignment, or targeting-quality geometry. They are not live tracking or navigation data.');
  const map = createRepresentativeMap(context, {
    typeLabel: 'SHIPPING & TRADE MAP',
    title: 'Shipping pressure and strategic bypass corridors',
    records: shippingRecords,
    routes,
    scope: 'shipping-continuous',
    maxZoom: 8,
    cameraModes: ['theater', 'gulf', 'hormuz'],
    contextLabels: routeContextLabels(routes),
    contextNote: 'Named route nodes provide corridor context. No unrecorded route segment is inferred.',
    description: 'Use the buttons to look closer. The routes and points stay the same at every scale.'
  });
  map.dataset.shippingMapView = 'continuous';
  system.append(map);
  if (!inHormuz.length) {
    system.append(createStateNotice(context, {
      variant: 'no-geolocated-records',
      message: 'This map provides geographic context. Current public shipping evidence in this view is primarily corridor- and reporting-based rather than represented by mapped commercial-vessel loss records.',
      accounting: 'Mapped shipping or commercial-vessel loss records in this view: 0'
    }));
  }
  const oldMaps = Array.from(article.querySelectorAll(':scope > .context-map'));
  oldMaps.forEach(oldMap => {
    if (oldMap === map) return;
    if (oldMap._atlasMap && oldMap._atlasMap.remove) oldMap._atlasMap.remove();
    if (oldMap._atlasMapLibre && oldMap._atlasMapLibre.remove) oldMap._atlasMapLibre.remove();
    oldMap.remove();
  });
  visualSweepInsertAfterStatus(article, system);
}

function visualLossGroup(record) { const side = String(record && record.side || ''); if (side === 'U.S./COALITION') return ['United States / coalition', 'us-coalition']; if (side === 'IRAN/ALIGNED') return ['Iran / aligned', 'iran-aligned']; if (side === 'CIVILIAN/COMMERCIAL' || side.includes('COMMERCIAL')) return ['Civilian / commercial', 'civilian-commercial']; return ['Other / not classified', 'unclassified']; }

function enhanceLossLedgerVisual(article, context) {
  if (article.querySelector('[data-loss-comparison]')) return;
  const losses = recordArray(modelData(context.model, 'current.material_losses')); if (!losses.length) return;
  article.querySelectorAll('[data-loss-id]').forEach(card => { if (!card.id) card.id = `loss-${String(card.dataset.lossId).replace(/[^A-Za-z0-9_-]/g, '-')}`; });
  const section = element(context.documentObject, 'section', 'loss-comparison analytical-hero'); section.dataset.lossComparison = 'record-count-auditable'; append(section, 'h2', '', 'Loss record comparison'); append(section, 'p', 'section-note', 'These summaries count loss records, not individual destroyed or damaged items when the quantity is unknown. Claimed successes, overlapping estimates and incompatible asset types are not added together. Open a category to see the records behind the count.');
  const groups = new Map(); losses.forEach(record => { const [label, key] = visualLossGroup(record); if (!groups.has(key)) groups.set(key, { label, key, records: [] }); groups.get(key).records.push(record); });
  lossTiles(section, losses, visualLossGroup);
  const ledger = append(section, 'details', 'secondary-context'); append(ledger, 'summary', '', 'The same records by accounting category'); const grid = append(ledger, 'div', 'loss-comparison-grid');
  Array.from(groups.values()).forEach(group => { const panel = append(grid, 'section', 'loss-group-summary'); panel.dataset.lossSummaryGroup = group.key; const heading = append(panel, 'h3', group.key === 'us-coalition' || group.key === 'iran-aligned' ? 'actor-section-heading' : ''); if (group.key === 'us-coalition') { heading.append(context.services.actorIdentity.create(context.documentObject, 'United States')); append(heading, 'span', '', ' / coalition'); } else if (group.key === 'iran-aligned') { heading.append(context.services.actorIdentity.create(context.documentObject, 'Iran')); append(heading, 'span', '', ' / aligned'); } else heading.textContent = group.label; append(panel, 'p', 'loss-summary-total', `${group.records.length.toLocaleString()} loss record${group.records.length === 1 ? '' : 's'}`); const categories = new Map(); group.records.forEach(record => { const category = plainLabel(record.accounting_category, 'Category unresolved'); if (!categories.has(category)) categories.set(category, []); categories.get(category).push(record); }); Array.from(categories.entries()).sort(([a], [b]) => a.localeCompare(b)).forEach(([category, records]) => { const details = append(panel, 'details', 'loss-category-drilldown'); details.dataset.aggregation = 'record-count-only'; details.dataset.contributingRecordIds = records.map(record => record.loss_id).join(','); const summary = append(details, 'summary'); append(summary, 'span', '', category); append(summary, 'strong', '', String(records.length)); const unknown = records.filter(record => record.quantity === null || record.quantity === undefined || record.quantity === '').length; if (unknown) append(details, 'p', 'loss-summary-unknown', `${unknown} record${unknown === 1 ? '' : 's'} with unknown quantity. Unknown does not mean zero.`); const list = append(details, 'ul', 'loss-summary-records'); records.forEach(record => { const item = append(list, 'li'); const link = append(item, 'a', '', publicNarrative(record.item, record.loss_id)); link.href = `#loss-${String(record.loss_id).replace(/[^A-Za-z0-9_-]/g, '-')}`; append(item, 'small', '', ` ${plainLabel(record.status, 'Status unresolved')} · ${lossQuantityLabel(record)}`); }); }); });
  visualSweepInsertAfterStatus(article, section);
}

function enhanceEconomyVisual(article, context) {
  if (article.querySelector('[data-economic-viz]')) return;
  const payload = modelData(context.model, 'ledger.economics') || {};
  const outlook = payload.forecast_context || payload.economicOutlook || payload.economic_outlook || {};
  const rows = asArray(outlook.rows);
  if (!rows.length) {
    const notice = createStateNotice(context, { variant: 'dependency-unavailable', title: 'Comparable economic snapshots unavailable', message: 'Atlas cannot render the economic comparison because the current public model does not contain comparable recorded snapshots.', accounting: 'No values are interpolated or invented to fill the missing series.' });
    visualSweepInsertAfterStatus(article, notice); return;
  }
  const sourceRecords = new Map(asArray(context.model.sources && context.model.sources.records).map(record => [record.source_id, record]));
  const sourceDate = id => { const record = sourceRecords.get(id) || {}; return String(record.publication_date || record.date || '').slice(0, 10); };
  const sanctionRecords = recordArray(modelData(context.model, 'gate3.economics')).filter(record => /sanction|ofac|secondary[- ]sanction/i.test(JSON.stringify(record))).filter(record => /^2026-/.test(String(record.date || record.event_date || ''))).sort((a, b) => String(a.date || a.event_date).localeCompare(String(b.date || b.event_date)));
  const section = element(context.documentObject, 'section', 'economic-snapshot-dashboard analytical-hero');
  section.dataset.economicViz = 'year-timeline-snapshots'; section.dataset.futureScenario = 'no-new-change-flat'; section.dataset.interpolation = 'recorded-snapshots-only'; section.dataset.sanctionEffect = 'timing-only-no-inferred-values';
  append(section, 'h2', '', '2026 economic snapshot and pressure timeline');
  append(section, 'p', 'section-note', 'Each line connects recorded forecast snapshots point-to-point. The label at the left shows the starting forecast; the label at the right shows the latest forecast. The change is in the key above the chart. After the latest forecast snapshot, the dashed segment holds that value flat through December as a simple “what if nothing else changed” reference—not a forecast. Sanction markers show timing only: a sanction date is not treated as a GDP data point unless a published forecast exists for that date.');
  const palette = ['var(--text-primary)', 'var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)', 'var(--series-5)', 'var(--series-6)'];
  const seriesColors = rows.map((row, index) => row.country === 'Iran' ? palette[0] : palette[1 + (index % (palette.length - 1))]);
  const seriesKey = append(section, 'div', 'economic-series-key'); seriesKey.setAttribute('aria-label', 'Economy series key');
  rows.forEach((row, index) => {
    const item = append(seriesKey, 'span', 'economic-series-key-item');
    const swatch = append(item, 'span', 'economic-series-swatch', ''); swatch.style.setProperty('--economic-series-color', seriesColors[index]); swatch.setAttribute('aria-hidden', 'true');
    append(item, 'strong', '', row.country);
    const rawDelta=Number(row.delta); const delta=Number.isFinite(rawDelta) ? rawDelta : Number(row.current) - Number(row.prewar); const deltaText=(delta > 0 ? '+' : '') + delta.toFixed(1) + ' pp';
    append(item, 'span', 'economic-series-key-value', Number(row.prewar).toFixed(1) + '% → ' + Number(row.current).toFixed(1) + '% · ' + deltaText);
  });
  append(section, 'p', 'economic-scroll-cue', 'On smaller screens, scroll horizontally to follow all 12 months. The economy key stays visible above the chart.');
  const chart = append(section, 'div', 'economic-year-chart'); chart.dataset.economicYear = '2026';
  const monthRow = append(chart, 'div', 'economic-year-months'); ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].forEach(month => append(monthRow, 'span', '', month));
  const svg = context.documentObject.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1200 620'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', '2026 economic forecast snapshots for Iran and Gulf economies, with sanctions dates and a November 3 U.S. midterm election reference line. Dashed future segments hold the latest published forecast flat through December if nothing else changes.');
  svg.classList.add('economic-year-svg'); chart.append(svg);
  const ns = 'http://www.w3.org/2000/svg';
  const make = (name, attrs = {}) => { const node = context.documentObject.createElementNS(ns, name); Object.entries(attrs).forEach(([key, value]) => { if (key === 'style' && node.style) node.style.cssText = String(value); else node.setAttribute(key, String(value)); }); svg.append(node); return node; };
  const yearStart = Date.parse('2026-01-01T00:00:00Z'); const yearEnd = Date.parse('2026-12-31T00:00:00Z');
  const evidenceDate = String(context.model.release && context.model.release.current_osint_cutoff || '2026-09-27').slice(0, 10);
  const left = 300, right = 850, top = 64, bottom = 570, width = right - left, height = bottom - top;
  const xFor = date => Math.max(0, Math.min(1, (Date.parse(String(date).slice(0, 10) + 'T00:00:00Z') - yearStart) / (yearEnd - yearStart)));
  const values = rows.flatMap(row => [Number(row.prewar), Number(row.current)]).filter(Number.isFinite);
  const yMin = Math.floor(Math.min(-10, ...values) - 1); const yMax = Math.ceil(Math.max(6, ...values) + 1);
  const yFor = value => 1 - (Number(value) - yMin) / (yMax - yMin);
  [0, .25, .5, .75, 1].forEach(frac => make('line', { x1: left + width * frac, y1: top, x2: left + width * frac, y2: bottom, class: 'economic-grid-line' }));
  const electionDate = '2026-11-03'; const electionX = left + width * xFor(electionDate);
  make('line', { x1: electionX, y1: top, x2: electionX, y2: bottom, class: 'economic-election-line' });
  const electionLabel = make('text', { x: electionX + 6, y: top + 16, class: 'economic-election-label' }); electionLabel.textContent = 'Nov. 3 · U.S. midterm election';
  const evidenceX = left + width * xFor(evidenceDate);
  make('line', { x1: evidenceX, y1: top, x2: evidenceX, y2: bottom, class: 'economic-current-line' });
  const evidenceLabel = make('text', { x: evidenceX - 6, y: bottom - 34, class: 'economic-current-label', 'text-anchor': 'end' }); evidenceLabel.textContent = 'Record ends ' + readableDate(evidenceDate);
  sanctionRecords.forEach(record => {
    const date = String(record.date || record.event_date).slice(0, 10); const x = left + width * xFor(date);
    // Sanctions are ticks along the foot of the chart. Their names are in the list below, where they can be read.
    const tick = make('line', { x1: x, y1: bottom - 20, x2: x, y2: bottom, class: 'economic-sanction-line' });
    const name = context.documentObject.createElementNS(ns, 'title'); name.textContent = readableDate(date) + ' · ' + publicNarrative(record.metric || record.topic || record.title, 'Sanctions action'); tick.append(name);
  });
  if (sanctionRecords.length) make('text', { x: left + 6, y: bottom - 6, class: 'economic-current-label' }).textContent = sanctionRecords.length + ' sanctions steps';
  make('line', { x1: left, y1: top + height * yFor(0), x2: right, y2: top + height * yFor(0), class: 'economic-zero-line' });
  make('text', { x: left + (right - left) * 0.62, y: top + height * yFor(0) + 20, class: 'economic-current-label' }).textContent = 'No growth';
  const plottedSeries = rows.map((row, index) => {
    const dates = asArray(row.source_ids).map(sourceDate).filter(date => /^2026-/.test(date)).sort();
    const explicit = asArray(row.snapshots).map(point => ({ date: String(point.date || '').slice(0, 10), value: Number(point.value) })).filter(point => /^2026-/.test(point.date) && Number.isFinite(point.value)).sort((a, b) => a.date.localeCompare(b.date));
    const snapshots = explicit.length >= 2 ? explicit : [
      { date: dates[0] || '2026-01-01', value: Number(row.prewar) },
      { date: dates[dates.length - 1] || evidenceDate, value: Number(row.current) }
    ];
    const points=snapshots.map(point=>({ ...point, x:left + width*xFor(point.date), y:top + height*yFor(point.value) }));
    return { row, index, snapshots, points, start: points[0], end: points[points.length - 1] };
  });
  const distributeLabels = (items, selector, gap = 34) => {
    const sorted=items.map(item=>({ index:item.index, y:selector(item) })).sort((a,b)=>a.y-b.y);
    const minY=top+18, maxY=bottom-12;
    sorted.forEach((item,i)=>{ item.labelY=Math.max(item.y,minY,i?sorted[i-1].labelY+gap:minY); });
    for(let i=sorted.length-1;i>=0;i--){ const ceiling=maxY-(sorted.length-1-i)*gap; sorted[i].labelY=Math.min(sorted[i].labelY,ceiling); }
    return new Map(sorted.map(item=>[item.index,item.labelY]));
  };
  const startLabelY=distributeLabels(plottedSeries,item=>item.start.y);
  const endLabelY=distributeLabels(plottedSeries,item=>item.end.y);
  plottedSeries.forEach(({ row, index, snapshots, points, start, end }) => {
    const lineClass = row.country === 'Iran' ? 'economic-line iran' : 'economic-line';
    const seriesStyle = 'stroke:' + seriesColors[index];
    const path=make('path', { d: points.map((point,pointIndex)=>(pointIndex?'L ':'M ')+point.x+' '+point.y).join(' '), class: lineClass, style: seriesStyle, 'data-economic-series': row.country, 'data-snapshot-count': snapshots.length });
    path.setAttribute('aria-label', row.country + ': ' + snapshots.length + ' recorded forecast snapshots');
    make('line', { x1: end.x, y1: end.y, x2: right, y2: end.y, class: lineClass + ' scenario', style: seriesStyle });
    points.forEach((point,pointIndex)=>make('circle', { cx: point.x, cy: point.y, r: pointIndex===points.length-1 && row.country === 'Iran' ? 6 : 4.5, class: pointIndex===points.length-1 && row.country === 'Iran' ? 'economic-point iran' : 'economic-point', style: 'fill:' + seriesColors[index], 'data-economic-snapshot': row.country }));
    const startY=startLabelY.get(index), endY=endLabelY.get(index);
    make('line', { x1: 272, y1: startY, x2: start.x - 7, y2: start.y, class: 'economic-label-leader', style: seriesStyle });
    const startLabel=make('text', { x: 10, y: startY + 5, class: row.country === 'Iran' ? 'economic-start-label iran' : 'economic-start-label', style: 'fill:' + seriesColors[index] });
    startLabel.textContent = row.country + ' · ' + Number(row.prewar).toFixed(1) + '%';
    make('line', { x1: end.x + 7, y1: end.y, x2: 878, y2: endY, class: 'economic-label-leader', style: seriesStyle });
    const rawDelta=Number(row.delta); const delta=Number.isFinite(rawDelta) ? rawDelta : Number(row.current) - Number(row.prewar); const deltaText=(delta > 0 ? '+' : '') + delta.toFixed(1) + ' pp';
    const endLabel=make('text', { x: 886, y: endY + 5, class: row.country === 'Iran' ? 'economic-end-label iran' : 'economic-end-label', style: 'fill:' + seriesColors[index] });
    endLabel.textContent = row.country + ' · ' + Number(row.current).toFixed(1) + '%';
  });
  const legend = append(section, 'div', 'economic-chart-legend');
  append(legend, 'span', 'economic-legend observed', 'Recorded forecast snapshots'); append(legend, 'span', 'economic-legend scenario', 'If nothing else changed'); append(legend, 'span', 'economic-legend sanctions', 'Sanctions timing — not an inferred GDP point'); append(legend, 'span', 'economic-legend election', 'Nov. 3 election reference');
  const electionNote = append(section, 'p', 'economic-election-note', 'The Nov. 3 line is a calendar reference only. It does not imply that the election causes, ends, or changes the economic trend.'); electionNote.dataset.electionDate = electionDate;
  if (sanctionRecords.length) {
    const markers = append(section, 'details', 'economic-sanction-markers'); append(markers, 'summary', '', 'Sanctions markers (' + sanctionRecords.length + ')');
    const list = append(markers, 'div', 'record-list two-column-list');
    sanctionRecords.forEach(record => addProvenanceCard(list, context, { kicker: readableDate(record.date || record.event_date), title: publicNarrative(record.metric || record.topic, 'Sanctions action'), text: publicNarrative(record.observed_state || record.finding || record.summary), meta: publicNarrative(record.causation_note || record.methodology_note, 'Timing is shown; causal effect is not assumed.'), item: record }));
  }
  const numeric = append(section, 'details', 'economic-numeric-equivalent'); append(numeric, 'summary', '', 'Recorded values and sources');
  append(numeric, 'p', '', publicNarrative(outlook.note, 'These are reported comparison snapshots; no values are inferred between them.'));
  const table = append(numeric, 'table'); const thead = append(table, 'thead'); const hr = append(thead, 'tr');
  ['Economy', 'Earlier snapshot', 'Latest snapshot', 'Change'].forEach(label => { const th = append(hr, 'th', '', label); th.scope = 'col'; });
  const tbody = append(table, 'tbody'); rows.forEach(row => { const tr = append(tbody, 'tr'); const th = append(tr, 'th', '', row.country); th.scope = 'row'; append(tr, 'td', '', Number(row.prewar).toFixed(1) + '%'); append(tr, 'td', '', Number(row.current).toFixed(1) + '%'); append(tr, 'td', '', (Number(row.delta) > 0 ? '+' : '') + Number(row.delta).toFixed(1) + ' pp'); });
  visualSweepInsertAfterStatus(article, section);
}

function agreementOrdinal(position) { const value = Number(position); if (!Number.isFinite(value)) return null; if (value <= 20) return { index: 0, label: 'Strongly favored Iran' }; if (value <= 40) return { index: 1, label: 'Leaned Iran' }; if (value <= 60) return { index: 2, label: 'Mixed / split' }; if (value <= 80) return { index: 3, label: 'Leaned U.S. / coalition' }; return { index: 4, label: 'Strongly favored U.S. / coalition' }; }

function enhanceMouVisual(article, context) {
  if (article.querySelector('[data-agreement-balance]')) return;
  const hormuz = modelData(context.model, 'analysis.hormuz') || {}; const tracks = asArray(hormuz.mou_position_tracks); if (!tracks.length) return;
  const section = element(context.documentObject, 'section', 'agreement-balance-matrix analytical-hero'); section.dataset.agreementBalance = 'existing-position-derived'; append(section, 'h2', '', 'Agreement balance by term'); append(section, 'p', 'section-note', 'The five labels show the recorded balance for each term: 0–20 strongly Iran; >20–40 leaned Iran; >40–60 mixed/split; >60–80 leaned U.S./coalition; >80 strongly U.S./coalition. Terms without a supported balance stay unscored.');
  const list = append(section, 'div', 'agreement-term-list'); const labels = ['Strongly Iran', 'Leaned Iran', 'Mixed / split', 'Leaned U.S.', 'Strongly U.S.'];
  tracks.forEach(track => { const row = append(list, 'article', 'agreement-term-row'); row.dataset.clause = String(track.clause); append(row, 'h3', '', `${track.clause}. ${publicNarrative(track.topic, 'Agreement term')}`); const ordinal = track.scorable ? agreementOrdinal(track.position) : null; const state = append(row, 'div', 'agreement-ordinal'); state.setAttribute('role', 'img'); state.setAttribute('aria-label', ordinal ? `${ordinal.label}; recorded balance ${track.position} of 100` : 'No supported balance finding'); labels.forEach((label, index) => { const cell = append(state, 'span', `agreement-state${ordinal && ordinal.index === index ? ' selected' : ''}`, label); cell.setAttribute('aria-hidden', 'true'); }); append(row, 'p', 'agreement-current-balance', ordinal ? `${ordinal.label} · recorded balance ${track.position}/100` : 'No supported balance finding'); if (track.later_marker && Number.isFinite(Number(track.later_marker.position))) { const later = agreementOrdinal(track.later_marker.position); const compare = append(row, 'div', 'agreement-before-after'); append(compare, 'span', '', `At signing: ${ordinal ? ordinal.label : 'No supported balance finding'}`); append(compare, 'span', '', `Later: ${later ? later.label : 'No supported balance finding'}`); append(compare, 'p', '', publicNarrative(track.later_marker.text)); } else if (track.current_status) append(row, 'p', 'record-status', publicNarrative(track.current_status)); const details = append(row, 'details', 'agreement-term-detail'); append(details, 'summary', '', 'Term, concessions and evidence'); addFactList(details, [['Iran sought', publicNarrative(track.iran_max)], ['MOU result', publicNarrative(track.mou)], ['U.S. / coalition sought', publicNarrative(track.us_max)], ['Atlas finding', publicNarrative(track.analysis)], ['Current status', publicNarrative(track.current_status)]]); if (asArray(track.sources).length) details.append(EvidenceDrawer.create(context, { source_ids: asArray(track.sources) })); });
  visualSweepInsertAfterStatus(article, section);
}

function applyVisualSweep(article, context) {
  article.dataset.visualSweep = 'phase10-approved'; article.classList.add(`visual-route-${context.route.key.replace(/\./g, '-')}`);
  if (context.route.key === 'timeline.war') enhanceTimelineVisual(article, context);
  if (context.route.key === 'military.campaigns') enhanceCampaignVisual(article, context);
  if (context.route.key === 'hormuz.shipping') enhanceShippingVisual(article, context);
  if (context.route.key === 'military.losses') enhanceLossLedgerVisual(article, context);
  if (context.route.key === 'hormuz.economy') enhanceEconomyVisual(article, context);
  if (context.route.key === 'talks.mou') enhanceMouVisual(article, context);
}

  function applyPageSectionRegistry(article, context) {
    const definitions = pageSectionsFor(context.route);
    if (!definitions.length) return;
    article.dataset.guideArchetype = context.route.archetype || 'standard';
    const sections = [...article.querySelectorAll(':scope > section, :scope > details')];
    definitions.forEach(definition => {
      const match = sections.find(node => {
        const heading = node.querySelector(':scope > h2, :scope > summary');
        return heading && heading.textContent.trim() === definition.heading;
      });
      if (!match) return;
      match.id = definition.id;
      match.dataset.guideSection = definition.id;
    });
  }

  function preparePage(owner) {
    return context => {
      const article = owner(context);
      addSafeAtAGlance(article, context);
      addEvidenceClocks(article, context);
      applyPresentationDisclosure(article, context);
      applyVisualSweep(article, context);
      applyPageSectionRegistry(article, context);
      if (!pageSectionsFor(context.route).length) addPageLocalNavigation(article, context);
      return article;
    };
  }

  const PAGE_OWNERS = Object.freeze({
    OverviewPage: preparePage(OverviewPage),
    ActorsPage: preparePage(ActorsPage),
    TimelinePage: preparePage(TimelinePage),
    ChronologyPage: preparePage(ChronologyPage),
    CampaignsPage: preparePage(CampaignsPage),
    FacilitiesPage: preparePage(FacilitiesPage),
    WeaponsPage: preparePage(WeaponsPage),
    LossesPage: preparePage(LossesPage),
    ImageryPage: preparePage(ImageryPage),
    HormuzOverviewPage: preparePage(HormuzOverviewPage),
    ShippingPage: preparePage(ShippingPage),
    EconomyPage: preparePage(EconomyPage),
    SanctionsPage: preparePage(SanctionsPage),
    HormuzNegotiationsPage: preparePage(HormuzNegotiationsPage),
    DiplomacyPage: preparePage(DiplomacyPage),
    MouPage: preparePage(MouPage),
    NuclearPage: preparePage(NuclearPage),
    RegionalDiplomacyPage: preparePage(RegionalDiplomacyPage),
    ObjectivesPage: preparePage(ObjectivesPage),
    PositionChangesPage: preparePage(PositionChangesPage),
    IranMessagingPage: preparePage(IranMessagingPage),
    ClaimChecksPage: preparePage(ClaimChecksPage),
    InformationEnvironmentPage: preparePage(InformationEnvironmentPage),
    WebOfLiesPage: preparePage(WebOfLiesPage),
    SourcesPage: preparePage(SourcesDirectoryPage),
    MethodPage: preparePage(MethodPage),
    ArchivePage: preparePage(ArchivePage)
  });

  function navigationLink(documentObject, route, currentRoute, className) {
    const link = element(documentObject, 'a', className || '', route.label);
    link.href = routeHref(route.key);
    link.dataset.routeKey = route.key;
    if (route.key === currentRoute.key) link.setAttribute('aria-current', 'page');
    return link;
  }

  function sectionLink(documentObject, currentRoute, definition) {
    const link = element(documentObject, 'a', 'context-anchor', definition.label);
    link.href = routeHref(currentRoute.key, { ...currentRoute.params, section: definition.id });
    link.dataset.sectionId = definition.id;
    if (currentRoute.params.section === definition.id) link.setAttribute('aria-current', 'location');
    return link;
  }

  // Words, keys and name placement shared by the charts and maps.
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const isDay = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value));
  const isMonth = value => /^\d{4}-\d{2}$/.test(String(value));
  const monthName = value => `${MONTHS[Number(String(value).slice(5, 7)) - 1]} ${String(value).slice(0, 4)}`;
  const dayName = value => `${MONTHS[Number(String(value).slice(5, 7)) - 1]} ${Number(String(value).slice(8, 10))}`;
  const shown = row => row.display === undefined ? Number(row.value).toLocaleString('en-US') : String(row.display);

  // Every step between the first and last label, so a stretch with no record keeps its place on the axis.
  function calendar(first, last, unit) {
    const steps = []; const at = new Date(`${first}${unit === 'month' ? '-01' : ''}T12:00:00Z`);
    for (let guard = 0; guard < 5000; guard += 1) {
      const label = at.toISOString().slice(0, unit === 'month' ? 7 : 10);
      steps.push(label);
      if (label >= last) break;
      if (unit === 'month') at.setUTCMonth(at.getUTCMonth() + 1); else at.setUTCDate(at.getUTCDate() + 1);
    }
    return steps;
  }

  const FACILITY_WORDS = { RED: 'Whole base inoperable', YELLOW: 'Damaged, parts inoperable', BLUE: 'Damaged, operable', GREEN: 'Untouched', PRESUMED_OPERABLE: 'Presumed operating, not verified', PREWAR_DRAWDOWN: 'Withdrawn before the war' };

  // The key names only what this map shows.
  function createLegend(section, routes, points) {
    const kinds = new Set(points.map(point => point.properties.kind));
    const states = new Set(points.map(point => point.properties.operationalStatus).filter(Boolean));
    const modes = new Set(routes.map(route => String(route.mode || '').toLowerCase()));
    const entries = [['military', 'Military or strike'], ['shipping', 'Shipping'], ['facility', 'Facility or loss']].filter(([kind]) => kinds.has(kind))
      .concat(Object.entries(FACILITY_WORDS).filter(([state]) => states.has(state)).map(([state, label]) => [`state-${state.toLowerCase().replace(/_/g, '-')}`, label]))
      .concat([['maritime', 'Sea route, schematic'], ['pipeline', 'Pipeline, schematic'], ['rail', 'Rail, schematic']].filter(([mode]) => modes.has(mode)))
      .concat(points.length > 1 ? [['count', 'Records that share a place. Select the number to list them']] : []);
    if (!entries.length) return;
    const legend = append(section, 'div', 'visualization-legend map-legend');
    legend.setAttribute('role', 'group');
    legend.setAttribute('aria-label', 'Map legend');
    entries.forEach(([mark, label]) => {
      const item = append(legend, 'span', 'visualization-legend-item');
      const sign = append(item, 'i', `map-key map-key--${mark}`); sign.setAttribute('aria-hidden', 'true');
      append(item, 'span', '', label);
    });
    routeLines(section, routes);
  }

  // Pictures that carry the story of the war pages. Each one draws records the page already holds:
  // one mark is one record, a gap is named, and a mark leads to the record behind it.
  const STORY_TOPICS = ['Military', 'Hormuz', 'Economy', 'Diplomacy', 'Losses and damage', 'Wider record'];

  function storyFrame(host, title, meaning, name) {
    const section = append(host, 'section', `story-visual story-${name}`);
    append(section, 'h3', '', title);
    const note = append(section, 'p', 'plain-meaning'); append(note, 'strong', '', 'What this means'); note.append(meaning);
    return section;
  }

  function openRecord(target) {
    if (!target) return;
    target.hidden = false;
    for (let node = target; node; node = node.parentElement) if (node.tagName === 'DETAILS') node.open = true;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.scrollIntoView({ block: 'center' }); target.focus({ preventScroll: true });
  }

  const dayNumber = value => Date.parse(`${String(value).slice(0, 10)}T12:00:00Z`) / 86400000;
  const share = (value, low, high) => `${Math.max(0, Math.min(100, (value - low) / (high - low) * 100)).toFixed(3)}%`;

  function monthRuler(host, first, last) {
    const ruler = append(host, 'div', 'story-months'); ruler.setAttribute('aria-hidden', 'true');
    calendar(first, last, 'day').filter(day => day.endsWith('-01')).forEach(day => {
      append(ruler, 'span', '', monthName(day).slice(0, 3)).style.left = share(dayNumber(day), dayNumber(first), dayNumber(last) + 1);
    });
    return ruler;
  }

  // Each phase is as wide as its wording. Phases overlap because the record says they did.
  function phaseBands(host, first, last, phases) {
    const list = append(host, 'ol', 'story-phases');
    phases.forEach(([name, when, from, through]) => {
      const row = append(list, 'li');
      const band = append(row, 'span', 'story-phase'); append(band, 'strong', '', name); append(band, 'small', '', when);
      const line = append(row, 'i', 'story-phase-line'); line.setAttribute('aria-hidden', 'true');
      const low = dayNumber(first); const high = dayNumber(last) + 1; const start = parseFloat(share(dayNumber(from), low, high)); const end = parseFloat(share(dayNumber(through) + 1, low, high));
      if (start < 55) band.style.marginLeft = `${start}%`; else { band.style.marginRight = `${100 - end}%`; band.style.textAlign = 'right'; }
      line.style.marginLeft = share(dayNumber(from), low, high);
      line.style.width = share(dayNumber(through) + 1 - Math.max(low, dayNumber(from)), 0, high - low);
    });
    return list;
  }

  function attackerOnRecord(value) {
    return { IRAN: 'Iran', IRAN_ALLEGED: 'Iran, alleged or assessed', IRAN_ASSESSED: 'Iran, alleged or assessed', HEZBOLLAH: 'Hezbollah', USA: 'United States', US_ISR_COMBINED_ATTRIBUTION_UNRESOLVED: 'United States or Israel, not settled' }[value] || 'Not established';
  }

  function strikeLanes(host, strikes) {
    const dated = strikes.filter(strike => isDay(strike.event_date));
    if (!dated.length) return null;
    const section = storyFrame(host, 'Who each strike record names, and when', 'Each mark is one strike record on the day it happened. The last row matters most: for many strikes, the record does not establish who did it.', 'strikes');
    const days = dated.map(strike => strike.event_date).sort(); const first = days[0]; const last = days[days.length - 1];
    const chart = append(section, 'div', 'story-lanes'); monthRuler(chart, first, last);
    const order = ['Iran', 'Iran, alleged or assessed', 'Hezbollah', 'United States', 'United States or Israel, not settled', 'Not established'];
    order.forEach(name => {
      const rows = dated.filter(strike => attackerOnRecord(strike.actor) === name).sort((a, b) => a.event_date.localeCompare(b.event_date));
      if (!rows.length) return;
      const lane = append(chart, 'div', 'story-lane'); lane.dataset.settled = String(!/alleged|not settled|Not established/.test(name));
      const label = append(lane, 'p', 'story-lane-name', name); append(label, 'strong', '', ` ${rows.length}`);
      const track = append(lane, 'div', 'story-track'); track.setAttribute('role', 'img');
      track.setAttribute('aria-label', `${name}: ${rows.length} strike records, ${dayName(rows[0].event_date)} to ${dayName(rows[rows.length - 1].event_date)}`);
      const stacked = new Map(); let deepest = 0;
      rows.forEach(strike => {
        // Marks that would touch stand on top of each other, so none is hidden.
        const slot = Math.floor((dayNumber(strike.event_date) - dayNumber(first)) / 5); const level = stacked.get(slot) || 0; stacked.set(slot, level + 1); deepest = Math.max(deepest, level);
        const mark = append(track, 'i', 'story-mark'); mark.title = `${dayName(strike.event_date)}: ${publicNarrative(strike.name, 'Strike record')}`;
        mark.style.left = share(slot * 5 + 2.5, 0, dayNumber(last) + 5 - dayNumber(first)); mark.style.setProperty('--level', String(level));
      });
      track.style.setProperty('--levels', String(deepest + 1));
    });
    append(section, 'p', 'chart-hint', `Marks stack in five-day steps so that none is hidden. These strike records run from ${dayName(first)} to ${dayName(last)}. Later attacks are in All Events.`);
    const separate = dated.filter(strike => strike.operational_effect).length;
    const steps = append(section, 'ol', 'story-steps');
    [[strikes.length, 'strike records', 'An attack happened and a source documents it.'],
      [strikes.filter(strike => strike.impact_grade || strike.effect).length, 'describe what was seen', 'Damage, casualties, an interception, or no confirmed impact.'],
      [separate, 'carry a separate finding on the operating result', separate ? 'The rest leave it open.' : 'None of these records does. The operating result stays open unless another record establishes it.']
    ].forEach(([value, label, note]) => { const step = append(steps, 'li'); step.dataset.empty = String(!value); append(step, 'strong', '', String(value)); append(step, 'span', '', label); append(step, 'p', '', note); });
    return section;
  }

  function facilityBoard(host, rows, words, open) {
    const section = storyFrame(host, 'Every tracked site, one tile each', 'Most tiles have a broken outline. Those sites are assumed to be working, or their status is not classified. Only the solid tiles rest on a confirmed finding.', 'sites');
    const groups = new Map();
    rows.forEach(row => { const place = publicNarrative(row.record.country || row.record.host, 'Country not stated'); if (!groups.has(place)) groups.set(place, []); groups.get(place).push(row); });
    const alone = [...groups].filter(([, sites]) => sites.length === 1);
    alone.forEach(([place]) => groups.delete(place));
    if (alone.length) groups.set('One site each', alone.map(([place, [site]]) => ({ ...site, place })));
    const board = append(section, 'div', 'story-board');
    [...groups].sort((a, b) => (a[0] === 'One site each') - (b[0] === 'One site each') || b[1].length - a[1].length || a[0].localeCompare(b[0])).forEach(([place, sites]) => {
      const group = append(board, 'section', 'story-board-group'); append(group, 'h4', '', place);
      const list = append(group, 'ul');
      sites.sort((a, b) => words.order.indexOf(a.state) - words.order.indexOf(b.state)).forEach(site => {
        const tile = append(append(list, 'li'), 'button', 'story-site'); tile.type = 'button'; tile.dataset.state = site.state.toLowerCase().replace(/_/g, '-');
        append(tile, 'i', `story-site-mark ${words.states[site.state][1]}`).setAttribute('aria-hidden', 'true');
        append(tile, 'strong', '', publicNarrative(site.record.name || site.record.facility_name, site.id)); append(tile, 'small', '', [site.place, words.states[site.state][0]].filter(Boolean).join(': '));
        tile.addEventListener('click', () => openRecord(open(site.id)));
      });
    });
    return section;
  }

  function launchTally(host) {
    const section = storyFrame(host, 'One attack, followed as far as the record goes', 'Jordan first said two of 20 missiles got through and hit empty ground. Later reporting showed damaged aircraft. The first count was not the whole story.', 'tally');
    const row = append(section, 'div', 'story-dots'); row.setAttribute('role', 'img'); row.setAttribute('aria-label', 'Jordan reported 20 ballistic missiles launched: 18 intercepted and 2 fallen in unpopulated areas.');
    for (let index = 0; index < 20; index += 1) append(row, 'i', index < 18 ? 'story-dot is-stopped' : 'story-dot');
    const key = append(section, 'ul', 'story-key');
    [['is-stopped', '18 intercepted, Jordan said'], ['', '2 fell in unpopulated areas, Jordan first said'], ['is-later', 'Aircraft damage, established later. How many missiles caused it is not on record']].forEach(([mark, label]) => { const item = append(key, 'li'); append(item, 'i', `story-dot ${mark}`).setAttribute('aria-hidden', 'true'); append(item, 'span', '', label); });
    return section;
  }

  function launchCounts(host, rows) {
    const known = rows.filter(row => Number(row.quantity) > 0); if (!known.length) return null;
    const section = storyFrame(host, 'What was fired, as far as anyone has counted', 'These are weapons fired, not hits. An open end means “at least this many”. The totals overlap, so they cannot be added up.', 'fired');
    [['Running totals', row => /CUMULATIVE/.test(row.evidence_type)], ['Single events', row => !/CUMULATIVE/.test(row.evidence_type)]].forEach(([title, test]) => {
      const group = known.filter(test).sort((a, b) => b.quantity - a.quantity); if (!group.length) return;
      append(section, 'h4', '', title); const top = group[0].quantity; const list = append(section, 'ul', 'story-bars');
      group.forEach(row => {
        const item = append(list, 'li'); const least = row.quantity_qualifier === '>';
        const name = append(item, 'span', 'story-bar-name', publicNarrative(row.munition, 'Weapon type not stated'));
        append(name, 'small', '', `${publicNarrative(row.actor, 'Actor not stated')}, ${row.period_end && row.period_start !== row.period_end ? `through ${dayName(row.period_end)}` : dayName(row.period_end || row.period_start || row.event_date || '')}`.replace(/, $/, ''));
        const track = append(item, 'span', 'story-bar-track'); const bar = append(track, 'i', least ? 'story-bar is-open' : 'story-bar'); bar.style.width = share(row.quantity, 0, top * 1.35);
        append(track, 'strong', '', `${least ? 'More than ' : ''}${formatNumber(row.quantity)}`);
      });
    });
    append(section, 'p', 'chart-hint', 'The two groups use different scales.');
    return section;
  }

  function lossState(record) {
    const status = String(record.status || '');
    if (/CLAIM|TARGETED|REPORTED|PROBABLE|UNRESOLVED/.test(status) || /DAMAGED_OR_DESTROYED|DESTROYED_OR_(RENDERED|DAMAGED)/.test(status)) return 'open';
    if (/DESTROYED|SUNK|LOST|SEIZED|LOSS_SUPPORTED/.test(status)) return 'gone';
    return /DAMAGED|DISABLED|INOPERABLE/.test(status) ? 'damaged' : 'open';
  }

  function lossTiles(host, losses, sideOf) {
    const section = storyFrame(host, 'Every loss record, one tile each', 'Each tile is one record, and the number is how many items it covers. A question mark means nobody has given a number. These are not scores: the sides were not counted the same way.', 'losses');
    const words = { gone: 'Destroyed, lost or seized', damaged: 'Damaged or disabled', open: 'Reported or claimed, or not settled' };
    const key = append(section, 'ul', 'story-key'); Object.entries(words).forEach(([state, label]) => { const item = append(key, 'li'); append(item, 'i', `story-tile is-${state}`).setAttribute('aria-hidden', 'true'); append(item, 'span', '', label); });
    const groups = new Map(); losses.forEach(record => { const [label] = sideOf(record); if (!groups.has(label)) groups.set(label, []); groups.get(label).push(record); });
    groups.forEach((records, label) => {
      const group = append(section, 'section', 'story-tile-group'); append(group, 'h4', '', `${label}: ${records.length} records`);
      Object.entries(words).forEach(([state, word]) => {
        const matching = records.filter(record => lossState(record) === state); if (!matching.length) return;
        const row = append(group, 'div', 'story-tile-row'); append(row, 'p', '', `${word} (${matching.length})`); const list = append(row, 'ul');
        matching.forEach(record => {
          const count = record.quantity === null || record.quantity === undefined || record.quantity === '' ? '?' : formatNumber(record.quantity);
          const tile = append(append(list, 'li'), 'button', `story-tile is-${state}`, count); tile.type = 'button'; tile.dataset.lossTile = record.loss_id;
          tile.title = publicNarrative(record.item, 'Loss record'); tile.setAttribute('aria-label', `${tile.title}. ${plainLabel(record.status, 'Status unresolved')}. ${lossQuantityLabel(record)}. Open the record.`);
          tile.addEventListener('click', () => openRecord(host.ownerDocument.getElementById(`loss-${String(record.loss_id).replace(/[^A-Za-z0-9_-]/g, '-')}`)));
        });
      });
    });
    return section;
  }

  // A schematic route is drawn as what it is: named stops in order, with no claim about distance.
  function routeLines(section, routes) {
    const named = routes.map(route => ({ route, stops: routeContextLabels([route]).map(stop => stop.label) })).filter(row => row.stops.length > 1);
    if (!named.length) return;
    const host = append(section, 'section', 'story-visual story-routes'); append(host, 'h3', '', 'The same routes, stop by stop');
    append(host, 'p', 'chart-hint', 'Stops are in order. The spacing does not show distance, and no line shows how much is moving.');
    named.forEach(({ route, stops }) => {
      const row = append(host, 'div', 'story-route'); row.dataset.mode = String(route.mode || '').toLowerCase(); append(row, 'h4', '', publicNarrative(route.name, 'Route'));
      const list = append(row, 'ol'); stops.forEach(stop => append(list, 'li', '', stop));
    });
  }

  // Records that share a place are counted there. The points themselves never move.
  function countPlaces(map, points) {
    const box = map.getContainer(); if (!box || !points.length || typeof box.querySelectorAll !== 'function') return [];
    const groups = [];
    points.forEach(point => {
      const at = map.project(point.geometry.coordinates); const near = groups.find(group => Math.hypot(group.x - at.x, group.y - at.y) < 34);
      if (near) near.points.push(point); else groups.push({ x: at.x, y: at.y, points: [point] });
    });
    box.querySelectorAll('.map-count').forEach(node => node.remove());
    return groups.filter(group => group.points.length > 1).map(group => {
      const status = group.points.some(point => point.properties.operationalStatus); const size = status ? 20 : Math.min(48, 20 + Math.sqrt(group.points.length) * 5);
      const badge = append(box, 'button', `map-count${status ? ' map-count--corner' : ''}`, String(group.points.length)); badge.type = 'button';
      badge.setAttribute('aria-label', `${group.points.length} records at or near this place. List them.`);
      badge.style.cssText = `left:${group.x + (status ? 11 : 0)}px;top:${group.y - (status ? 11 : 0)}px;width:${size}px;height:${size}px`;
      badge.addEventListener('click', event => { event.stopPropagation(); listPlace(box, group.points); });
      return [group.x - size / 2, group.y - size / 2, group.x + size / 2, group.y + size / 2];
    });
  }

  function listPlace(box, points) {
    const section = box.closest('.guide-maplibre-view'); if (!section) return;
    const old = section.querySelector('.map-place-list'); if (old) old.remove();
    const panel = element(box.ownerDocument, 'section', 'map-place-list'); box.closest('.visualization-shell').after(panel);
    const heading = append(panel, 'h3', '', `${points.length} records at or near this place`); heading.tabIndex = -1;
    const list = append(panel, 'ul');
    points.forEach(point => { const button = append(append(list, 'li'), 'button', 'map-imagery-button', publicNarrative(point.properties.title, 'Mapped record')); button.type = 'button'; button.addEventListener('click', () => { if (section._atlasFocusIndex) section._atlasFocusIndex(Number(point.properties.recordIndex)); section.scrollIntoView({ block: 'start' }); }); });
    const close = append(panel, 'button', 'action', 'Close this list'); close.type = 'button'; close.addEventListener('click', () => { panel.remove(); box.focus(); });
    heading.focus();
  }

  const StoryVisual = Object.freeze({ phaseBands, strikeLanes, facilityBoard, launchTally, launchCounts, lossTiles, openRecord });

  // Shows as many place names as fit without covering each other. The most important go first.
  function placeNames(map, names, points) {
    const zoom = map.getZoom(); const { clientWidth: width = 0, clientHeight: height = 0 } = map.getContainer() || {};
    const budget = zoom < 3.2 ? (width <= 480 ? 4 : 7) : zoom < 5.2 ? (width <= 480 ? 9 : 18) : names.length;
    // The strait is what most of these maps are about, so its name is placed before any other.
    const rank = row => /Strait of Hormuz/.test(row.node.textContent) ? -1 : row.priority;
    const taken = []; const named = []; let count = 0;
    const dots = points.map(point => map.project(point.geometry.coordinates)).map(at => [at.x - 8, at.y - 8, at.x + 8, at.y + 8]); taken.push(...countPlaces(map, points));
    const hits = (box, others) => others.some(other => box[0] < other[2] && box[2] > other[0] && box[1] < other[3] && box[3] > other[1]);
    names.slice().sort((a, b) => rank(a) - rank(b)).forEach(row => {
      const eligible = (row.priority <= 2 || zoom >= 5.2) && (row.priority <= 0 || count < budget);
      // One place gets one name, so "Israel" and "Israel / Palestinian territories" never stand together.
      const text = row.node.textContent; const twice = named.some(other => other.startsWith(text) || text.startsWith(other));
      row.node.hidden = !eligible || twice;
      if (row.node.hidden) return;
      const at = map.project(row.marker.getLngLat()); const w = row.node.offsetWidth / 2 + 3; const h = row.node.offsetHeight / 2 + 2;
      // A name may step aside a little to leave a marker or another name clear.
      const places = [[0, 0], [0, -h - 6], [0, h + 6], [w + 8, 0], [-w - 8, 0], [0, -2 * h - 16], [0, 2 * h + 16], [w + 26, 0], [-w - 26, 0], [w, -h - 16], [-w, -h - 16], [w, h + 16], [-w, h + 16], [w + 40, -h - 24], [-w - 40, -h - 24]]
        .map(([dx, dy]) => ({ dx, dy, box: [at.x + dx - w, at.y + dy - h, at.x + dx + w, at.y + dy + h] }))
        .filter(({ box }) => box[0] >= 0 && box[1] >= 0 && box[2] <= width && box[3] <= height && !hits(box, taken));
      const place = places.find(({ box }) => !hits(box, dots)) || places[0];
      row.node.hidden = !place;
      if (!place) return;
      row.marker.setOffset([place.dx, place.dy]);
      taken.push(place.box); named.push(text);
      if (row.priority > 0) count += 1;
    });
  }

  function appendChartEquivalent(section, rows, options) {
    const details = append(section, 'details', 'visualization-text-equivalent');
    const equivalentKey = options && options.key || 'chart-values';
    details.dataset.phase1ChartEquivalent = equivalentKey;
    details.dataset.phase5ChartEquivalent = equivalentKey;
    append(details, 'summary', '', options && options.valuesLabel || 'Numeric values for this chart');
    if (options && options.numericNote) append(details, 'p', '', options.numericNote);
    const table = append(details, 'table');
    append(table, 'caption', '', options && options.tableCaption || options && options.title || 'Chart values');
    const thead = append(table, 'thead');
    const hr = append(thead, 'tr');
    const ch = append(hr, 'th', '', options && options.categoryLabel || 'Category'); ch.scope = 'col';
    const vh = append(hr, 'th', '', options && options.valueLabel || 'Value'); vh.scope = 'col';
    const tbody = append(table, 'tbody');
    asArray(rows).forEach(row => {
      const tr = append(tbody, 'tr');
      const th = append(tr, 'th', '', String(row.label)); th.scope = 'row';
      append(tr, 'td', '', row.display === undefined ? String(row.value) : String(row.display));
    });
    return details;
  }

  function appendTextEquivalent(section, context, records, routes, ia, relatedRecords, imagery, recordTitle) {
    const equivalent = append(section, 'details');
    equivalent.dataset.phase5MapEquivalent = 'locations';
    equivalent.dataset.phase6MapEquivalent = 'geography';
    const mapped = [];
    asArray(records).forEach(record => {
      const point = ia.MapView.pointFromRecord(record, context.services.locationResolver, asArray(relatedRecords));
      if (point && Number.isFinite(Number(point.lat)) && Number.isFinite(Number(point.lon))) mapped.push({ record, point });
    });
    append(equivalent, 'summary', '', `Text equivalent for this map (${mapped.length} locations)`);
    const list = append(equivalent, 'ul');
    mapped.forEach(item => append(list, 'li', '', `${String(item.point.label || recordTitle(item.record))} · ${String(item.point.precision || 'recorded location')} · ${recordTitle(item.record)}`));
    asArray(routes).forEach(route => {
      const authority = String(route.authority_class || '').replaceAll('_', ' ').toLowerCase();
      append(list, 'li', '', `${String(route.name || route.id || route.route_id || 'Route')} · ${authority || 'route'} · ${String(route.note || route.description || '')}`.trim());
    });
    asArray(imagery).forEach(item => {
      const placement = item.tier === 'A'
        ? 'image available at mapped location'
        : item.tier === 'B'
          ? 'mapped site footprint'
          : item.tier === 'C'
            ? 'location confirmed; source links available'
            : 'source links available; location not confirmed';
      append(list, 'li', '', `${item.evidenceRecord && item.evidenceRecord.observation_id ? 'Physical damage observation' : String(item.record && item.record.imagery_type || 'Imagery evidence')} · ${recordTitle(item.evidenceRecord)} · ${placement}${item.point ? ` · ${item.point.label} · ${item.point.precision}` : ''}`);
    });
    return equivalent;
  }

  function imageryControlLabel(item, recordTitle) {
    const record = item && item.record || {};
    const evidence = item && item.evidenceRecord || {};
    const nested = evidence.event && typeof evidence.event === 'object' ? evidence.event : {};
    const date = String(
      record.capture_date || record.publication_date || record.imagery_date || record.date ||
      evidence.imagery_date || evidence.date || evidence.event_date || nested.event_date || ''
    ).trim();
    const kind = evidence.observation_id
      ? 'Physical damage observation'
      : String(record.imagery_type || evidence.imagery_type || 'Imagery evidence');
    // A record without a written title is named by its place. Its identifier stays in the text equivalent.
    const title = recordTitle(evidence); const place = item && item.point && item.point.label;
    const named = /^BDA-[A-Z0-9-]+$/.test(title) ? title.replace(/^BDA-(FAC-)?[A-Z]{2,3}-/, '').replace(/-/g, ' ').toLowerCase().replace(/^./, letter => letter.toUpperCase()).replace(/\blng\b/i, 'LNG') : title;
    return [date, kind, place && /^[A-Z0-9-]+$/.test(title) ? place : named].filter(Boolean).join(' · ');
  }

  const VisualAid = Object.freeze({ appendChartEquivalent, appendTextEquivalent, imageryControlLabel, isDay, isMonth, monthName, dayName, shown, calendar, createLegend, placeNames });

  function foldText(value) {
    return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '');
  }

  const PublicNavigation = Object.freeze({
    renderPrimary(documentObject, currentRoute) {
      const nav = element(documentObject, 'nav', 'primary-nav');
      nav.setAttribute('aria-label', 'Primary');
      const list = append(nav, 'ul');
      PRIMARY_SECTIONS.forEach(primary => {
        const item = append(list, 'li');
        const defaultRoute = routesForPrimary(primary.id)[0];
        const link = navigationLink(documentObject, { ...defaultRoute, label: primary.label }, currentRoute);
        link.dataset.place = primary.id;
        link.dataset.short = primary.short || primary.label;
        if (primary.id === currentRoute.primary) link.setAttribute('aria-current', 'page');
        item.append(link);
      });
      return nav;
    },
    renderContext(documentObject, currentRoute) {
      const nav = element(documentObject, 'nav', 'context-nav');
      nav.setAttribute('aria-label', `${currentRoute.primaryLabel} navigation`);
      const list = append(nav, 'ul', 'context-nav-list');
      routesForPrimary(currentRoute.primary).forEach(route => {
        const item = append(list, 'li', 'context-route-item');
        item.append(navigationLink(documentObject, route, currentRoute, 'context-route'));
      });
      const sections = pageSectionsFor(currentRoute);
      if (sections.length) {
        const divider = append(list, 'li', 'context-nav-divider', '');
        divider.setAttribute('aria-hidden', 'true');
        sections.forEach(definition => {
          const item = append(list, 'li', 'context-anchor-item');
          item.append(sectionLink(documentObject, currentRoute, definition));
        });
      }
      return nav;
    },
    renderContentsRail(documentObject, currentRoute) {
      const sections = pageSectionsFor(currentRoute);
      if (!sections.length) return null;
      const nav = element(documentObject, 'nav', 'page-contents-rail');
      nav.setAttribute('aria-label', 'On this page');
      append(nav, 'h2', '', 'On this page');
      const list = append(nav, 'ul');
      sections.forEach(definition => {
        const item = append(list, 'li');
        item.append(sectionLink(documentObject, currentRoute, definition));
      });
      return nav;
    },
    // Every page of the Guide in one panel, with this page's own sections first.
    renderContents(documentObject, currentRoute) {
      const body = element(documentObject, 'div', 'contents-body');
      const findLabel = append(body, 'label', 'contents-find', 'Find a page');
      const find = append(findLabel, 'input');
      find.type = 'search'; find.autocomplete = 'off';
      const none = append(body, 'p', 'contents-none', 'No page has that name.');
      none.hidden = true; none.setAttribute('role', 'status');
      const groups = append(body, 'div', 'contents-groups');
      const group = (title, links, className) => {
        const section = append(groups, 'section', className || '');
        append(section, 'h3', '', title);
        const list = append(section, 'ul');
        links.forEach(link => append(list, 'li').append(link));
        return { section, title, items: links.map(link => ({ link, item: link.parentNode })) };
      };
      const sections = pageSectionsFor(currentRoute);
      const made = sections.length ? [group(`On this page: ${currentRoute.label}`, sections.map(definition => sectionLink(documentObject, currentRoute, definition)), 'contents-here')] : [];
      PRIMARY_SECTIONS.forEach(primary => made.push(group(primary.label, routesForPrimary(primary.id).map(route => navigationLink(documentObject, route, currentRoute)))));
      find.addEventListener('input', () => {
        const wanted = foldText(find.value.trim());
        let any = false;
        made.forEach(({ section, title, items }) => {
          const whole = foldText(title).includes(wanted);
          let shown = 0;
          items.forEach(({ link, item }) => { const match = whole || foldText(link.textContent).includes(wanted); if (item) item.hidden = !match; if (match) shown += 1; });
          section.hidden = !shown; any = any || shown > 0;
        });
        none.hidden = any;
      });
      return body;
    },
    renderSecondary(documentObject, currentRoute) { return this.renderContext(documentObject, currentRoute); },
    renderMobile(documentObject, currentRoute) { return this.renderContext(documentObject, currentRoute); }
  });

  function themeTone(name, fallback) {
    const page = root.document && root.document.documentElement;
    if (!page || typeof root.getComputedStyle !== 'function') return fallback;
    const styles = root.getComputedStyle(page);
    return styles && typeof styles.getPropertyValue === 'function' && styles.getPropertyValue(name).trim() || fallback;
  }

  // The theme follows the device. A reader's choice is stored only while it differs from the device.
  const ThemeChoice = Object.freeze({
    KEY: 'guideTheme',
    device() { return Boolean(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches); },
    stored() { try { const value = root.localStorage && root.localStorage.getItem(ThemeChoice.KEY); return value === 'dark' || value === 'light' ? value : ''; } catch (_) { return ''; } },
    isDark() { const chosen = ThemeChoice.stored(); return chosen ? chosen === 'dark' : ThemeChoice.device(); },
    apply(documentObject) {
      const page = documentObject && documentObject.documentElement; if (!page || !page.dataset) return;
      const chosen = ThemeChoice.stored(); if (chosen) page.dataset.theme = chosen; else delete page.dataset.theme;
    },
    choose(documentObject, dark) {
      try {
        if (dark === ThemeChoice.device()) root.localStorage.removeItem(ThemeChoice.KEY);
        else root.localStorage.setItem(ThemeChoice.KEY, dark ? 'dark' : 'light');
      } catch (_) { /* storage is optional */ }
      ThemeChoice.apply(documentObject);
      if (!ThemeChoice.stored() && dark !== ThemeChoice.device() && documentObject.documentElement) documentObject.documentElement.dataset.theme = dark ? 'dark' : 'light';
    }
  });
  if (root.document) ThemeChoice.apply(root.document);

  const AppShell = Object.freeze({
    create(documentObject) {
      const app = element(documentObject, 'div', 'atlas-app guide-shell');
      app.dataset.component = 'GuideShell';
      const skip = append(app, 'button', 'skip-link', 'Skip to content');
      skip.type = 'button';
      const chrome = append(app, 'header', 'guide-chrome');
      const masthead = append(chrome, 'div', 'guide-masthead');
      const brand = append(masthead, 'a', 'brand');
      brand.href = routeHref(DEFAULT_ROUTE_KEY);
      append(brand, 'span', 'brand-title', 'The 2026 Iran War Guide');
      const primaryHost = append(masthead, 'div', 'primary-nav-host');
      const search = append(masthead, 'form', 'guide-search');
      search.setAttribute('role', 'search');
      const searchLabel = append(search, 'label', 'guide-search-label');
      append(searchLabel, 'span', 'visually-hidden', 'Search all events');
      const searchField = append(searchLabel, 'input');
      searchField.type = 'search'; searchField.placeholder = 'Search all events'; searchField.autocomplete = 'off';
      search.addEventListener('submit', event => {
        event.preventDefault();
        const wanted = String(searchField.value || '').trim();
        if (root.location) root.location.hash = routeHref('timeline.chronology', wanted ? { event: wanted } : {});
      });
      const contentsButton = append(masthead, 'button', 'contents-toggle', 'Contents');
      contentsButton.type = 'button';
      contentsButton.setAttribute('aria-haspopup', 'dialog');
      const contentsPanel = append(app, 'dialog', 'contents-panel');
      contentsPanel.setAttribute('aria-label', 'Contents');
      const contentsHead = append(contentsPanel, 'div', 'contents-head');
      append(contentsHead, 'h2', '', 'Contents');
      const contentsClose = append(contentsHead, 'button', 'contents-close', 'Close');
      contentsClose.type = 'button';
      const allPagesHost = append(contentsPanel, 'div', 'contents-host');
      const closeContents = () => { if (contentsPanel.open && typeof contentsPanel.close === 'function') contentsPanel.close(); };
      contentsButton.addEventListener('click', () => {
        if (contentsPanel.open || typeof contentsPanel.showModal !== 'function') return;
        contentsPanel.showModal();
        contentsPanel.querySelector('input')?.focus?.();
      });
      contentsClose.addEventListener('click', closeContents);
      contentsPanel.addEventListener('click', event => {
        if (event.target === contentsPanel || event.target?.closest?.('a')) closeContents();
      });
      const themeButton = append(masthead, 'button', 'theme-toggle');
      themeButton.type = 'button';
      const currentlyDark = () => { const set = documentObject.documentElement && documentObject.documentElement.dataset && documentObject.documentElement.dataset.theme; return set ? set === 'dark' : ThemeChoice.device(); };
      const nameTheme = () => { themeButton.textContent = currentlyDark() ? 'Light' : 'Dark'; themeButton.setAttribute('aria-label', currentlyDark() ? 'Light theme' : 'Dark theme'); };
      nameTheme();
      themeButton.addEventListener('click', () => {
        ThemeChoice.choose(documentObject, !currentlyDark());
        nameTheme();
        if (root.CustomEvent && root.dispatchEvent) root.dispatchEvent(new root.CustomEvent('guidethemechange'));
      });
      const contextHost = append(chrome, 'div', 'context-nav-host');
      const layout = append(app, 'div', 'guide-layout');
      const main = append(layout, 'main', 'page-host');
      main.id = 'main-content';
      main.tabIndex = -1;
      const contentsHost = append(layout, 'aside', 'page-contents-host');
      contentsHost.setAttribute('aria-label', 'Page contents');
      const focusMain = () => main.focus();
      skip.addEventListener('click', focusMain);
      skip.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        focusMain();
      });
      const footer = append(app, 'footer', 'page-footer');
      return { app, primaryHost, contextHost, main, contentsHost, allPagesHost, footer };
    }
  });

  function mount(options) {
    const settings = options || {}; const documentObject = settings.documentObject || root.document; const windowObject = settings.windowObject || root; const rootElement = settings.rootElement; const routeRuntime = settings.routeRuntime; const state = settings.state; invariant(documentObject && rootElement && routeRuntime && typeof routeRuntime.forRoute === 'function', 'Public IA mount requires a document, root element, and guarded route runtime'); const firstRoute = parseRoute(windowObject.location && windowObject.location.hash); const firstAccess = routeRuntime.forRoute(firstRoute); if (rootElement.__atlasRouteController) rootElement.__atlasRouteController.destroy(); const shell = AppShell.create(documentObject); rootElement.replaceChildren(shell.app); rootElement.className = 'atlas-ready'; rootElement.dataset.status = 'ready'; rootElement.setAttribute('aria-busy', 'false'); let previousRouteKey = null; let currentServices = firstAccess.services;
    const renderRoute = (focusHeading, prepared) => { const route = parseRoute(windowObject.location && windowObject.location.hash); const access = prepared && prepared.routeKey === route.key ? prepared.access : routeRuntime.forRoute(route); const model = access.model; currentServices = access.services; if (!route.canonical && windowObject.history && windowObject.location) windowObject.history.replaceState(null, '', routeHref(route.key, route.params)); const context = { documentObject, windowObject, model, services: access.services, state, route }; shell.primaryHost.replaceChildren(PublicNavigation.renderPrimary(documentObject, route)); shell.contextHost.replaceChildren(PublicNavigation.renderContext(documentObject, route)); const contents = PublicNavigation.renderContentsRail(documentObject, route); shell.contentsHost.replaceChildren(...(contents ? [contents] : [])); shell.allPagesHost.replaceChildren(PublicNavigation.renderContents(documentObject, route)); const page = PAGE_OWNERS[route.owner](context); shell.main.replaceChildren(page); shell.footer.replaceChildren(); append(shell.footer, 'span', '', `Evidence current through ${formatEvidenceClock(model.release.current_osint_cutoff)}. Historical review fixed at ${formatEvidenceClock(model.release.gate2_evidence_cutoff)}. `); const archive = append(shell.footer, 'a', '', 'Archive'); archive.href = routeHref('evidence.archive'); state.routeKey = route.key; state.pageOwner = route.owner; state.primarySection = route.primaryLabel; state.secondaryPage = route.label; documentObject.title = `${route.title} · The 2026 Iran War Guide`; if (focusHeading && previousRouteKey && previousRouteKey !== route.key) { const heading = shell.main.querySelector('h1'); if (heading) heading.focus(); } previousRouteKey = route.key; return route; };
    const onHashChange = () => renderRoute(true); windowObject.addEventListener('hashchange', onHashChange); const initialRoute = renderRoute(false, { routeKey: firstRoute.key, access: firstAccess }); const controller = Object.freeze({ render: () => renderRoute(false), current: () => parseRoute(windowObject.location && windowObject.location.hash), services: () => currentServices, destroy: () => windowObject.removeEventListener('hashchange', onHashChange), initialRoute }); rootElement.__atlasRouteController = controller; return controller;
  }

  return Object.freeze({
    themeTone, DEFAULT_ROUTE_KEY, PRIMARY_SECTIONS, ROUTE_DEFINITIONS, ROUTES, ROUTE_ALIASES, PAGE_SECTION_DEFINITIONS, DATASET_LABELS, DISPLAY_TERMS, AFFILIATED_ACTORS, PERSON_PROFILES, PAGE_OWNERS, ThemeChoice, AppShell, PublicNavigation, EvidenceDrawer, ActorIdentity, EvidenceStatus, MapView, eventTemporalValues, eventEvidenceValues, formatEvidenceClock, propositionStatusLabel, knowledgeJudgmentDisplay, objectiveChangeLabel, lossQuantityLabel, materialAssetClass, displayTerm, publicNarrative, recordDay, VisualAid, StoryVisual, routeHref, parseRoute, routesForPrimary, pageSectionsFor, modelData, recordArray, sortActorDirectory, validateRegistry, mount
  });
}));
