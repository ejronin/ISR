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
  const MACHINE_TOKEN_PATTERN = /(?<!@)\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g;
  const ANY_MACHINE_TOKEN_PATTERN = /(?<!@)\b[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+\b/g;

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
    { key: 'military.weapons', primary: 'war', slug: 'weapons', path: "/war/weapons/", navOrder: 5, modelPage: 'military_record', label: "Air, Missiles & Drones", title: "Air, Missiles & Drones", owner: 'WeaponsPage', dataKeys: ['ledger.munitions_expenditure', 'reconciliation.strikes', 'ledger.attrition_series', 'current.material_losses', 'analysis.asset_display', 'forensic.loss_envelopes', 'forensic.aviation_reconciliation', 'current.chronology'], related: ['military.campaigns', 'military.losses'] },
    { key: 'military.losses', primary: 'war', slug: 'losses', path: "/war/losses/", navOrder: 6, modelPage: 'military_record', label: "Casualties & Losses", title: "Casualties & Losses", owner: 'LossesPage', dataKeys: ['current.material_losses', 'forensic.loss_envelopes', 'forensic.leadership_casualties', 'forensic.aviation_reconciliation', 'forensic.pilot_rescue_timeline', 'analysis.asset_display', 'analysis.casualty_corrections', 'gate3.casualties', 'current.chronology'], related: ['military.weapons', 'evidence.method'] },
    { key: 'military.imagery', primary: 'war', slug: 'imagery', path: "/war/damage-images/", navOrder: 7, modelPage: 'military_record', label: "Damage Images", title: "Damage Images", owner: 'ImageryPage', dataKeys: ['current.chronology', 'ledger.bda_overlays', 'ledger.facilities', 'forensic.facility_claim_audits', 'forensic.damage_observations', 'gate3.facilities'], related: ['military.facilities', 'military.campaigns', 'evidence.method'] },

    { key: 'hormuz.overview', primary: 'themes', slug: 'overview', path: "/themes/hormuz/", navOrder: 1, modelPage: 'hormuz_economy', label: "Hormuz", title: "Hormuz & Economy", owner: 'HormuzOverviewPage', dataKeys: ['analysis.hormuz', 'analysis.sanctions_network', 'ledger.shipping', 'gate3.shipping', 'current.chronology'], related: ['hormuz.shipping', 'hormuz.economy', 'hormuz.sanctions', 'hormuz.talks', 'talks.mou'] },
    { key: 'hormuz.shipping', primary: 'themes', slug: 'shipping', path: "/themes/shipping/", navOrder: 2, modelPage: 'hormuz_economy', label: "Shipping & Trade", title: "Shipping & Trade", owner: 'ShippingPage', dataKeys: ['ledger.shipping', 'analysis.oil_routes', 'analysis.hormuz', 'current.material_losses', 'gate3.shipping', 'current.chronology'], related: ['hormuz.overview', 'hormuz.economy', 'hormuz.sanctions', 'hormuz.talks', 'military.losses'] },
    { key: 'hormuz.economy', primary: 'themes', slug: 'economy', path: "/themes/economy/", navOrder: 3, modelPage: 'hormuz_economy', label: "Oil & Economic Effects", title: "Oil & Economic Effects", owner: 'EconomyPage', dataKeys: ['ledger.economics', 'analysis.china_oil_shift', 'analysis.oil_routes', 'analysis.sanctions_network', 'gate3.economics'], related: ['hormuz.shipping', 'hormuz.sanctions', 'hormuz.overview'] },
    { key: 'hormuz.sanctions', primary: 'themes', slug: 'sanctions', path: "/themes/sanctions/", navOrder: 4, modelPage: 'hormuz_economy', label: "Sanctions & Economy", title: "Sanctions & Impact", owner: 'SanctionsPage', dataKeys: ['analysis.sanctions_network', 'ledger.economics', 'gate3.economics', 'current.chronology'], related: ['hormuz.overview', 'hormuz.economy', 'hormuz.shipping', 'hormuz.talks'] },
    { key: 'hormuz.talks', primary: 'diplomacy', slug: 'talks', path: "/diplomacy/hormuz/", navOrder: 2, modelPage: 'hormuz_economy', label: "Current Hormuz Talks", title: "Current Hormuz Talks", owner: 'HormuzNegotiationsPage', dataKeys: ['current.chronology', 'analysis.hormuz', 'gate3.diplomacy'], related: ['talks.mou', 'talks.overview', 'hormuz.shipping', 'hormuz.sanctions'] },

    { key: 'talks.overview', primary: 'diplomacy', slug: 'overview', path: "/diplomacy/overview/", navOrder: 1, modelPage: 'diplomacy_mou', label: "Overview", title: "Diplomacy & Outcomes", owner: 'DiplomacyPage', dataKeys: ['ledger.agreements', 'ledger.diplomacy', 'gate3.agreements', 'gate3.diplomacy', 'current.chronology', 'analysis.hormuz'], related: ['talks.mou', 'talks.nuclear', 'talks.regional'] },
    { key: 'talks.mou', primary: 'diplomacy', slug: 'june-mou', path: "/diplomacy/june-mou/", navOrder: 3, modelPage: 'diplomacy_mou', label: "June MOU", title: "June MOU", owner: 'MouPage', dataKeys: ['analysis.hormuz', 'analysis.endgame_public_view'], related: ['hormuz.talks', 'talks.nuclear', 'objectives.outcomes'] },
    { key: 'talks.nuclear', primary: 'diplomacy', slug: 'nuclear', path: "/diplomacy/nuclear/", navOrder: 4, modelPage: 'diplomacy_mou', label: "Nuclear Talks", title: "Nuclear Talks", owner: 'NuclearPage', dataKeys: ['analysis.iran_messaging', 'analysis.endgame_public_view', 'gate3.diplomacy'], related: ['talks.overview', 'talks.mou', 'objectives.positions'] },
    { key: 'talks.regional', primary: 'diplomacy', slug: 'regional', path: "/diplomacy/regional/", navOrder: 5, modelPage: 'diplomacy_mou', label: "Regional Diplomacy", title: "Regional Diplomacy", owner: 'RegionalDiplomacyPage', dataKeys: ['ledger.agreements', 'gate3.agreements', 'gate3.diplomacy'], related: ['talks.overview', 'hormuz.talks', 'start.actors'] },

    { key: 'objectives.outcomes', primary: 'diplomacy', slug: 'outcomes', path: "/diplomacy/outcomes/", navOrder: 6, modelPage: 'objectives_position_changes', label: "Goals & Results", title: "Goals & Results", owner: 'ObjectivesPage', dataKeys: ['analysis.iran_outcomes', 'analysis.iran_messaging', 'analysis.endgame_us_objectives', 'analysis.endgame_objective_corrections', 'gate3.diplomacy'], related: ['objectives.positions', 'objectives.iran', 'talks.mou'] },
    { key: 'objectives.positions', primary: 'diplomacy', slug: 'positions', path: "/diplomacy/positions/", navOrder: 7, modelPage: 'objectives_position_changes', label: "Position Changes", title: "Position Changes", owner: 'PositionChangesPage', dataKeys: ['analysis.endgame_us_objectives', 'analysis.iran_messaging', 'gate3.diplomacy'], related: ['objectives.outcomes', 'objectives.iran', 'timeline.chronology'] },
    { key: 'objectives.iran', primary: 'diplomacy', slug: 'iran-position', path: "/diplomacy/iran-position/", navOrder: 8, modelPage: 'objectives_position_changes', label: "Iran's Position", title: "Iran's Position", owner: 'IranMessagingPage', dataKeys: ['analysis.iran_messaging', 'gate3.diplomacy'], related: ['objectives.positions', 'talks.overview', 'evidence.information'] },

    { key: 'evidence.claims', primary: 'intelligence', slug: 'claims', path: "/intelligence/claims/", navOrder: 1, modelPage: 'claims_sources', label: "Claim Checks", title: "Claim Checks", owner: 'ClaimChecksPage', dataKeys: ['current.claims', 'current.chronology'], related: ['evidence.information', 'evidence.sources', 'timeline.chronology'] },
    { key: 'evidence.information', primary: 'intelligence', slug: 'information', path: "/intelligence/lie-ledger/", navOrder: 2, modelPage: 'claims_sources', label: "Lie Ledger", title: "Lie Ledger", owner: 'InformationEnvironmentPage', dataKeys: ['current.chronology', 'analysis.information_war_claims', 'analysis.influence_networks', 'gate3.lie_ledger', 'gate3.narrative_families', 'gate3.information_chains', 'gate3.source_reliability'], related: ['evidence.web_of_lies', 'evidence.claims', 'objectives.iran', 'evidence.method'] },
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
      .replace(ANY_MACHINE_TOKEN_PATTERN, token => machineTokenLabel(token))
      .split(/([“"][^”"]*[”"])/).map((part, index) => index % 2 ? part : readableUnits(part)).join('');
  }

  // Money and oil are written one way on every page. Words inside quotation marks stay as they were said.
  function readableUnits(value) {
    return value
      .replace(/\bUSD[ /]?(?:per barrel|\/?bbl)\b/g, 'dollars a barrel')
      .replace(/\bUSD (?=\d)/g, '$').replace(/(\$\d[\d,.]*) ?m\b/g, '$1 million').replace(/(\$\d[\d,.]*) ?bn\b/g, '$1 billion')
      .replace(/(\d) ?\/ ?bbl\b/g, '$1 a barrel')
      .replace(/(\d) ?k bpd\b/g, '$1,000 barrels a day').replace(/(\d) ?m bpd\b/g, '$1 million barrels a day').replace(/\bbpd\b/g, 'barrels a day')
      .replace(/(\d) ?mb\/d\b/g, '$1 million barrels a day').replace(/\bIRR (?=\d[\d,]*)([\d,.]*\d)/g, '$1 rials');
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
          }).replace(/(?<=\S\s)(?:OR|AND|And|NO|AS|OF|IN|BY|NOT|Not|TO|ON|AT)\b/g, word => word.toLowerCase()))
      .join('');
  }

  // A record number means nothing to a reader: show its headline and date instead, and keep the number on the element.
  function recordHeadline(context, recordId) {
    // Pages that do not declare the event list get the date only.
    const row = asArray((ROUTES.get(context.route && context.route.key) || {}).dataKeys).includes('current.chronology') ? asArray(context.model.chronology).find(item => item && item.event_id === recordId) : null; const timeline = row && row.timeline || {}; const event = row && row.event || {};
    const text = row ? publicNarrative(timeline.summary || event.summary, '') : ''; const day = timeline.date || event.event_date || (String(recordId).match(/^(?:EV|PRE)-(\d{4})(\d{2})(\d{2})/) || []).slice(1).join('-');
    return text ? `${day ? `${readableDate(day)}: ` : ''}${text}` : day ? `Event on record, ${readableDate(day)}` : String(recordId);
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

  // Flags come from the signed asset list. The page's resolver is kept here so that every shared picture can use the same flags.
  let flagSource = null;
  const SIDE_ALIASES = { 'U.S.': 'us', Turkey: 'tr', UK: 'gb', Iranian: 'ir', IRGC: 'ir', Israeli: 'il', IDF: 'il', CENTCOM: 'us', Pentagon: 'us' };

  function flagImage(documentObject, code) {
    const asset = flagSource && flagSource.resolve(code); if (!asset) return null;
    const flag = element(documentObject, 'img', 'actor-flag'); flag.src = asset.path; flag.alt = `${(Object.entries(STATE_FLAG_CODES).find(([, value]) => value === code) || ['State'])[0]} flag`; flag.width = 24; flag.height = 18; flag.decoding = 'async'; return flag;
  }

  function sideCodes(name) {
    const text = String(name || '');
    return [...Object.entries(STATE_FLAG_CODES), ...Object.entries(SIDE_ALIASES)].map(([state, code]) => [text.search(new RegExp(`(^|[^A-Za-z])${state.replace(/\./g, '\\.')}(?![A-Za-z])`)), code])
      .filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0]).map(([, code]) => code).filter((code, index, all) => all.indexOf(code) === index).slice(0, 3);
  }

  // One way to name a side everywhere: its flag or flags, then its name. A side without a state keeps its name alone.
  function sideTag(host, name, tag = 'span', codes = sideCodes(name)) {
    const node = append(host, tag, 'side-tag'); codes.forEach(code => { const flag = flagImage(host.ownerDocument, code); if (flag) node.append(flag); });
    if (!codes.length && /commercial|ships? at sea/i.test(name)) node.append(guideIcon(host.ownerDocument, 'shipping'));
    append(node, 'span', '', name); return node;
  }

  // The one icon set. Maps, keys, routes and charts all draw from it.
  const ICONS = {
    military: 'M12 1l2.4 6L20 4.500l-2 5.800 5 2.700-5.600 1.800L19 21l-5.200-3L12 23l-1.800-5L5 21l1.600-6.200L1 13l5-2.700L4 4.500 9.600 7z',
    shipping: 'M11 3h2v3h4v5l4 1.500-2.500 6.500c-1.600 0-2-1-3.200-1s-1.700 1-3.300 1-2-1-3.300-1-1.700 1-3.200 1L3 12.500 7 11V6h4z',
    facility: 'M4 21V9l8-6 8 6v12h-5v-6H9v6z', money: 'M2 6h20v12H2zM12 9a3 3 0 100 6 3 3 0 000-6z', picture: 'M9 5L7.500 7.500H3V19h18V7.500h-4.500L15 5zM12 9.500a3.700 3.700 0 110 7.400 3.700 3.700 0 010-7.400z',
    pipeline: 'M2 6h4v3h12V6h4v12h-4v-3H6v3H2z', rail: 'M7 3h10a2 2 0 012 2v10a2 2 0 01-2 2l2 4h-2.500l-1-2h-7l-1 2H5l2-4a2 2 0 01-2-2V5a2 2 0 012-2zM7.500 6v5h9V6zM8 13v2h2v-2zM14 13v2h2v-2z',
    oil: 'M12 2c4 5.500 6.500 8.600 6.500 12.200a6.500 6.500 0 11-13 0C5.500 10.600 8 7.500 12 2z', plane: 'M11 2h2l1 7 8 5v2l-8-2.500-.6 5 2.600 2V22l-4-1-4 1v-1.500l2.600-2-.6-5L2 16v-2l8-5z',
    basket: 'M2 3h4l1 3h15l-3 9H8L5 5H2zM9 17.500a2 2 0 110 4 2 2 0 010-4zM17 17.500a2 2 0 110 4 2 2 0 010-4z', shield: 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z',
    bank: 'M12 2l10 5v2H2V7zM4 11h3v7H4zM10.500 11h3v7h-3zM17 11h3v7h-3zM2 20h20v2H2z', exchange: 'M3 8h13V4l6 6H3zM21 16H8v4l-6-6h19z', growth: 'M3 3h2v16h16v2H3zM7 7l5 5 3-3 6 6-1.500 1.500L15 12l-3 3-6.500-6.500z',
    crypto: 'M6 6h12v12H6zM9 9v6h6V9zM9 2h2v3H9zM13 2h2v3h-2zM9 19h2v3H9zM13 19h2v3h-2zM2 9h3v2H2zM2 13h3v2H2zM19 9h3v2h-3zM19 13h3v2h-3z'
  };
  ICONS.maritime = ICONS.shipping;

  function guideIcon(documentObject, name) {
    const svg = documentObject.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'guide-icon'); svg.setAttribute('aria-hidden', 'true');
    const path = documentObject.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', ICONS[name]); path.setAttribute('fill-rule', 'evenodd'); svg.append(path); return svg;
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
      if (stateFlagResolver) flagSource = stateFlagResolver;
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
          const link = append(itemNode, 'a', '', recordHeadline(context, recordId)); link.dataset.recordId = recordId;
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
      const equivalent = append(section, 'details', 'visualization-text-equivalent');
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
    const matched = String(value || '').match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?Z)?$/);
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
    const support = event.evidence_support || event.evidence_status || ''; const status = EvidenceStatus.create(context.documentObject, { support, dispute: event.dispute_posture || event.disputed_by }); if (!support) { status.dataset.unrated = 'true'; status.firstChild.textContent = 'strength not rated'; status.firstChild.setAttribute('aria-label', 'Evidence support: not rated'); } card.append(status);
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
    const theaterMap = createRepresentativeMap(context, { typeLabel: 'Map of the region', cameraModes: ['theater'], title: 'Where the conflict extends', records: theaterRecords, fallbackViewport: [[11, 32], [40.5, 67.5]], maxZoom: 5, description: `This map shows ${theaterRecords.length.toLocaleString()} recorded events with source-supported locations across the Iran–Gulf–Levant–Red Sea theater. Multiple events at the same location may be grouped; records without reliable coordinates remain in the timeline.` });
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

    const explorer = addSection(frame.article, 'Find who is involved', 'content-section actor-explorer');
    append(explorer, 'p', 'section-note', 'Only countries are drawn on the map. Armed groups and organizations are in the list below, because no single point would be true for them.');
    const stateActors = directory.filter(actor => actor.affiliation_type === 'state' && actor.entity_type !== 'person');
    const renderer = root && root.AtlasVisualizationRenderer;
    if (renderer && typeof renderer.createRegionMap === 'function' && stateActors.length) {
      explorer.append(renderer.createRegionMap(context, {
        typeLabel: 'MAP',
        title: 'Countries in the record',
        description: 'Countries appear on the reference map by recorded affiliation.',
        regions: stateActors.map(actor => ({ actorId: actor.actor_id, name: actor.parent_state || actor.canonical_name }))
      }));
    }

    const controls = append(explorer, 'form', 'actor-controls phase1-actor-controls');
    controls.addEventListener('submit', event => event.preventDefault());
    const searchLabel = append(controls, 'label', '', 'Search everyone in the list');
    const search = append(searchLabel, 'input'); search.type = 'search'; search.placeholder = 'Search by name, role or affiliation';
    const familyLabel = append(controls, 'label', '', 'Show');
    const family = append(familyLabel, 'select');
    append(family, 'option', '', 'All actors').value = '';
    groupDefinitions.forEach(group => { const option = append(family, 'option', '', group.title); option.value = group.key; });
    const resultCount = append(controls, 'p', 'filter-result-count'); resultCount.setAttribute('aria-live', 'polite');

    const detail = append(explorer, 'aside', 'actor-selected-detail');
    append(detail, 'p', 'card-kicker', 'Your selection');
    const detailHost = append(detail, 'div', 'actor-selected-detail-host');
    const renderDetail = actor => {
      detailHost.replaceChildren();
      if (!actor) {
        append(detailHost, 'p', 'empty-state', 'Choose a name in the list, or a country on the map.');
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

    const index = addSection(frame.article, 'Everyone on record', 'content-section actor-index');
    append(index, 'p', 'section-note', 'Grouped by what they are. Choose a name to see its role.');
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
          typeLabel: 'Recorded events, by day',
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
    append(periodSummary, 'p', 'card-kicker', 'The chosen dates');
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
        typeLabel: 'Places in the chosen dates',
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
        typeLabel: 'Recorded activity, by month',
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
    const strikes = recordArray(modelData(context.model, 'reconciliation.strikes')); frame.article.append(createRepresentativeMap(context, { typeLabel: 'Strikes on the map', cameraModes: ['theater', 'gulf'], title: 'Strike geography', records: strikes, description: `${strikes.length.toLocaleString()} documented strike locations are plotted. Location precision follows the source record.` })); renderUnplottedRegionalEvents(frame.article, context, 'military');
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
      typeLabel: 'Bases and infrastructure on the map',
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
        typeLabel: 'How much is recorded',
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
    const expenditure = recordArray(modelData(context.model, 'ledger.munitions_expenditure')); const attrition = modelData(context.model, 'ledger.attrition_series'); const chartRenderer = root && root.AtlasVisualizationRenderer; const materialLosses = recordArray(modelData(context.model, 'current.material_losses')); const assetDisplay = modelData(context.model, 'analysis.asset_display'); const envelopes = modelData(context.model, 'forensic.loss_envelopes'); const rule = addSection(frame.article, 'What the counts mean'); append(rule, 'p', 'lead-copy', publicNarrative(modelData(context.model, 'ledger.munitions_expenditure').rule)); launchCounts(rule, expenditure); outcomes(rule, recordArray(modelData(context.model, 'reconciliation.strikes')), materialLosses, context.route.params.outcome); const quantitative = addSection(frame.article, 'Supported expenditure series'); append(quantitative, 'p', 'section-note', 'Only compatible accepted series are connected. Event-level launches, cumulative snapshots, interceptions, impacts and losses are not merged into one denominator.'); const usSeries = asArray(attrition.series && attrition.series.us_coalition_munitions_expenditure).filter(point => /tomahawk/i.test(String(point.munition || ''))).map(point => ({ label: point.date, value: point.value, display: `${point.qualifier === '>' ? 'More than ' : ''}${formatNumber(point.value)} ${publicNarrative(point.munition)}` })); if (chartRenderer && typeof chartRenderer.createTimeSeries === 'function' && usSeries.length > 1) quantitative.append(chartRenderer.createTimeSeries(context, { typeLabel: 'Totals that can be compared', title: 'Reported U.S. Tomahawk expenditure lower bound', description: 'Later cumulative reporting supersedes earlier cumulative reporting; the values are not added together.', rows: usSeries, axisName: 'Tomahawks', seriesName: 'Reported cumulative lower bound', key: 'weapons-us-tomahawk-series', valuesLabel: 'Accepted Tomahawk cumulative observations', tableCaption: 'Accepted U.S. Tomahawk cumulative observations', categoryLabel: 'Date', valueLabel: 'Reported cumulative count', numericNote: 'This line is limited to the compatible Tomahawk cumulative series and does not include unrelated strike-munition aggregates.' })); const iranOpening = asArray(attrition.series && attrition.series.iran_aligned_munitions_expenditure).filter(point => point.date === '2026-03-04').map(point => ({ label: publicNarrative(point.munition, 'munition'), value: point.value, display: `${point.qualifier === '>' ? 'More than ' : ''}${formatNumber(point.value)}` })); if (chartRenderer && typeof chartRenderer.createCategoryBars === 'function' && iranOpening.length) quantitative.append(chartRenderer.createCategoryBars(context, { typeLabel: 'Opening totals, at least', title: 'Iranian opening expenditure snapshots', description: 'Same accepted cutoff; separate munition families. These bars are not interception or impact counts.', rows: iranOpening, key: 'weapons-iran-opening-snapshot', valuesLabel: 'Accepted opening expenditure lower bounds', tableCaption: 'Iranian opening expenditure lower bounds by munition family', categoryLabel: 'Munition family', valueLabel: 'Reported lower bound', numericNote: 'Launch expenditure is not the same as interception, impact, target hit or destruction.' })); const sides = addSection(frame.article, 'Weapons used'); const columns = append(sides, 'div', 'comparison-grid'); ['U.S./COALITION', 'IRAN/ALIGNED'].forEach(side => { const column = append(columns, 'section', 'comparison-column'); const heading = append(column, 'h3', 'actor-section-heading'); heading.append(context.services.actorIdentity.create(context.documentObject, side === 'U.S./COALITION' ? 'United States' : 'Iran')); append(heading, 'span', '', side === 'U.S./COALITION' ? ' / coalition' : ' / aligned'); expenditure.filter(record => record.side === side).forEach(record => { const card = addProvenanceCard(column, context, { kicker: `${readableDate(record.period_end || record.event_date)} · ${plainLabel(record.evidence_type)}`, title: `${formatQuantity(record)} ${publicNarrative(record.munition)}`, text: publicNarrative(record.note), meta: record.cost_low ? `Recorded cost basis: $${(Number(record.cost_low) / 1e9).toFixed(2)} billion` : plainLabel(record.cost_status, 'No compatible price basis recorded'), item: record }); card.dataset.expenditureId = record.expenditure_id; appendActorIdentities(card, context, [record.actor || record.side]); }); });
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
      typeLabel: 'Where the images were taken',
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
    append(hormuzCard, 'p', 'card-kicker', 'A narrow passage for ships and trade');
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
    append(sanctionsCard, 'p', 'card-kicker', 'Pressure on money and trade');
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
      typeLabel: 'Map and economy',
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
    const dateText = append(selectedEvent, 'p', 'card-kicker', 'No event chosen on the map');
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
      dateText.textContent='No event chosen on the map';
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
    const frame = pageFrame(context, 'Hormuz vessel counts, transits, insurance and commercial access.'); const shipping = mergeCurrentRecords(modelData(context.model, 'ledger.shipping'), modelData(context.model, 'gate3.shipping'), ['shipping_id', 'id']); const hormuz = modelData(context.model, 'analysis.hormuz'); const routeRecords = asArray(modelData(context.model, 'analysis.oil_routes').routes); const materialLosses = recordArray(modelData(context.model, 'current.material_losses')); const shippingMapRecords = asArray(hormuz.current_board_delta).filter(record => /SHIPPING|HORMUZ|IRAN OIL EXPORTS/i.test(String(record.category || ''))); frame.article.append(createRepresentativeMap(context, { typeLabel: 'Shipping and trade routes', cameraModes: ['theater', 'gulf', 'hormuz'], title: 'Shipping pressure and strategic bypass corridors', records: shippingMapRecords, routes: routeRecords, maxZoom: 5, description: 'The map shows Red Sea/Suez maritime context, the Saudi East–West pipeline, and China/Russia–Iran rail routes from the existing corridor records. Every line is simplified. It is not live tracking and is not precise enough for navigation or targeting.' })); renderUnplottedRegionalEvents(frame.article, context, 'maritime'); const renderer = root && root.AtlasVisualizationRenderer; const numericShipping = shipping.filter(record => record.date && typeof record.value === 'number').map(record => ({ label: record.date, value: record.value, display: `${record.value} · ${publicNarrative(record.metric)}` })); const undatedShipping = shipping.filter(record => !record.date); if (renderer && typeof renderer.createTimeSeries === 'function' && numericShipping.length) { const trend = addSection(frame.article, 'Reported traffic observations'); append(trend, 'p', 'section-note', 'These are dated traffic observations from the accepted record. Counts from different sources may cover different kinds of vessels, so they are shown as individual observations rather than a continuous trend.'); if (undatedShipping.length) append(trend, 'p', 'section-note', `${undatedShipping.length.toLocaleString()} shipping observation${undatedShipping.length === 1 ? '' : 's'} in the record ${undatedShipping.length === 1 ? 'has' : 'have'} no established date, so ${undatedShipping.length === 1 ? 'it is' : 'they are'} shown in the record list below and not plotted on this date axis.`); trend.append(renderer.createTimeSeries(context, { typeLabel: 'Ship counts, by date', title: 'Reported traffic observations by date', description: 'Each point is a dated reported count. Because the reports do not always count the same kinds of vessels, the points are not joined into a single trend line.', rows: numericShipping, pointsOnly: true, axisName: 'reported count', key: 'shipping-numeric-observations', valuesLabel: 'Reported traffic observations', tableCaption: 'Reported traffic observations by date', categoryLabel: 'Date', valueLabel: 'Reported count', numericNote: 'These are reported observations, not continuous tracking. Different reports may count different kinds of vessels.' })); } const reading = addSection(frame.article, 'How to read the traffic observations'); append(reading, 'p', 'lead-copy', 'AIS-visible counts are useful observations, not a complete count. AIS-off vessels are outside those visible counts, providers count different vessel categories, and a single successful transit does not show that normal commercial traffic has returned.'); const observations = addSection(frame.article, 'Observed shipping record'); const list = append(observations, 'div', 'record-list'); shipping.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || ''))).forEach(record => addProvenanceCard(list, context, { kicker: readableDate(record.date), title: record.metric && record.value !== undefined ? `${publicNarrative(record.metric)}: ${String(record.value)}` : publicNarrative(record.vessel_name || record.status || 'Shipping update'), text: publicNarrative(record.notes || record.observed_state || record.status), meta: record.baseline ? `Comparison basis: ${publicNarrative(record.baseline)}` : '', item: record })); const routes = addSection(frame.article, 'Alternative routes and trade changes'); append(routes, 'p', '', publicNarrative(modelData(context.model, 'analysis.oil_routes').geometry_policy, 'Route geometry is schematic and describes transport corridors, not live vessel tracks.')); const routeList = append(routes, 'div', 'record-list two-column-list'); routeRecords.forEach(route => { const card = addProvenanceCard(routeList, context, { kicker: `${plainLabel(route.mode, 'Transport mode')} · ${routeAuthority(route) === 'SCHEMATIC_REFERENCE_ROUTE' ? 'Schematic reference route' : plainLabel(routeAuthority(route), 'Documented route')}`, title: publicNarrative(route.name), text: publicNarrative(route.note), technicalId: route.id, technicalIdLabel: 'Stable corridor ID', item: route }); card.dataset.routeId = route.id; card.dataset.routeMode = String(route.mode || '').toLowerCase(); }); const merchantLosses = materialLosses.filter(record => record.side === 'CIVILIAN/COMMERCIAL' || String(record.side || '').includes('COMMERCIAL')); const merchant = addSection(frame.article, 'Merchant-vessel losses'); append(merchant, 'p', 'section-note', `${merchantLosses.length.toLocaleString()} commercial-vessel records remain separate from military equipment totals.`); const merchantDetails = append(merchant, 'details', 'merchant-loss-details'); append(merchantDetails, 'summary', '', `Browse ${merchantLosses.length.toLocaleString()} merchant-vessel records`); const merchantList = append(merchantDetails, 'div', 'record-list two-column-list'); merchantLosses.forEach(record => addLossCard(merchantList, context, record)); renderRelatedLinks(frame.article, context); return frame.article;
  }

  function EconomyPage(context) {
    const frame = pageFrame(context, 'Oil flows, sanctions, insurance, infrastructure and growth forecasts.'); const economics = modelData(context.model, 'ledger.economics'); const currentEconomics = mergeCurrentRecords(economics, modelData(context.model, 'gate3.economics'), ['economic_id', 'id']); const china = modelData(context.model, 'analysis.china_oil_shift'); const oilRouteData = modelData(context.model, 'analysis.oil_routes'); const oilRoutes = asArray(oilRouteData.routes); frame.article.append(createRepresentativeMap(context, { typeLabel: 'Other transport routes', cameraModes: ['theater', 'gulf'], title: 'Ways around the strait', routes: oilRoutes, maxZoom: 5, description: 'One sea route, one pipeline and two railways. The lines are schematic: they join named places and do not follow the exact track.' })); const forecast = addSection(frame.article, '2026 growth forecasts'); addBarChart(forecast, asArray(economics.forecast_context.rows).map(row => ({ label: row.country, value: row.delta, display: `${row.delta > 0 ? '+' : ''}${row.delta.toFixed(1)} points` })), { label: 'Change in 2026 real GDP growth forecasts, percentage points', note: publicNarrative(economics.forecast_context.note) }); const comparison = addSection(frame.article, 'GCC and Iran: forecast changes'); append(comparison, 'p', 'section-note', `${publicNarrative(economics.forecast_context.metric)} These are forecasts, not realized GDP or a measure of military success. Pre-war and current forecasts are compared within the same series.`); const comparisonGrid = append(comparison, 'div', 'comparison-grid economic-comparison'); const forecastRows = asArray(economics.forecast_context.rows); const gccNames = new Set(['Saudi Arabia', 'Oman', 'United Arab Emirates', 'Bahrain', 'Kuwait', 'Qatar']); [['GCC states', forecastRows.filter(row => gccNames.has(row.country))], ['Iran', forecastRows.filter(row => row.country === 'Iran')]].forEach(([label, rows]) => { const column = append(comparisonGrid, 'section', 'comparison-column'); append(column, 'h3', '', label); rows.forEach(row => { const card = addProvenanceCard(column, context, { kicker: 'Forecast · percentage points', title: row.country, text: `Pre-war forecast: ${row.prewar.toFixed(1)}%. Current forecast: ${row.current.toFixed(1)}%. Change: ${row.delta > 0 ? '+' : ''}${row.delta.toFixed(1)} percentage points.`, meta: 'Forecast comparison; not actual GDP output.', item: row }); card.dataset.economicComparisonCountry = row.country; appendActorIdentities(card, context, [row.country]); }); }); const current = addSection(frame.article, 'Recorded economic effects'); const list = append(current, 'div', 'record-list two-column-list'); currentEconomics.slice().reverse().forEach(record => addProvenanceCard(list, context, { kicker: readableDate(record.date), title: publicNarrative(record.topic || record.metric || record.economic_id), text: publicNarrative(record.finding || record.observed_state || record.status), meta: publicNarrative(record.causation_note || record.adjudication || record.status), item: record })); const trade = addSection(frame.article, 'China and trade adaptation'); append(trade, 'p', 'lead-copy', publicNarrative(china.assessment)); const tradeRoutes = append(trade, 'div', 'record-list'); asArray(china.routes).forEach(route => addProvenanceCard(tradeRoutes, context, { kicker: `${plainLabel(route.status)} · ${plainLabel(route.line_class)}`, title: publicNarrative(route.name), text: publicNarrative(route.flow_evidence), meta: publicNarrative(route.note), item: route })); const arcticLinks = asArray(china.linked_existing_routes); if (arcticLinks.length) { const arctic = append(trade, 'details', 'secondary-context arctic-context'); append(arctic, 'summary', '', 'Secondary context: Arctic / Northern Sea Route'); append(arctic, 'p', '', 'Russia’s Arctic oil route to China is relevant as alternative supply context. It is not evidence of Iranian wartime shipments or a measured replacement for lost Iranian volume.'); arcticLinks.forEach(route => { const card = addProvenanceCard(arctic, context, { kicker: 'Contextual link · not mapped', title: route.route_id, text: publicNarrative(route.note), item: route }); card.dataset.arcticRouteId = route.route_id; }); } const corridorIndex = addSection(frame.article, 'Strategic transport corridors'); append(corridorIndex, 'p', '', publicNarrative(oilRouteData.geometry_policy)); const corridorList = append(corridorIndex, 'div', 'record-list two-column-list'); oilRoutes.forEach(route => { const card = addProvenanceCard(corridorList, context, { kicker: `${plainLabel(route.mode)} · Schematic`, title: publicNarrative(route.name), text: publicNarrative(route.note), technicalId: route.id, technicalIdLabel: 'Stable corridor ID', item: route }); card.dataset.economyRouteId = route.id; }); const note = append(frame.article, 'aside', 'scope-note'); append(note, 'strong', '', 'What these numbers do not combine'); append(note, 'p', '', publicNarrative(economics.separation_rule)); renderRelatedLinks(frame.article, context); return frame.article;
  }

  const stateWord = state => ({ 'high-risk': 'High risk', degraded: 'Harder to use', usable: 'Still usable', blocked: 'Blocked' }[state] || 'Not classified');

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

    sanctionsAtWork(frame.article, context);

    const summary = addSection(frame.article, 'What changed', 'content-section sanctions-summary-section');
    append(summary, 'p', 'lead-copy', 'The wartime campaign increasingly targets the routes around sanctioned Iranian actors: financial facilitators, exchange houses, foreign banks, aviation and procurement networks, shipping and insurance structures, digital-asset infrastructure, and industrial suppliers.');
    const summaryGrid = append(summary, 'div', 'sanctions-summary-grid');
    [
      ['What changed', 'The target set widened from Iran itself to more of the middlemen, foreign institutions and commercial routes that keep transactions moving.'],
      ['Why it matters', 'The practical pressure comes when banks and businesses decide Iran-linked business is not worth the compliance, correspondent-banking or market-access risk.'],
      ['What still moves', 'Local-currency trade, barter, digital assets, front companies and third-country settlement remain possible in parts of the network.'],
      ['Evidence rule', 'Being sanctioned restricts an institution. Actual financial losses require separate evidence.']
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
    [['Before', network.why_now && network.why_now.before_now && network.why_now.before_now.before], ['Now', network.why_now && network.why_now.before_now && network.why_now.before_now.now]].forEach(([kicker, item]) => {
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
      typeLabel: 'Sanctions on the map',
      cameraModes: ['theater', 'gulf'],
      title: 'Where the named banks, traders and go-betweens are',
      records: asArray(network.map_nodes),
      pointKind: 'money',
      localSources,
      maxZoom: 4,
      description: 'Each marker stands for a country or city, not an office address.'
    }));

    if (liveSanctions.length) {
      const latest = addSection(frame.article, 'Latest sanctions news');
      append(latest, 'p', 'section-note', 'The newest sanctions entries in the event record, latest first.');
      const latestList = append(latest, 'div', 'record-list');
      liveSanctions.forEach(item => renderEventCard(latestList, item, context, { detail: true, topic: 'Sanctions' }));
    }

    const reach = addSection(frame.article, 'Direct and secondary sanctions, in law');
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
    const routeBreakdown = addSection(frame.article, 'Which routes came under pressure');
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
      const status=append(head,'span','sanctions-route-state',stateWord(item.state));
      status.dataset.sanctionsState=item.state||'unknown';
      const content=append(profile,'div','sanctions-route-profile-content');
      const summary=append(content,'div','sanctions-route-overview');
      const role=append(summary,'section','sanctions-route-field');
      append(role,'h3','','What this route does');
      append(role,'p','',publicNarrative(item.explanation));
      const consequence=append(summary,'section','sanctions-route-field');
      append(consequence,'h3','','What is established');
      append(consequence,'p','','The accepted route model describes this route as: '+stateWord(item.state).toLowerCase()+'. This describes legal/commercial exposure or remaining usability; it is not a measured transaction-loss count.');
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
        append(caseCard,'time','sanctions-route-case-date',action.date ? readableDate(action.date) : 'Date not recorded');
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
        'Recorded state: ' + stateWord(item.state).toLowerCase() + '. ' +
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
      append(item, 'strong', '', stateWord(state));
      append(item, 'span', '', publicNarrative(explanation));
    });

    const cascadeSection = addSection(frame.article, 'Why naming one helper matters');
    append(cascadeSection, 'p', 'lead-copy', 'One little-known go-between can matter a great deal when several banks, suppliers or ships depend on it.');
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
    append(boundary, 'strong', '', 'Being named is not the same as being damaged.');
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
        typeLabel: 'Who took part, on the map',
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
    const frame = pageFrame(context, 'The June MOU was an interim bargain, not a final peace settlement. This page shows what each side wanted, what the text did, what happened afterward and where the agreement stands now.'); const publicView = modelData(context.model, 'analysis.endgame_public_view'); const hormuz = modelData(context.model, 'analysis.hormuz'); const localSources = localSourceMap(publicView); const before = addSection(frame.article, 'What each side wanted'); const wants = append(before, 'div', 'comparison-grid'); ['Iran', 'United States / coalition'].forEach(side => { const column = append(wants, 'section', 'comparison-column'); const heading = append(column, 'h3', 'actor-section-heading'); heading.append(context.services.actorIdentity.create(context.documentObject, side === 'Iran' ? 'Iran' : 'United States')); if (side !== 'Iran') append(heading, 'span', '', ' / coalition'); const values = side === 'Iran' ? hormuz.non_mou_demands.iran : hormuz.non_mou_demands.us; asArray(values).slice(0, 5).forEach(value => { const title = publicNarrative(value && value.demand, '') || itemTitle(value, 'Recorded negotiating demand'); const reason = publicNarrative(value && value.why_absent, ''); const text = reason ? `Not in the deal. ${reason}` : itemSummary(value); addProvenanceCard(column, context, { title, text, item: value, localSources: localSourceMap(hormuz) }); }); }); const exchange = addSection(frame.article, 'What the MOU actually did'); const exchangeGrid = append(exchange, 'div', 'comparison-grid'); Object.entries(publicView.who_got).forEach(([side, gains]) => { const column = append(exchangeGrid, 'section', 'comparison-column'); const heading = append(column, 'h3', 'actor-section-heading'); const actor = /iran/i.test(side) ? 'Iran' : /(u\.s\.|united states|coalition)/i.test(side) ? 'United States' : null; if (actor) { heading.append(context.services.actorIdentity.create(context.documentObject, actor)); if (actor === 'United States' && !/^United States$/i.test(side)) append(heading, 'span', '', ' / coalition'); } else heading.textContent = side; const list = append(column, 'ul', 'method-list'); asArray(gains).forEach(gain => append(list, 'li', '', publicNarrative(gain))); }); const obligations = addSection(frame.article, 'What the agreement required'); append(obligations, 'p', '', 'The interim text combined immediate ceasefire, passage and restraint obligations with final-deal issues that still required negotiation, monitoring and continued performance.'); const obligationGrid = append(obligations, 'div', 'comparison-grid'); const immediate = append(obligationGrid, 'section', 'comparison-column'); append(immediate, 'h3', '', 'Immediate or interim obligations'); [1, 4, 5, 9, 10].map(number => publicView.clauses.find(clause => clause.paragraph === String(number))).filter(Boolean).forEach(clause => addProvenanceCard(immediate, context, { kicker: `Paragraph ${clause.paragraph}`, title: clause.title, text: clause.summary })); const deferred = append(obligationGrid, 'section', 'comparison-column'); append(deferred, 'h3', '', 'Deferred or final-deal work'); [3, 6, 7, 8, 11, 12, 13, 14].map(number => publicView.clauses.find(clause => clause.paragraph === String(number))).filter(Boolean).forEach(clause => addProvenanceCard(deferred, context, { kicker: `Paragraph ${clause.paragraph}`, title: clause.title, text: clause.summary })); const implementation = addSection(frame.article, 'What happened afterward'); addSequence(implementation, context, asArray(publicView.mou_death).map(step => ({ kicker: step.date, title: publicNarrative(step.title), text: publicNarrative(step.detail), item: step, localSources }))); const reversed = append(implementation, 'div', 'scope-note'); append(reversed, 'strong', '', 'Gains reversed or never realized'); const reversedList = append(reversed, 'ul', 'method-list'); asArray(hormuz.agreement_balance.iran_lost_after_collapse).forEach(value => append(reversedList, 'li', '', publicNarrative(value))); const status = addSection(frame.article, 'Where it stands now', 'content-section lead-story'); append(status, 'p', 'lead-copy', 'The June MOU no longer controls what either side has to do. Washington called it over. Iran later called it suspended. Neither side agreed to extend it, and no final deal replaced it. Parts of it are still being used as a starting point in new talks.'); append(status, 'p', 'section-note', publicNarrative(publicView.mou_status.afterlife)); const influence = addSection(frame.article, 'How it still shapes current talks'); append(influence, 'p', '', publicNarrative(publicView.mou_now.text)); influence.append(EvidenceDrawer.create(context, sourceEnvelope(publicView.mou_now), { localSources })); const explorer = addSection(frame.article, 'Read the agreement clause by clause'); append(explorer, 'p', 'section-note', 'Clause summaries preserve the recorded finding. Open the linked evidence for the supporting document and source context.'); const clauseDisclosure = append(explorer, 'details', 'ux-disclosure'); append(clauseDisclosure, 'summary', '', `Read all ${asArray(publicView.clauses).length.toLocaleString()} clauses`); const clauseGrid = append(clauseDisclosure, 'div', 'clause-grid'); asArray(publicView.clauses).forEach(clause => addProvenanceCard(clauseGrid, context, { kicker: `Paragraph ${clause.paragraph}`, title: publicNarrative(clause.title), text: publicNarrative(clause.summary), item: { source_ids: publicView.mou_now.source_ids }, localSources })); renderRelatedLinks(frame.article, context); return frame.article;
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
        typeLabel: 'Who is working with whom',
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

  // Plain words for the finding already on the record. Nothing here upgrades or downgrades it.
  function claimStanding(claim) {
    const verdict = String(claim.current_verdict || ''); if (verdict) return [/FALSE|MISLEADING/.test(verdict) ? 'against' : /UNVERIFIED/.test(verdict) ? 'open' : 'mixed', plainLabel(verdict)];
    const code = String(claim.adjudication || '');
    if (/^CONTESTED/.test(code)) return ['mixed', 'Contested']; if (/UNSUBSTANTIATED_EXACT/.test(code)) return ['open', 'No evidence for this exact number'];
    if (/^ATTACK_ACTIVITY_SUPPORTED/.test(code)) return ['mixed', 'An attack happened. The damage claimed is not confirmed']; if (/UNRESOLVED/.test(code)) return ['open', 'Not settled'];
    if (/POSITION_SIGNAL/.test(code)) return ['open', 'A stated position, not a finding']; if (/^REPORTED_ALLEGATION/.test(code)) return ['open', 'Reported, not proven'];
    return code ? ['open', 'One side’s claim, not independently confirmed'] : ['open', 'Not rated'];
  }

  function ClaimChecksPage(context) {
    const frame = pageFrame(context, 'A claim is not fact because a government, military, party or armed group said it. Each case shows the claim, current finding, observed outcome, evidence and unresolved questions.'); const claims = recordArray(modelData(context.model, 'current.claims')); const board = append(frame.article, 'section', 'content-section claim-tally'); append(board, 'h2', '', 'Where the claims stand'); const groups = new Map(); claims.forEach(claim => { const [family] = claimStanding(claim); groups.set(family, (groups.get(family) || 0) + 1); });
    const tally = append(board, 'ul', 'claim-tally-list'); [['against', 'False or misleading'], ['mixed', 'Partly right, or contested'], ['open', 'Not proven or not settled']].forEach(([family, label]) => { const count = groups.get(family) || 0; const row = append(tally, 'li', `is-${family}`); append(row, 'strong', '', String(count)); append(row, 'span', '', label); const marks = append(row, 'span', 'claim-tally-marks'); marks.setAttribute('aria-hidden', 'true'); for (let index = 0; index < count; index += 1) append(marks, 'i'); });
    claims.forEach(claim => { const [standing, verdict] = claimStanding(claim); const section = addSection(frame.article, publicNarrative(claim.claim), 'content-section claim-case'); section.dataset.claimStanding = standing; const header = append(section, 'div', 'claim-finding'); sideTag(header, `Claimed by ${publicNarrative(claim.claimant, 'claimant not identified')}${claim.claim_time ? `, ${readableDate(claim.claim_time)}` : ''}`, 'p').classList.add('card-kicker'); append(header, 'strong', '', verdict); const note = String(claim.evidence_note || ''); if (note && !/^(Preserve|Do not)|locker/i.test(note)) append(header, 'p', 'claim-note', publicNarrative(note.replace(/ in the reviewed window/, ''))); append(header, 'p', '', publicNarrative(claim.what_actually_happened)); const unresolved = append(section, 'div', 'unresolved-box'); append(unresolved, 'h3', '', 'What remains unresolved'); const unresolvedList = append(unresolved, 'ul', 'method-list'); asArray(claim.unresolved_questions).forEach(value => append(unresolvedList, 'li', '', publicNarrative(value))); const reasoning = append(section, 'details', 'ux-disclosure claim-reasoning'); append(reasoning, 'summary', '', 'Why we reached this finding'); const columns = append(reasoning, 'div', 'evidence-columns'); const support = append(columns, 'section', 'evidence-column support-column'); append(support, 'h3', '', 'Evidence supporting the claim'); const supportList = append(support, 'ul', 'method-list'); const supporting = asArray(claim.evidence_supporting_claim); if (supporting.length) supporting.forEach(value => append(supportList, 'li', '', publicNarrative(value))); else append(supportList, 'li', '', 'No supporting evidence is recorded in this case file.'); const contrary = append(columns, 'section', 'evidence-column contrary-column'); append(contrary, 'h3', '', 'Contrary or limiting evidence'); const contraryList = append(contrary, 'ul', 'method-list'); asArray(claim.counterevidence).forEach(value => { const record = /^(?:EV|PRE)-[A-Z0-9-]+$/.test(value); const line = append(contraryList, 'li', '', record ? recordHeadline(context, value) : publicNarrative(value, value)); if (record) line.dataset.recordId = value; }); reasoning.append(EvidenceDrawer.create(context, sourceEnvelope(claim), { relatedRecords: claim.chronology })); }); renderRelatedLinks(frame.article, context); return frame.article;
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

    const appendAwardIncidentCard = (parent, profile, incident, { tagged = true } = {}) => {
      const card = append(parent, 'details', 'record-card wol-award-evidence-card');
      const summary = append(card, 'summary', 'wol-award-evidence-summary');
      append(summary, 'span', 'card-kicker', incident.published_at || incident.first_observed_at || 'Date not recorded');
      append(summary, 'strong', '', incidentClaimText(incident));
      if (tagged) appendIncidentTags(summary, incidentLabelTags(profile, incident.incident_id || incident.event_id));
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
      if (incident.first_observed_at && incident.published_at && incident.first_observed_at !== incident.published_at) append(checked, 'small', '', `First seen by us: ${plainLabel(incident.first_observed_at)}`);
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

    if (!actorDossierNode) wolReach(intro, context, graph, amplificationObservations, { safeHref: safeExternalHref });
    const graphSection = addSection(frame.article, 'Explore the connection web', 'content-section wol-network');
    const summary = graph.summary || {};
    const stories = handoverStories(graphEdges, amplificationObservations, qualifyingEventById);
    const carried = new Set(graphEdges.filter(edge => edge.from_node_id !== edge.to_node_id).map(edge => edge.to_node_id)).size;
    const wentOut = stories.filter(story => story.carriers.some(row => !row.self)).length; const repeated = stories.length - wentOut;
    append(graphSection, 'p', 'handover-lead', `${formatNumber(wentOut)} of their stories were passed on by ${formatNumber(carried)} other accounts.${repeated ? ` ${formatNumber(repeated)} more ${repeated === 1 ? 'was' : 'were'} only posted again by the source itself.` : ''}`);
    const recordSays = incident => {
      if (incident && (incident.public_bullshit_summary || (incident.evidentiary_support_review || {}).claimant_basis_note)) return incidentFactText(incident).replace(/\*\*/g, '');
      const verdict = String(incident && incident.plain_english_verdict || ''); const open = /UNRESOLVED|UNSUBSTANTIATED/.test(verdict);
      const plain = verdict.replace(/\s*Claims Forensics separately records:[\s\S]*$/, '').replace(/\s*Web of Lies records who[^.]*\.\s*$/, '').replace('The underlying proposition is false or misleading in the canonical record.', 'This is false or misleading.').replace('This is a documented narrative mutation or substitution.', 'The story was changed, or swapped for a different one.');
      return `${publicNarrative(plain, incidentFactText(incident))}${open ? ' Whether the claim itself is true is not settled.' : ''}`;
    };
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
    modeControls.setAttribute('aria-label', 'Ways to read the handovers');
    let applyGraphMode = () => {};
    const modeButtons = new Map();
    [['full', 'Every story'], ['direct', 'One source, story by story'], ['trace', 'How fast it spread']].forEach(([mode, label]) => {
      const button = append(modeControls, 'button', 'wol-mode-button', label);
      button.type = 'button';
      button.dataset.wolMode = mode;
      button.addEventListener('click', () => applyGraphMode(mode));
      modeButtons.set(mode, button);
    });
    const workspace = append(graphSection, 'div', 'wol-graph-workspace');
    const graphColumn = append(workspace, 'div', 'wol-graph-column');
    const graphHost = append(graphColumn, 'div', 'wol-cytoscape-host');
    graphHost.setAttribute('role', 'group');
    graphHost.setAttribute('aria-label', 'Who passed each story on');
    const graphStatus = append(graphColumn, 'p', 'section-note wol-graph-status');
    graphStatus.setAttribute('aria-live', 'polite');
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
    const renderDetail = nodeId => {
      detailHost.replaceChildren();
      if (!nodeId || !graphNodeById.has(nodeId)) {
        detailSection.dataset.selectionState = 'empty';
        dossierAction.hidden = true;
        dossierAction.removeAttribute('href');
        const prompt = append(detailHost, 'aside', 'scope-note wol-node-prompt');
        append(prompt, 'strong', '', 'Select a person, outlet, or connection');
        append(prompt, 'p', '', 'Choose from the list or open a story. The posts behind it appear here.');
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
      append(heading, 'p', 'card-kicker', 'Recorded connection');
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
    let graphMode = selectedNodeId ? 'direct' : 'full';
    let openStory = '';
    const setModePressed = () => modeButtons.forEach((button, mode) => button.setAttribute('aria-pressed', String(mode === graphMode)));

    const updateResetVisibility = () => {
      reset.hidden = !(selectedNodeId || selectedEdgeId);
    };
    const revealSelectionDetail = () => {
      if (!root || Number(root.innerWidth || 1440) > 1120 || typeof detailSection.scrollIntoView !== 'function') return;
      detailSection.scrollIntoView({ block: 'start' });
    };

    const busiest = [...new Set(stories.map(story => story.source))].map(id => [id, new Set(stories.filter(story => story.source === id).flatMap(story => story.carriers.map(row => row.id))).size]).sort((a, b) => b[1] - a[1]).map(row => row[0])[0] || '';
    const focusGraph = (nodeId, edgeId) => {
      if (!graphNodes.length) return;
      const edge = graphEdgeById.get(edgeId); const node = graphNodeById.get(nodeId || (edge ? edge.from_node_id : '')) || null; const held = graphHost.contains(graphHost.ownerDocument && graphHost.ownerDocument.activeElement);
      const mode = edge && graphMode === 'full' ? 'direct' : graphMode;
      StoryVisual.handoverBoard(graphHost, {
        mode, node, edgeId, stories, name: id => nodeName(graphNodeById.get(id)), claim: incidentClaimText, fact: recordSays,
        flag: (host, id) => { const asset = nodeFlagAsset(graphNodeById.get(id)); if (!asset) return; const image = append(host, 'img', 'wol-node-flag'); image.src = asset.path; image.alt = publicNarrative(asset.label, ''); image.width = 28; image.height = 20; },
        pickStory: story => { graphMode = 'direct'; openStory = story.key; setModePressed(); selectNode(story.source); },
        pickCarrier: id => { selectEdge(id); revealSelectionDetail(); }
      });
      graphHost.dataset.graphMode = mode; workspace.dataset.graphMode = mode;
      const shown = node ? stories.filter(story => story.source === node.node_id || story.carriers.some(row => row.id === node.node_id)) : stories;
      if (edge) graphStatus.textContent = edge.amplification_scope === 'SELF_AMPLIFICATION' ? `${nodeName(node)} posted its own story again.` : `${nodeName(graphNodeById.get(edge.to_node_id))} passed on ${formatNumber(edge.amplified_claim_count || 1)} ${Number(edge.amplified_claim_count || 1) === 1 ? 'story' : 'stories'} from ${nodeName(graphNodeById.get(edge.from_node_id))}.`;
      else graphStatus.textContent = node ? `Showing ${shown.length} ${shown.length === 1 ? 'story' : 'stories'} connected to ${nodeName(node)}.` : `Showing all ${stories.length} stories that were passed on or posted again.`;
      const target = openStory ? [...graphHost.querySelectorAll('.handover-story')].find(item => item.dataset.story === openStory) : edgeId && held ? [...graphHost.querySelectorAll('.handover-name')].find(item => item.dataset.edge === edgeId) : null;
      if (target && openStory) { target.classList.add('is-open'); target.tabIndex = -1; target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'start' }); openStory = ''; } else if (target) target.focus({ preventScroll: true });
    };

    applyGraphMode = mode => {
      if (!['full', 'direct', 'trace'].includes(mode)) return;
      graphMode = mode;
      setModePressed();
      if (mode === 'direct' && !selectedNodeId && !selectedEdgeId) selectNode(busiest); else focusGraph(selectedNodeId, selectedEdgeId);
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
      graphHost.dataset.graphNodes = String(graphNodes.length);
      graphHost.dataset.graphEdges = String(graphEdges.length);
      focusGraph(selectedNodeId, selectedEdgeId);
      graphHost.dataset.graphState = 'ready';
    };

    let renderAwardeeSelection = () => {};

    const selectNode = nodeId => {
      selectedEdgeId = '';
      selectedNodeId = nodeId && graphNodeById.has(nodeId) ? nodeId : '';
      if (selectedNodeId && graphMode === 'full') { graphMode = 'direct'; setModePressed(); }
      picker.value = selectedNodeId;
      renderDetail(selectedNodeId);
      focusGraph(selectedNodeId, '');
      updateResetVisibility();
      renderAwardeeSelection(selectedNodeId);
    };
    const selectEdge = edgeId => {
      selectedNodeId = '';
      selectedEdgeId = edgeId && graphEdgeById.has(edgeId) ? edgeId : '';
      picker.value = selectedEdgeId ? graphEdgeById.get(selectedEdgeId).from_node_id : '';
      renderEdgeDetail(selectedEdgeId);
      focusGraph('', selectedEdgeId);
      updateResetVisibility();
      renderAwardeeSelection('');
    };
    picker.addEventListener('change', () => { graphMode = picker.value ? graphMode === 'full' ? 'direct' : graphMode : 'full'; setModePressed(); selectNode(picker.value); });
    reset.addEventListener('click', () => { graphMode = 'full'; setModePressed(); selectNode(''); });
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
    awardCeremony(hallSection, graphNodes, [...asArray(data.information_events), ...asArray(data.source_behavior_incidents)], nodeId => { selectNode(nodeId); if (awardEvidenceSection) awardEvidenceSection.scrollIntoView({ block: 'start' }); });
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

    // Accounts with checked claims but no award. They carry no title and no rank.
    const claimDate = incident => String(incident.published_at || incident.first_observed_at || '');
    const onRecord = (actorDossierNode ? [] : profiles)
      .map(profile => ({
        profile,
        rows: incidents
          .filter(incident => incident.source_id === profile.source_id)
          .sort((a, b) => claimDate(b).localeCompare(claimDate(a)))
      }))
      .filter(({ profile, rows }) => rows.length && !asArray(profile.source_awards).some(award => award.award_code === 'BULLSHITTER'))
      .sort((a, b) => claimDate(b.rows[0]).localeCompare(claimDate(a.rows[0])));
    if (onRecord.length) {
      const recordSection = addSection(frame.article, 'On record, no award', 'content-section wol-on-record');
      append(recordSection, 'p', 'section-note', 'These accounts published claims as fact that we checked and found no support for. Repeating a claim someone else started is still a choice to publish it. None has the six checked claims an award takes, so none has a title. Open a claim to see the post and the sources.');
      onRecord.forEach(({ profile, rows }) => {
        const group = append(recordSection, 'section', 'wol-on-record-account');
        group.dataset.sourceId = profile.source_id;
        append(group, 'h3', '', publicNarrative(profile.display_name, 'Unknown source'));
        append(group, 'p', 'section-note', `${plainLabel(profile.primary_platform, 'Platform not recorded')} · ${rows.length} checked claim${rows.length === 1 ? '' : 's'}`);
        rows.forEach(incident => appendAwardIncidentCard(group, profile, incident, { tagged: false }));
      });
    }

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
    typeLabel: 'Shipping and trade map',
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
  lossTiles(section, losses, visualLossGroup, modelData(context.model, 'analysis.asset_display'), context.route && context.route.params && context.route.params.loss);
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
  const sanctionRecords = recordArray(modelData(context.model, 'gate3.economics')).filter(record => /sanction|ofac|secondary[- ]sanction/i.test(JSON.stringify(record))).filter(record => /^2026-/.test(String(record.date || record.event_date || ''))).sort((a, b) => String(a.date || a.event_date).localeCompare(String(b.date || b.event_date)));
  const section = element(context.documentObject, 'section', 'economic-snapshot-dashboard analytical-hero');
  section.dataset.economicViz = 'year-timeline-snapshots'; section.dataset.futureScenario = 'no-new-change-flat'; section.dataset.interpolation = 'recorded-snapshots-only'; section.dataset.sanctionEffect = 'timing-only-no-inferred-values';
  append(section, 'h2', '', 'Iran’s year, month by month');
  const meaning = append(section, 'p', 'plain-meaning'); append(meaning, 'strong', '', 'What this means'); meaning.append('In every row, down is worse for Iran. Oil sales, buying power and the rial have each lost about half or more. Iran shipped no new oil in September, less than three months after the United States began naming its go-betweens.');
  const electionDate = '2026-11-03'; const evidenceDate = String(context.model.release && context.model.release.current_osint_cutoff || '2026-09-27').slice(0, 10);
  const seriesKey = append(section, 'div', 'economic-series-key'); seriesKey.setAttribute('aria-label', 'Growth forecasts before the war and now');
  rows.forEach(row => { const item = append(seriesKey, 'span', `economic-series-key-item${row.country === 'Iran' ? ' is-iran' : ''}`); sideTag(item, row.country, 'strong'); const delta = Number.isFinite(Number(row.delta)) ? Number(row.delta) : Number(row.current) - Number(row.prewar); append(item, 'span', 'economic-series-key-value', `${Number(row.prewar).toFixed(1)}% → ${Number(row.current).toFixed(1)}%, ${pointsWord(delta)}`); });
  append(section, 'p', 'economic-scroll-cue', 'On a small screen, scroll horizontally to follow all 12 months.');
  const chart = append(section, 'div', 'economic-year-chart'); chart.dataset.economicYear = '2026'; chart.tabIndex = 0; chart.setAttribute('role', 'group'); chart.setAttribute('aria-label', 'Iran’s year, month by month');
  const yearFacts = iranYear(chart, context, { rows, sanctions: sanctionRecords, evidenceDate, electionDate });
  const legend = append(section, 'div', 'economic-chart-legend');
  [['observed', 'Recorded figure'], ['scenario', 'What if nothing else changed'], ['gap', 'Months with no figure on record'], ['sanctions', 'A sanctions step'], ['election', 'U.S. midterm election']].forEach(([kind, label]) => append(legend, 'span', `economic-legend ${kind}`, label));
  const electionNote = append(section, 'p', 'economic-election-note', 'The November 3 line is a calendar reference only, and a sanction date is not treated as a GDP data point unless a published forecast exists for that date. The Guide worked out buying power and the value of one million rials from the recorded price rises and exchange rates.'); electionNote.dataset.electionDate = electionDate;
  if (sanctionRecords.length) {
    const markers = append(section, 'details', 'economic-sanction-markers'); append(markers, 'summary', '', 'Sanctions markers (' + sanctionRecords.length + ')');
    const list = append(markers, 'div', 'record-list two-column-list');
    sanctionRecords.forEach(record => addProvenanceCard(list, context, { kicker: readableDate(record.date || record.event_date), title: publicNarrative(record.metric || record.topic, 'Sanctions action'), text: publicNarrative(record.observed_state || record.finding || record.summary), meta: publicNarrative(record.causation_note || record.methodology_note, 'Timing is shown; causal effect is not assumed.'), item: record }));
  }
  pictureSources(section, context, yearFacts.sources());
  const why = append(section, 'p', 'year-why'); const whyLink = append(why, 'a', 'inline-route-link', 'See how secondary sanctions work, and why they bite so fast'); whyLink.href = routeHref('hormuz.sanctions');
  const numeric = append(section, 'details', 'economic-numeric-equivalent'); append(numeric, 'summary', '', 'Recorded values and sources');
  append(numeric, 'p', '', publicNarrative(outlook.note, 'These are reported comparison snapshots; no values are inferred between them.'));
  const table = append(numeric, 'table'); const thead = append(table, 'thead'); const hr = append(thead, 'tr');
  ['Economy', 'Earlier snapshot', 'Latest snapshot', 'Change'].forEach(label => { const th = append(hr, 'th', '', label); th.scope = 'col'; });
  const tbody = append(table, 'tbody'); rows.forEach(row => { const tr = append(tbody, 'tr'); const th = append(tr, 'th', '', row.country); th.scope = 'row'; append(tr, 'td', '', Number(row.prewar).toFixed(1) + '%'); append(tr, 'td', '', Number(row.current).toFixed(1) + '%'); append(tr, 'td', '', pointsWord(Number(row.delta))); });
  append(numeric, 'p', '', 'Iran’s other rows: oil to China averaged 1.4 million barrels a day in 2025, 534,000 on August 1 to 21, and 590,000 in September. Prices rose 66% in the year to July and 86% in the year to November. One dollar cost less than 1.34 million rials in October 2025, 2.69 million on October 3, 2026, and about 3 million on November 30.');
  iranAndNeighbors(section, context, rows);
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
    const entries = [['military', 'Strike or military event'], ['shipping', 'Ship or port'], ['facility', 'Base, building or loss'], ['money', 'Bank, trader or go-between'], ['picture', 'Pictures or damage review']].filter(([kind]) => kinds.has(kind) && points.some(point => point.properties.kind === kind && !point.properties.operationalStatus))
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
      if (ICONS[mark]) sign.append(guideIcon(section.ownerDocument, mark)); else if (/^state-/.test(mark)) sign.append(guideIcon(section.ownerDocument, 'facility'));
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
      const label = sideTag(lane, name, 'p'); label.classList.add('story-lane-name'); append(label, 'strong', '', ` ${rows.length}`);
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

  const ROUTE_WORDS = {
    'REDSEA-SUEZ-MARITIME': [/Houthi attacks/, 'Open, but dangerous.', 'Houthi attacks and threats have sent some ships another way.', ['Egypt', 'Saudi Arabia', 'Yemen']],
    'REDSEA-SAUDI-EAST-WEST': [/4 million/, 'Working.', 'About 4 million barrels a day were being sent this way in early October. Full capacity is not confirmed.', ['Saudi Arabia']],
    'RAIL-CN-IR-APRIN': [/rail corridor/, 'In service.', 'A two-way freight train service has started. No amount is on record.', ['China', 'Iran']], 'RAIL-RU-IR-APRIN': [/scheduled/, 'In service.', 'Scheduled freight trains use it. No amount is on record.', ['Russia', 'Iran']]
  };
  const STOP_COUNTRIES = [[/Abqaiq|Yanbu/, 'Saudi Arabia'], [/Suez/, 'Egypt'], [/Bab el/, 'Yemen'], [/Xi'an|Xi’an|Alashankou/, 'China'], [/Zhanaozen/, 'Kazakhstan'], [/Bereket/, 'Turkmenistan'], [/Incheh|Gorgan|Aprin/, 'Iran'], [/Moscow|Astrakhan/, 'Russia']];

  // A schematic route is drawn as what it is: named stops in order, with no claim about distance.
  function routeLines(section, routes) {
    const named = routes.map(route => ({ route, stops: routeContextLabels([route]).map(stop => stop.label) })).filter(row => row.stops.length > 1);
    if (!named.length) return;
    const host = append(section, 'section', 'story-visual story-routes'); append(host, 'h3', '', 'The ways around, stop by stop');
    const note = append(host, 'p', 'plain-meaning'); append(note, 'strong', '', 'What this means'); note.append('Saudi Arabia can pump oil to another sea. Iran has railways to China and Russia, but no source says how much they carry.');
    named.forEach(({ route, stops }) => {
      const mode = String(route.mode || '').toLowerCase(); const [test, state, text, countries] = ROUTE_WORDS[route.id] && ROUTE_WORDS[route.id][0].test(route.note) ? ROUTE_WORDS[route.id] : []; const row = append(host, 'article', 'story-route'); row.dataset.mode = mode; const head = append(row, 'header'); if (ICONS[mode]) append(head, 'i', `map-key map-key--${mode}`).append(guideIcon(section.ownerDocument, mode));
      append(head, 'h4', '', publicNarrative(route.name, 'Route')); if (countries) { const who = append(head, 'p', 'route-who'); countries.forEach(name => sideTag(who, name)); }
      if (state) { const say = append(row, 'p', 'route-state'); append(say, 'strong', '', state); say.append(` ${text}`); }
      const list = append(row, 'ol'); let before = ''; stops.forEach(stop => { const item = append(list, 'li'); const country = (STOP_COUNTRIES.find(([test]) => test.test(stop)) || [])[1]; append(item, 'strong', '', stop); if (country) { const tag = sideTag(item, country); tag.classList.toggle('is-repeat', country === before); before = country; } });
    });
    append(host, 'p', 'chart-hint', 'Stops are in order. The spacing does not show distance, and no line shows how much is moving.');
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

  // A list of choices with one answer panel under it. Only one choice is open at a time.
  function pickOne(host, name, choices, show) {
    const list = append(host, 'ul', 'story-picks'); const panel = append(host, 'section', 'story-answer'); panel.setAttribute('aria-live', 'polite'); panel.setAttribute('aria-label', name);
    const buttons = choices.map(choice => { const button = append(append(list, 'li'), 'button', 'story-pick'); button.type = 'button'; button.dataset.pick = choice.key; button.setAttribute('aria-pressed', 'false'); choice.draw(button); button.addEventListener('click', () => pick(choice.key)); return button; });
    function pick(key) {
      const choice = choices.find(row => row.key === key) || choices[0];
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pick === choice.key)));
      panel.replaceChildren(); show(panel, choice);
    }
    return { list, panel, pick };
  }

  // The weeks before the war, in date order. Every line needs its accepted record, except those marked as outside the record.
  const RUN_UP = [
    ['2026-01-29', 'iran', 'Announces live-fire drills in the Strait of Hormuz, to begin February 1.', 'PRE-20260129-IRGC-HORMUZ-EXERCISE-ANNOUNCEMENT'],
    ['2026-01-30', 'us', 'Central Command tells the Revolutionary Guards to drill safely and not put shipping at risk.', 'PRE-20260130-CENTCOM-NAVIGATION-WARNING'],
    ['2026-01-31', 'iran', 'The foreign minister calls safe shipping vital and blames outside forces. The drill is later canceled.', 'PRE-20260131-ARAGHCHI-NAVIGATION-RESPONSE'],
    ['2026-02-03', 'iran', 'Gunboats threaten to board the U.S.-flagged tanker Stena Imperative. It sails on with a U.S. Navy escort.', 'PRE-20260203-IRGC-STENA-IMPERATIVE-THREAT'],
    ['2026-02-03', 'iran', 'A drone approaches the carrier USS Abraham Lincoln, and a U.S. jet shoots it down. Iran’s Tasnim agency calls it a surveillance drone that lost contact.', '', 'USNI News, February 3, 2026', 'https://news.usni.org/2026/02/03/marine-f-35c-downs-iranian-drone-near-carrier-lincoln-after-forces-attempt-to-seize-u-s-flagged-tanker-in-strait-of-hormuz'],
    ['2026-02-06', 'talks', 'Indirect nuclear talks resume in Oman. No binding agreement follows.', 'PRE-20260206-OMAN-NUCLEAR-TALKS'],
    ['2026-02-16', 'iran', 'The Revolutionary Guards begin a new drill in the strait.', '', 'Khaleej Times, February 16, 2026', 'https://www.khaleejtimes.com/world/mena/iran-revolutionary-guards-military-drills-strait-of-hormuz-feb-16-2026'],
    ['2026-02-17', 'iran', 'Announces that parts of the strait will close for live fire, while the talks are under way.', 'PRE-20260217-HORMUZ-RESTRICTION-ANNOUNCEMENT'],
    ['2026-02-17', 'talks', 'Second round of nuclear talks, in Geneva. No final agreement is signed.', 'PRE-20260217-GENEVA-TALKS'],
    ['2026-02-19', 'us', 'President Trump warns that no deal within 10 to 15 days could bring military action.', 'PRE-20260219-US-NEGOTIATION-WINDOW'],
    ['2026-02-27', 'talks', 'The nuclear watchdog cannot verify Iran’s uranium stockpile. Oman reports an Iranian offer, which is not yet an agreement.', 'PRE-20260227-IAEA-VERIFICATION-GAPS'],
    ['2026-02-28', 'war', 'Open war begins.', 'EV-20260228-001']
  ];

  function runUp(host, context, meaning) {
    const chronology = asArray(context.model && context.model.chronology); const known = new Set(chronology.map(row => row.event_id || row.event && row.event.event_id));
    const rows = RUN_UP.filter(row => !row[3] || known.has(row[3])); if (rows.filter(row => row[3]).length < 5) return null;
    const section = storyFrame(host, 'The month before the war, day by day', meaning || 'The war did not come out of nowhere. For a month Iran threatened shipping in the strait, the United States warned it to stop, and talks ran alongside without a deal.', 'runup'); section.dataset.runUp = 'chronological';
    const head = append(section, 'div', 'runup-heads'); head.setAttribute('aria-hidden', 'true'); ['', 'Iran, at sea', 'United States', 'Talks and inspectors'].forEach(label => sideTag(head, label));
    const list = append(section, 'ol', 'runup-days'); let before = '';
    rows.forEach(([date, lane, text, id, source, url]) => {
      const row = append(list, 'li', `runup-day is-${lane}`); row.dataset.day = date;
      const time = append(row, 'time', date === before ? 'is-repeat' : '', dayName(date)); time.dateTime = date; before = date;
      const cell = append(row, 'div', 'runup-event'); sideTag(cell, { iran: 'Iran, at sea', us: 'United States', talks: 'Talks and inspectors', war: 'War' }[lane]).classList.add('runup-lane'); append(cell, 'p', '', text);
      if (id) { row.dataset.runUpEvent = id; return; }
      row.dataset.outsideRecord = 'true'; const note = append(cell, 'p', 'runup-outside', 'Not yet in the event record. Source: '); const link = append(note, 'a', '', source); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    });
    append(section, 'p', 'chart-hint', 'The order is by date. Coming first does not prove that one event caused the next.');
    return section;
  }

  // Each side has its own bar and its own scale. Dates differ, so no bar can be added to another.
  function launchCounts(host, rows) {
    const byId = id => rows.find(row => row.expenditure_id === id); const total = byId('MUN-USA-STRIKE-MUNITIONS-BY-JUN23'); const tomahawk = byId('MUN-USA-TOMAHAWK-CEASEFIRE'); const drones = byId('MUN-IRN-FIRST100H-UAS'); const missiles = byId('MUN-IRN-FIRST100H-BM');
    if (!rows.some(row => Number(row.quantity) > 0)) return null;
    const section = storyFrame(host, 'What each side fired, by type', 'The two bars cannot be added or compared. One covers four months of U.S. strikes. The other covers Iran’s first five days. For most U.S. weapons, no source gives the type.', 'fired');
    const side = (title, when, whole, wholeWords, parts) => {
      const block = append(section, 'section', 'fired-side'); const head = append(block, 'header'); sideTag(head, title, 'h4'); append(head, 'p', '', when); append(head, 'strong', 'fired-total', wholeWords);
      const bar = append(block, 'div', 'fired-bar'); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', `${title}, ${when}: ${parts.map(part => `${part[0]}, ${part[1]}`).join('; ')}.`);
      const key = append(block, 'ul', 'fired-key');
      parts.forEach(([name, words, amount, look]) => {
        const piece = append(bar, 'i', `fired-part is-${look}`); piece.style.flexGrow = String(amount / whole); piece.title = `${name}: ${words}`;
        const item = append(key, 'li'); append(item, 'i', `fired-swatch is-${look}`).setAttribute('aria-hidden', 'true'); append(item, 'strong', '', words); append(item, 'span', '', name);
      });
    };
    if (total && tomahawk) side('United States: weapons fired at targets', `Feb 28 to ${dayName(total.period_end)}`, total.quantity, formatNumber(total.quantity), [
      [`Tomahawk cruise missiles, counted to ${dayName(tomahawk.period_end)}`, `More than ${formatNumber(tomahawk.quantity)}`, tomahawk.quantity, 'one'],
      ['Every other type. The record does not say how many of each', `Up to ${formatNumber(total.quantity - tomahawk.quantity)}`, total.quantity - tomahawk.quantity, 'untold']]);
    if (drones && missiles) side('Iran: drones and missiles launched', `Feb 28 to ${dayName(drones.period_end)}`, drones.quantity + missiles.quantity, `More than ${formatNumber(drones.quantity + missiles.quantity)}`, [
      ['One-way attack drones', `More than ${formatNumber(drones.quantity)}`, drones.quantity, 'one'], ['Ballistic missiles', `More than ${formatNumber(missiles.quantity)}`, missiles.quantity, 'two']]);
    append(section, 'p', 'chart-hint', 'The U.S. count leaves out weapons fired in air defense. Iran’s launches after March 4 have no running total on record.');
    const more = append(section, 'details', 'fired-singles'); append(more, 'summary', '', 'Counts for single attacks, and earlier totals'); const list = append(more, 'ul');
    rows.filter(row => ![total, tomahawk, drones, missiles].includes(row)).sort((a, b) => String(a.event_date || a.period_end).localeCompare(String(b.event_date || b.period_end))).forEach(row => { const item = append(list, 'li'); append(item, 'strong', '', `${row.quantity_qualifier === '>' ? 'More than ' : ''}${formatNumber(row.quantity)} ${publicNarrative(row.munition, 'weapons')}`); append(item, 'span', '', `${publicNarrative(row.actor, 'Actor not stated')}, ${row.event_date ? dayName(row.event_date) : `through ${dayName(row.period_end)}, replaced by a later count`}`); });
    return section;
  }

  const OUTCOMES = [
    ['hit', 'Hit', 'Damage, deaths, injuries or a sinking is on record.'], ['debris', 'Intercepted, but debris fell', 'The weapon was stopped. What fell still caused harm.'], ['stopped', 'Intercepted', 'Stopped, with no hit inferred.'],
    ['near', 'Near hit', 'No record uses this finding.'], ['missed', 'Missed', 'Fell where there was nothing to hit.'], ['failed', 'Failed', 'No record says a weapon failed by itself.'], ['open', 'Not settled', 'An attack is on record. What it hit is not.'], ['seized', 'Seized', 'A ship was taken. No weapon result applies.']
  ];

  // Reads only the wording of the strike record. Anything the wording does not settle stays open.
  function strikeOutcome(strike) {
    const text = `${strike.impact_grade || ''} ${strike.effect || ''}`;
    if (/interception debris|debris\/spillover|interceptions\/debris/i.test(text)) return 'debris';
    if (/interception (confirmed|occurrence)|inferred from interception/i.test(text)) return 'stopped';
    if (/captured\/seized/i.test(text)) return 'seized';
    if (/base systems unresolved|exact local BDA|possible drone attack|weapon attribution unresolved|not quantified/i.test(text)) return 'open';
    return /damage|\bhits?\b|sunk|struck|sank|fire|injur|killed|wound|death|fatalit|disabled|casualt|impact|strike supported|disruption/i.test(text) ? 'hit' : 'open';
  }

  function strikePlace(strike) {
    const lat = Number(strike.lat); const lon = Number(strike.lon); const id = String(strike.id);
    if (/MAP-SHIP|TOUSKA|HASNA|SEASTAR|SEVDA|LIANSTAR|LEXIE|MARIVEX|SETTEBELLO/.test(id)) return 'Ships at sea';
    const named = [[/JAMARAN|BAYANDOR|NAGHDI|MAKRAN|SHAHIDBAGHERI/, 'Iran'], [/BHR|MINASALMAN|SITRA|CROWNEPLAZA/, 'Bahrain'], [/SHUAIBA|KWT/, 'Kuwait'], [/ERBIL|VICTORYBASE/, 'Iraq'], [/RIYAD|PRINCESULTAN|KINGKHALID|SAMREF|RASTANURA/, 'Saudi Arabia'], [/RASLAFFAN/, 'Qatar'], [/TURKEY|GAZIANTEP|INCIRLIK/, 'Turkey'], [/NAKHCHIVAN/, 'Azerbaijan'], [/BEITAWWA/, 'West Bank'], [/AMMAN/, 'Jordan'], [/DUQM/, 'Oman'], [/ABUDHABI|FAIRMONT|MINHAD|AWSUAE|JEBELALI|ETIHAD|ALSALAM|BURJ/, 'United Arab Emirates']].find(([test]) => test.test(id));
    return named ? named[1] : lat > 29 && lat < 33.5 && lon > 34 && lon < 36 ? 'Israel' : 'Elsewhere';
  }

  // The records use working shorthand. The page says the same thing in ordinary words.
  const strikeWords = value => [[/Facility\/subfacility damage is separately tracked in canonical material-loss records\.?/i, 'Damage here is itemized in the loss records.'], [/Event retained at port-reference precision; exact local BDA remains bounded\.?/i, 'The attack is placed at the port only. What it damaged is not settled.'],
    [/One reported impact retained as supported-with-limitations, not precision BDA\.?/i, 'One impact is reported. The damage has not been measured.'], [/exact ship-specific BDA remains limited/i, 'the exact damage to this ship is not settled'], [/exact damage footprint remains bounded/i, 'the exact area of damage is not settled'], [/Casualty figure normalized to source-supported 71; direct-city strike retained\.?/i, 'A direct strike on the city. Sources support 71 casualties.'],
    [/not independently geolocated here/i, 'not confirmed on a map'], [/\bdurable damage\b/gi, 'lasting damage']].reduce((text, [from, to]) => text.replace(from, to), String(value));

  const strikeWeapon = strike => ({ missile_strike: 'Missile', drone_strike: 'Drone', drone_strikes: 'Drones', drone_attack: 'Drone', drone_impacts: 'Drones', cluster_munition_strike: 'Cluster munition', ballistic_missile_interception: 'Ballistic missile', intercepted_missile_attack: 'Missile', missile_interception_debris: 'Missile', intercepted_missile_drone_wave: 'Missiles and drones', missile_drone_attack: 'Missiles and drones', drone_or_missile_strike: 'Drone or missile', rocket_or_missile_strike: 'Rocket or missile', maritime_attack: 'Attack on a ship', maritime_blockade_strike: 'U.S. blockade strike', naval_strike: 'Strike on a warship', maritime_seizure: 'Boarding' }[strike.target_type] || 'Weapon not stated');

  function outcomes(host, strikes, losses, chosen) {
    if (!strikes.length) return null;
    const section = storyFrame(host, 'What happened to them', 'These are attacks, not single weapons. Nobody has published how many weapons missed, failed or hit across the whole war. Choose a result to see where it happened and what was hit.', 'outcomes'); section.id = 'weapon-outcomes';
    const groups = new Map(OUTCOMES.map(([key]) => [key, []])); strikes.forEach(strike => groups.get(strikeOutcome(strike)).push(strike)); const most = Math.max(...[...groups.values()].map(rows => rows.length));
    const lossById = new Map(losses.map(record => [record.loss_id, record]));
    const picker = pickOne(section, 'Attacks with this result', OUTCOMES.map(([key, label, note]) => ({ key, label, note, rows: groups.get(key), draw(button) {
      const rows = groups.get(key); append(button, 'span', 'outcome-name', label); const bar = append(button, 'span', 'outcome-track'); if (rows.length) append(bar, 'i', `outcome-bar is-${key}`).style.width = share(rows.length, 0, most * 1.12);
      append(bar, 'strong', '', key === 'missed' && !rows.length ? 'Two missiles, in one attack' : rows.length ? String(rows.length) : 'None on record');
    } })), (panel, choice) => {
      append(panel, 'h4', '', choice.rows.length ? `${choice.label}: ${choice.rows.length} attack${choice.rows.length === 1 ? '' : 's'}` : choice.label); append(panel, 'p', 'chart-hint', choice.key === 'missed' ? 'In the September 8 attack on a base in Jordan, officials first said two of 20 missiles fell in empty areas. No other record counts a miss.' : choice.note);
      if (choice.key === 'stopped') append(panel, 'p', '', 'In the September 8 attack on a base in Jordan, officials said 18 of 20 missiles were intercepted. Aircraft were later found damaged.');
      const places = new Map(); choice.rows.forEach(strike => { const place = strikePlace(strike); if (!places.has(place)) places.set(place, []); places.get(place).push(strike); });
      [...places].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).forEach(([place, rows], index) => {
        const group = append(panel, 'details', 'outcome-place'); group.open = index === 0; const summary = append(group, 'summary'); sideTag(summary, place, 'strong'); append(summary, 'span', '', String(rows.length));
        const list = append(group, 'ul'); rows.slice().sort((a, b) => a.event_date.localeCompare(b.event_date)).forEach(strike => {
          const item = append(list, 'li'); append(item, 'time', '', dayName(strike.event_date)).dateTime = strike.event_date; append(item, 'strong', '', publicNarrative(strike.name, 'Strike record')); append(item, 'span', 'outcome-weapon', strikeWeapon(strike));
          append(item, 'p', '', /^[A-Z_]+$/.test(strike.impact_grade || strike.effect || '') ? `${plainLabel(strike.impact_grade || strike.effect)}.` : strikeWords(publicNarrative(strike.effect || strike.impact_grade, 'Effect not stated.')));
          const links = append(item, 'p', 'outcome-links'); const loss = lossById.get(String(strike.id).replace(/^MAP-/, 'MAT-'));
          if (loss) { const link = append(links, 'a', '', 'Open the loss record'); link.href = routeHref('military.losses', { loss: loss.loss_id }); link.dataset.lossLink = loss.loss_id; }
          asArray(strike.source_urls).slice(0, 3).forEach((url, at) => { const link = append(links, 'a', '', `Source ${at + 1}`); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; });
        });
      });
    });
    append(section, 'p', 'chart-hint', `Drawn from ${strikes.length} strike records, ${dayName(strikes.map(row => row.event_date).sort()[0])} to ${dayName(strikes.map(row => row.event_date).sort().pop())}. A result is counted only when the record’s own wording supports it.`);
    picker.pick(chosen || 'hit'); return section;
  }

  function lossState(record) {
    const status = String(record.status || '');
    if (/CLAIM|TARGETED|REPORTED|PROBABLE|UNRESOLVED/.test(status) || /DAMAGED_OR_DESTROYED|DESTROYED_OR_(RENDERED|DAMAGED)/.test(status)) return 'open';
    if (/DESTROYED|SUNK|LOST|SEIZED|LOSS_SUPPORTED/.test(status)) return 'gone';
    return /DAMAGED|DISABLED|INOPERABLE|DISRUPTED/.test(status) ? 'damaged' : 'open';
  }

  // The families and types a reader asks for. A type stays on the page when nothing is on record, and says so.
  const LOSS_TYPES = [
    ['Aircraft', [['Unmanned', /MQ-?9|MQ-?1/], ['Jet fighters', /F-?15|F-?35|F-?16|F-?18/, ['F-14', 'F-4', 'F-5', 'F-7']], ['Attack jets', /A-?10/, ['Su-24', 'Su-22']], ['Trainers', /TRAINER/, ['Yak-130']], ['Transport, cargo and tanker', /KC-?135|C-?130|C-?17/, ['Il-76', 'C-130']], ['Heavy-lift helicopters', /CH-?47|CH-?53/], ['Attack helicopters', /AH-?64/], ['Rescue, light and other helicopters', /AH-?6(?!4)|HH-?60|HELO|HELICOPTER/], ['Electronic warfare and command', /E-?3|PRINCESULTAN-AIRCRAFT/]]],
    ['Vehicles', [['Tracked', /TANK_VEHICLE|TRACKED/], ['Wheeled', /WHEELED/], ['Missile launchers', /MISSILE_LAUNCHER/, ['launchers']]]],
    ['Buildings', [['Headquarters and command', /CAOC/], ['Barracks', /BARRACKS/], ['Hangars', /HANGAR/], ['Storage', /WAREHOUSE|STORAGE/], ['Medical', /HOSPITAL|MEDICAL/]]],
    ['Air defense', [['Air intercept', /PATRIOT|ALISALEM-AD/], ['Radar and communications', /THAAD|RADOME|ARIFJAN-COMMS|RADAR/]]],
    ['Naval', [['Aircraft carrier', /AIRCRAFT_CARRIER/], ['Cruiser', /CRUISER/], ['Destroyer', /DESTROYER/], ['Frigate', /DENA|JAMARAN/, ['Frigates']], ['Corvette', /BAYANDOR|NAGHDI/, ['Corvettes']], ['Gunboat and small craft', /SMALLBOATS/, ['Fast attack craft']], ['Submarine', /SUBMARINE_LOSS/, ['Submarines']], ['Unmanned', /DIVE-LD/], ['Mine-laying', /MINE_LAYING/, ['Mine-laying small craft']], ['Drone carrier and support ship', /SHAHIDBAGHERI|MAKRAN/, ['AFSB / power-projection hulls']], ['Mixed, types not separated', /100-VESSELS/]]],
    ['Merchant ships and energy', [['Oil and gas tankers', /TANKER|M\/T |HASNA|SEVDA|SETTEBELLO|KYLO|NOXEN/], ['Pipeline', /PIPELINE/], ['Other merchant ships', /./]]]
  ];

  function lossKind(record) {
    // The identity fields come first. Notes are not read, because a note may name something that was not lost.
    const text = `${record.loss_id} ${record.item || ''} ${record.asset_class || ''} ${record.ship_name || ''}`.toUpperCase();
    if (/^MAT-SHIP|COMMERCIAL|TANKER|CARGO_?VESSEL/.test(text) && !/KC-?135/.test(text)) { const [family, types] = LOSS_TYPES[5]; return [family, types.find(([, test]) => test.test(text))[0]]; }
    for (const [family, types] of LOSS_TYPES.slice(0, 5)) for (const [type, test] of types) if (test.test(text)) return [family, type];
    const [family, types] = LOSS_TYPES[5]; return [family, types.find(([, test]) => test.test(text))[0]];
  }

  function lossTiles(host, losses, sideOf, display, chosen) {
    const section = storyFrame(host, 'What was lost, by type', 'Each tile is one record, and the number is how many items it covers. A question mark means nobody has given a number. “None on record” does not mean that nothing was lost. These are not scores: the sides were not counted the same way.', 'losses');
    const words = { gone: 'Destroyed, lost or seized', damaged: 'Damaged or disabled', open: 'Reported or claimed, or not settled' };
    const key = append(section, 'ul', 'story-key'); Object.entries(words).forEach(([state, label]) => { const item = append(key, 'li'); append(item, 'i', `story-tile is-${state}`).setAttribute('aria-hidden', 'true'); append(item, 'span', '', label); });
    const estimate = append(key, 'li'); append(estimate, 'i', 'loss-estimate-mark').setAttribute('aria-hidden', 'true'); append(estimate, 'span', '', 'Iran, counted as a type total and not ship by ship or plane by plane');
    const parts = new Map(); asArray(display && display.iran && display.iran.headline_categories).filter(row => ['aircraft', 'naval_total'].includes(row.id)).forEach(row => asArray(row.components).forEach(([name, count]) => parts.set(name, count)));
    const launchers = asArray(display && display.iran && display.iran.headline_categories).find(row => row.id === 'launchers');
    const kinds = new Map(losses.map(record => [record.loss_id, lossKind(record)]));
    LOSS_TYPES.forEach(([family, types]) => {
      const inFamily = losses.filter(record => kinds.get(record.loss_id)[0] === family); const group = append(section, 'section', 'loss-family'); const head = append(group, 'h4', '', family); append(head, 'small', '', `${inFamily.length} record${inFamily.length === 1 ? '' : 's'}`); const table = append(group, 'ul', 'loss-types');
      const empty = [];
      types.forEach(([type, , names]) => {
        const records = inFamily.filter(record => kinds.get(record.loss_id)[1] === type); const counted = asArray(names).filter(name => parts.has(name)); const showLaunchers = names && names[0] === 'launchers' && launchers;
        if (!records.length && !counted.length && !showLaunchers) { empty.push(type); return; }
        const row = append(table, 'li', 'loss-type'); row.dataset.lossType = `${family}: ${type}`; append(row, 'p', 'loss-type-name', type); const cells = append(row, 'div', 'loss-type-sides');
        const sides = new Map(); records.forEach(record => { const [side] = sideOf(record); if (!sides.has(side)) sides.set(side, []); sides.get(side).push(record); });
        sides.forEach((rows, side) => {
          const cell = append(cells, 'div', 'loss-type-side'); sideTag(cell, side); const list = append(cell, 'ul');
          rows.sort((a, b) => Object.keys(words).indexOf(lossState(a)) - Object.keys(words).indexOf(lossState(b))).forEach(record => {
            const none = record.quantity === null || record.quantity === undefined || record.quantity === ''; const state = lossState(record); const count = none ? '?' : formatNumber(record.quantity);
            const tile = append(append(list, 'li'), 'button', `story-tile is-${state}`, count); tile.type = 'button'; tile.dataset.lossTile = record.loss_id; const name = publicNarrative(record.item || record.ship_name || plainLabel(record.asset_class, 'Loss record')).replace(/\bMq-9\b/, 'MQ-9');
            tile.title = name; tile.setAttribute('aria-label', `${name}. ${plainLabel(record.status, 'Status unresolved')}. ${lossQuantityLabel(record)}. Show this loss.`);
            tile.addEventListener('click', () => { table.querySelectorAll('.story-tile').forEach(other => other.removeAttribute('aria-current')); tile.setAttribute('aria-current', 'true'); showLoss(group, row, record, name, words[state], side); });
          });
        });
        if (counted.length || showLaunchers) { const cell = append(cells, 'p', 'loss-estimate'); append(cell, 'strong', '', showLaunchers ? String(launchers.headline) : formatNumber(counted.reduce((sum, name) => sum + Number(parts.get(name)), 0))); sideTag(cell, showLaunchers ? 'Iran, reported neutralized, which is not the same as destroyed' : `Iran, type total${counted.length > 1 || type === 'Trainers' ? `: ${counted.map(name => `${name} ${parts.get(name)}`).join(', ')}` : records.length ? '. The ships recorded one by one may be among them' : ''}`); }
      });
      if (empty.length) append(group, 'p', 'loss-none', `None on record: ${empty.join(', ').toLowerCase()}.`);
    });
    if (chosen) { const tile = [...section.querySelectorAll('[data-loss-tile]')].find(node => node.dataset.lossTile === chosen); if (tile) { tile.click(); section.dataset.lossChosen = chosen; } }
    return section;
  }

  function showLoss(group, row, record, name, state, side) {
    const old = group.querySelector('.loss-answer'); if (old) old.remove();
    const panel = append(row, 'section', 'loss-answer'); panel.setAttribute('aria-live', 'polite'); append(panel, 'h5', '', name); const facts = append(panel, 'dl');
    [['Side', side], ['State', state], ['How many', lossQuantityLabel(record).replace(/^Quantity: /, '')], ['Date', isDay(record.event_date) ? dayName(record.event_date) : 'Not stated on this record']].forEach(([term, value]) => { const row = append(facts, 'div'); append(row, 'dt', '', term); if (term === 'Side') sideTag(row, value, 'dd'); else append(row, 'dd', '', value); });
    const note = publicNarrative(record.note || (/^[A-Z_]+$/.test(record.disposition || '') ? '' : record.disposition), ''); if (note) append(panel, 'p', '', note);
    const actions = append(panel, 'p', 'loss-answer-actions'); const open = append(actions, 'button', 'action', 'Read the full record and its sources'); open.type = 'button';
    open.addEventListener('click', () => openRecord(group.ownerDocument.getElementById(`loss-${String(record.loss_id).replace(/[^A-Za-z0-9_-]/g, '-')}`)));
    if (/^MAT-(WIKI|SHIP)-/.test(record.loss_id)) { const link = append(actions, 'a', '', 'See the attack among the weapon results'); link.href = routeHref('military.weapons', { outcome: 'hit' }); }
  }

  // Where each outlet is based. The record decides first. A place the Guide worked out from a public page is marked as such.
  const WOL_PLACES = { US: ['United States', -77, 38.9], GB: ['United Kingdom', -1.5, 52.4], ES: ['Spain', -3.7, 40.4], IT: ['Italy', 12.5, 41.9], BG: ['Bulgaria', 25.2, 42.7], LB: ['Lebanon', 35.5, 33.9], IR: ['Iran', 53, 32.6], YE: ['Yemen', 44.6, 15.4], IN: ['India', 73, 19.1], KE: ['Kenya', 36.8, -1.2], SG: ['Singapore', 103.8, 1.3] };
  const WOL_READING = {
    'AMP::WEB-ALMANAR-TV': ['LB', 'https://en.wikipedia.org/wiki/Al-Manar'], 'AMP::WEB-LANTIDIPLOMATICO': ['IT', 'https://www.lindipendente.online/2022/01/05/la-censura-di-facebook-in-italia-colpisce-ancora-e-la-volta-de-lantidiplomatico/'],
    'AMP::WEB-PEOPLES-VOICE': ['US', 'https://en.wikipedia.org/wiki/The_People%27s_Voice_(website)'], 'AMP::WEB-GLOBALSECURITY-ORG': ['US', 'https://www.globalsecurity.org/org/staff/pike.htm'],
    'AMP::WEB-JANATA-WEEKLY': ['IN', 'https://janataweekly.org/about-us/'], 'AMP::BLOG-PANAFRICAN-NEWS-WIRE': ['US', 'https://www.sourcewatch.org/index.php/Abayomi_Azikiwe'],
    'AMP::TG-BGMILITARY': ['BG', 'https://www.globalsecurity.org/military/library/news/2024/05/mil-240522-rferl03.htm'], 'AMP::WEB-TRUTHSEEKER': ['GB', 'https://mediabiasfactcheck.com/the-truth-seeker/'],
    'AMP::FORUM-KENYATALK-HNO-HH': ['KE', 'https://androidkenya.com/2018/10/kenyatalk-forum-google-play-store/', true], 'AMP::FORUM-BURBUJA-UCHPA': ['ES', 'https://www.rankia.com/blog/fernan2/364193-burbuja-inmobiliaria-espana', true], 'AMP::FORUM-TRADE2WIN-ILILILILI': ['GB', 'https://www.flexjobs.com/remote-jobs/company/trade2win', true]
  };

  function svgPart(host, name, attributes) {
    const node = host.ownerDocument.createElementNS('http://www.w3.org/2000/svg', name); Object.entries(attributes || {}).forEach(([key, value]) => node.setAttribute(key, String(value))); host.append(node); return node;
  }

  function wolReach(host, context, graph, observations, tools) {
    const nodes = asArray(graph.nodes); const edges = asArray(graph.edges).filter(edge => edge.from_node_id !== edge.to_node_id); if (!edges.length) return null;
    const nodeById = new Map(nodes.map(node => [node.node_id, node])); const observed = new Map(asArray(observations).filter(row => row.amplifier_country_code).map(row => [row.amplifier_source_id, row.amplifier_country_code]));
    const placeOf = id => { const node = nodeById.get(id) || {}; const code = node.country_code || observed.get(id); if (code) return { code, basis: 'record' }; return WOL_READING[id] ? { code: WOL_READING[id][0], basis: 'reading', url: WOL_READING[id][1], forum: Boolean(WOL_READING[id][2]) } : { code: '', basis: 'none' }; };
    const section = storyFrame(host, 'Who said it, and who passed it on', 'A few sources start a false story. Many others carry it. Choose a source to follow only its stories. For most of the carriers, nobody has established where they are.', 'reach'); section.id = 'wol-reach';
    const starters = nodes.filter(node => node.node_type === 'BULLSHITTER').map(node => ({ node, out: edges.filter(edge => edge.from_node_id === node.node_id) })).sort((a, b) => b.out.length - a.out.length || String(a.node.display_name).localeCompare(String(b.node.display_name)));
    const most = Math.max(...starters.map(row => row.out.length)); const shared = new Set([...new Set(edges.map(edge => edge.to_node_id))].filter(id => new Set(edges.filter(edge => edge.to_node_id === id).map(edge => edge.from_node_id)).size > 1));
    const name = node => publicNarrative(node && node.display_name, 'Unknown source');
    const pickerHost = append(section, 'div', 'reach-layout');
    const picker = pickOne(pickerHost, 'Where the story went', [{ key: 'all', out: edges, draw(button) { append(button, 'strong', '', 'All sources together'); append(button, 'span', 'reach-count', `${new Set(edges.map(edge => edge.to_node_id)).size} accounts passed something on`); } },
      ...starters.map(({ node, out }) => ({ key: node.node_id, node, out, draw(button) { append(button, 'strong', '', name(node)); const dots = append(button, 'span', 'reach-dots'); dots.setAttribute('aria-hidden', 'true'); out.forEach(edge => append(dots, 'i', shared.has(edge.to_node_id) ? 'is-shared' : '')); append(button, 'span', 'reach-count', out.length ? `${out.length} passed it on` : 'Nobody on record passed it on'); button.dataset.empty = String(!out.length); button.dataset.share = String(Math.ceil(out.length / most * 4)); } }))
    ], (panel, choice) => {
      const width = 1000; const height = 440; const xy = (lon, lat) => [(lon + 90) / 200 * width, (62 - lat) / 68 * height];
      const byPlace = new Map(); choice.out.forEach(edge => { const place = placeOf(edge.to_node_id); if (!byPlace.has(place.code)) byPlace.set(place.code, []); byPlace.get(place.code).push({ edge, place }); });
      const origins = choice.node ? [choice.node] : starters.filter(row => row.out.length).map(row => row.node); const originCodes = [...new Set(origins.map(node => placeOf(node.node_id).code).filter(Boolean))];
      append(panel, 'h4', '', choice.node ? `${name(choice.node)}: ${choice.out.length ? `passed on by ${choice.out.length} other account${choice.out.length === 1 ? '' : 's'}` : 'nobody on record passed it on'}` : 'Every recorded handover');
      if (choice.out.length || originCodes.length) {
        const frame = append(panel, 'div', 'reach-map'); frame.tabIndex = 0; frame.setAttribute('role', 'group'); frame.setAttribute('aria-label', 'Map of handovers. The same facts are listed below it.');
        const svg = svgPart(frame, 'svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': `Lines from where a story started to where it was passed on. ${[...byPlace].map(([code, rows]) => `${code ? WOL_PLACES[code][0] : 'Origin not established'}: ${rows.length}`).join('. ')}.` });
        const geography = root && root.ATLAS_REFERENCE_GEOGRAPHY; const land = svgPart(svg, 'g', { class: 'reach-land' });
        asArray(geography && geography.features).filter(feature => feature.properties.layer !== 'hormuz_10m').forEach(feature => { const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates; svgPart(land, 'path', { d: polygons.map(rings => rings.map(ring => `M${ring.map(([lon, lat]) => xy(lon, lat).map(value => value.toFixed(1)).join(' ')).join('L')}Z`).join('')).join('') }); });
        const unknown = [225, 330]; const spots = new Map(Object.entries(WOL_PLACES).map(([code, [, lon, lat]]) => [code, xy(lon, lat)])); const lines = svgPart(svg, 'g', { class: 'reach-lines' }); const pairs = new Map();
        choice.out.forEach(edge => { const from = placeOf(edge.from_node_id).code; const to = placeOf(edge.to_node_id).code; const pair = `${from}|${to}`; pairs.set(pair, (pairs.get(pair) || 0) + 1); });
        pairs.forEach((count, pair) => { const [from, to] = pair.split('|'); if (from === to) return; const start = from ? spots.get(from) : unknown; const end = to ? spots.get(to) : unknown; const lift = Math.min(90, Math.hypot(end[0] - start[0], end[1] - start[1]) * .22); svgPart(lines, 'path', { d: `M${start[0]} ${start[1]}Q${(start[0] + end[0]) / 2} ${(start[1] + end[1]) / 2 - lift} ${end[0]} ${end[1]}`, 'stroke-width': Math.min(9, 1.5 + count * .6), class: to && from ? '' : 'is-unknown' }); });
        const marks = svgPart(svg, 'g', { class: 'reach-places' }); const shown = new Set([...originCodes, ...[...byPlace.keys()].filter(Boolean)]);
        shown.forEach(code => { const [x, y] = spots.get(code); const rows = byPlace.get(code) || []; const starts = originCodes.includes(code); const reading = !starts && rows.length && rows.every(row => row.place.basis === 'reading'); const group = svgPart(marks, 'g', { class: `reach-place${starts ? ' is-start' : ''}${reading ? ' is-reading' : ''}` });
          if (starts) svgPart(group, 'rect', { x: x - 9, y: y - 9, width: 18, height: 18 }); else svgPart(group, 'circle', { cx: x, cy: y, r: 8 });
          const right = code === 'SG' || code === 'IN'; const above = ['LB', 'GB', 'ES'].includes(code); const flag = flagSource && flagSource.resolve(code.toLowerCase()); if (flag) svgPart(group, 'image', { href: flag.path, x: x - 12, y: y + 11, width: 24, height: 18 }); const label = svgPart(group, 'text', { x: code === 'US' ? 8 : right || code === 'ES' ? x - 14 : x + 14, y: code === 'US' ? y - 18 : above ? y - 10 : y + 6, 'text-anchor': right || code === 'ES' ? 'end' : 'start' }); label.textContent = `${WOL_PLACES[code][0]}${rows.length ? ` ${rows.length}` : ''}`; });
        if (byPlace.has('') || origins.some(node => !placeOf(node.node_id).code)) { const group = svgPart(marks, 'g', { class: 'reach-unknown' }); svgPart(group, 'rect', { x: 95, y: 306, width: 260, height: 62 }); const first = svgPart(group, 'text', { x: 225, y: 331, 'text-anchor': 'middle' }); first.textContent = 'Origin not established'; const second = svgPart(group, 'text', { x: 225, y: 355, 'text-anchor': 'middle', class: 'reach-number' }); second.textContent = `${(byPlace.get('') || []).length} accounts`; }
        const key = append(panel, 'ul', 'story-key'); [['is-start', 'A story started here'], ['', 'Passed on here'], ['is-reading', 'Place worked out by the Guide, not in the record'], ['is-unknown', 'To or from an origin nobody has established']].forEach(([mark, label]) => { const item = append(key, 'li'); append(item, 'i', `reach-key ${mark}`).setAttribute('aria-hidden', 'true'); append(item, 'span', '', label); });
      }
      [...byPlace].sort((a, b) => !a[0] - !b[0] || b[1].length - a[1].length).forEach(([code, rows]) => {
        const group = append(panel, 'details', 'reach-country'); group.dataset.reachCountry = code || 'none'; const summary = append(group, 'summary'); sideTag(summary, code ? WOL_PLACES[code] ? WOL_PLACES[code][0] : code : 'Origin not established', 'strong'); append(summary, 'span', '', String(rows.length)); const list = append(group, 'ul');
        rows.sort((a, b) => name(nodeById.get(a.edge.to_node_id)).localeCompare(name(nodeById.get(b.edge.to_node_id)))).forEach(({ edge, place }) => {
          const item = append(list, 'li'); append(item, 'strong', '', name(nodeById.get(edge.to_node_id))); if (!choice.node) append(item, 'span', '', `passed on ${name(nodeById.get(edge.from_node_id))}`);
          const links = append(item, 'span', 'reach-links'); asArray(edge.public_receipts).slice(0, 3).forEach((receipt, index) => { const href = tools.safeHref(receipt.url || receipt.archive_url); if (!href) return; const link = append(links, 'a', '', receipt.published_at ? readableDate(String(receipt.published_at).slice(0, 10)) : `Post ${index + 1}`); link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer'; });
          if (place.basis === 'reading') { const note = append(item, 'small', 'reach-basis', place.forum ? 'Where the forum is based, not the writer. ' : 'Place worked out by the Guide. '); const link = append(note, 'a', '', 'Why'); link.href = place.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.setAttribute('aria-label', `Why ${name(nodeById.get(edge.to_node_id))} is placed here`); }
        });
      });
    });
    append(section, 'p', 'chart-hint', `One dot is one account that passed a story on. A yellow dot carried stories from more than one source. ${shared.size} accounts did. Lines join countries, not addresses.`);
    picker.pick('all'); return section;
  }

  // Every recorded handover, story by story. One dot is one account that passed the story on.
  function handoverStories(edges, observations, incidentById) {
    const edgeByObservation = new Map(); edges.forEach(edge => asArray(edge.observation_ids).forEach(id => edgeByObservation.set(id, edge)));
    const stories = new Map();
    asArray(observations).forEach(row => {
      const edge = edgeByObservation.get(row.observation_id); if (!edge) return;
      const key = `${edge.from_node_id}|${row.bullshitter_event_id}`; const incident = incidentById.get(row.bullshitter_event_id) || {};
      if (!stories.has(key)) stories.set(key, { key, source: edge.from_node_id, incident, date: String(incident.published_at || incident.first_observed_at || '').slice(0, 10), carriers: new Map() });
      const story = stories.get(key); const receipts = asArray(row.public_receipts); const dates = receipts.map(receipt => String(receipt.published_at || '').slice(0, 10)).filter(isDay).sort();
      const known = story.carriers.get(edge.to_node_id); const date = dates[0] || '';
      if (known) { if (date && (!known.date || date < known.date)) known.date = date; } else story.carriers.set(edge.to_node_id, { id: edge.to_node_id, edge, date, self: edge.from_node_id === edge.to_node_id });
    });
    return [...stories.values()].map(story => ({ ...story, carriers: [...story.carriers.values()].map(row => ({ ...row, wait: isDay(story.date) && row.date ? dayNumber(row.date) - dayNumber(story.date) : null })).sort((a, b) => (a.wait === null) - (b.wait === null) || a.wait - b.wait) })).sort((a, b) => a.date.localeCompare(b.date) || a.key.localeCompare(b.key));
  }

  const HANDOVER_WAITS = [['Same day', wait => wait !== null && wait <= 0], ['Next day', wait => wait === 1], ['2 to 7 days', wait => wait > 1 && wait < 8], ['Later', wait => wait > 7], ['Date not on record', wait => wait === null]];
  const waitName = wait => wait === null ? 'Date not on record' : wait <= 0 ? 'Same day' : wait === 1 ? 'Next day' : `${wait} days later`;

  function handoverBoard(host, { mode, node, edgeId, stories, name, flag, claim, fact, pickStory, pickCarrier }) {
    host.replaceChildren();
    const several = new Set([...new Set(stories.flatMap(story => story.carriers.map(row => row.id)))].filter(id => new Set(stories.filter(story => story.carriers.some(row => row.id === id && !row.self)).map(story => story.source)).size > 1));
    const dot = (parent, row) => { append(parent, 'i', row.self ? 'is-self' : several.has(row.id) ? 'is-shared' : '').dataset.edge = row.edge.edge_id; };
    const count = story => story.carriers.filter(row => !row.self).length; const spread = rows => new Set(rows.flatMap(story => story.carriers.filter(row => !row.self).map(row => row.id))).size; const people = total => `${total} account${total === 1 ? '' : 's'}`;
    const key = marks => { const list = append(host, 'ul', 'story-key handover-key'); marks.forEach(([mark, label]) => { const item = append(list, 'li'); append(item, 'i', `handover-dot ${mark}`).setAttribute('aria-hidden', 'true'); append(item, 'span', '', label); }); };
    const marks = [['', 'One account that passed the story on'], ['is-shared', 'It passed on stories from more than one source'], ['is-self', 'The source posted its own story again']];
    if (mode === 'full') {
      const sources = [...new Set(stories.map(story => story.source))].map(id => ({ id, rows: stories.filter(story => story.source === id) })).sort((a, b) => b.rows.reduce((sum, row) => sum + row.carriers.length, 0) - a.rows.reduce((sum, row) => sum + row.carriers.length, 0));
      key(marks); const list = append(host, 'ol', 'handover-lanes');
      sources.forEach(({ id, rows }) => {
        const lane = append(list, 'li', 'handover-lane'); const head = append(lane, 'div', 'handover-who'); flag(head, id); append(head, 'strong', '', name(id));
        append(head, 'span', '', `${rows.length} stor${rows.length === 1 ? 'y' : 'ies'}, passed on by ${people(spread(rows))}`);
        const row = append(lane, 'div', 'handover-columns');
        rows.forEach(story => { const button = append(row, 'button', 'handover-column'); button.type = 'button'; button.dataset.story = story.key; button.setAttribute('aria-label', `${readableDate(story.date)}: ${claim(story.incident)} ${count(story) ? `Passed on by ${people(count(story))}.` : 'Only posted again by the source itself.'} Open this story.`); button.title = claim(story.incident); const stack = append(button, 'span', 'handover-stack'); stack.setAttribute('aria-hidden', 'true'); story.carriers.forEach(carrier => dot(stack, carrier)); append(button, 'b', count(story) ? '' : 'is-word', count(story) ? String(count(story)) : 'Itself'); append(button, 'span', 'handover-date', isDay(story.date) ? dayName(story.date) : 'No date'); button.addEventListener('click', () => pickStory(story)); });
      });
      return;
    }
    const shown = node ? stories.filter(story => story.source === node.node_id || story.carriers.some(row => row.id === node.node_id)) : stories;
    if (!shown.length) { append(host, 'p', 'handover-none', `Nobody on record passed on a story from ${node ? name(node.node_id) : 'this source'}. The false claims themselves are listed under the award.`); return; }
    if (mode === 'trace') {
      const panel = append(host, 'div', 'wol-mobile-trace'); const used = HANDOVER_WAITS; const all = shown.flatMap(story => story.carriers.filter(row => !row.self)); const early = all.filter(row => row.wait !== null && row.wait <= 1).length; const dated = all.filter(row => row.wait !== null).length;
      const line = append(panel, 'p', 'handover-finding'); append(line, 'strong', '', `${early} of ${dated}`); line.append(` handovers with a date happened by the next day.${all.length > dated ? ` ${all.length - dated} more have no date on record.` : ''}`);
      const frame = append(panel, 'div', 'handover-scroll'); frame.tabIndex = 0; frame.setAttribute('role', 'region'); frame.setAttribute('aria-label', 'How long each story took to be passed on');
      const table = append(frame, 'table', 'handover-table'); const top = append(append(table, 'thead'), 'tr'); append(top, 'th', '', 'The story').scope = 'col'; used.forEach(([label]) => { append(top, 'th', '', label).scope = 'col'; });
      const body = append(table, 'tbody'); shown.forEach(story => { const row = append(body, 'tr'); const cell = append(row, 'th'); cell.scope = 'row'; const button = append(cell, 'button', 'handover-open'); button.type = 'button'; button.dataset.story = story.key; append(button, 'span', '', `${isDay(story.date) ? dayName(story.date) : 'No date'}${node && node.node_id === story.source ? '' : ` · ${name(story.source)}`}`); append(button, 'strong', '', claim(story.incident)); button.addEventListener('click', () => pickStory(story));
        used.forEach(([label, test]) => { const rows = story.carriers.filter(carrier => test(carrier.wait)); const slot = append(row, 'td'); slot.dataset.wait = label; if (!rows.length) { append(slot, 'span', 'visually-hidden', 'None'); slot.dataset.empty = 'true'; return; } const dots = append(slot, 'span', 'handover-stack is-flat'); dots.setAttribute('aria-hidden', 'true'); rows.forEach(carrier => dot(dots, carrier)); append(slot, 'span', 'handover-names', rows.length > 3 ? `${rows.slice(0, 2).map(carrier => name(carrier.id)).join(', ')} and ${rows.length - 2} more` : rows.map(carrier => carrier.self ? 'The source itself' : name(carrier.id)).join(', ')); }); });
      key(marks); return;
    }
    if (node) { const own = shown.filter(story => story.source === node.node_id); const other = shown.length - own.length; const head = append(host, 'div', 'handover-who handover-head'); flag(head, node.node_id); append(head, 'strong', '', name(node.node_id)); append(head, 'span', '', [own.length ? `${own.length} stor${own.length === 1 ? 'y' : 'ies'}, passed on by ${people(spread(own))}` : '', other ? `${own.length ? 'Also passed on' : 'Passed on'} ${other} stor${other === 1 ? 'y' : 'ies'} from ${[...new Set(shown.filter(story => story.source !== node.node_id).map(story => name(story.source)))].join(' and ')}` : ''].filter(Boolean).join('. ')); }
    const list = append(host, 'ol', 'handover-stories');
    shown.forEach(story => {
      const item = append(list, 'li', 'handover-story'); item.dataset.story = story.key; const said = append(item, 'div', 'handover-said');
      append(said, 'p', 'handover-when', `${readableDate(story.date)}${node && node.node_id === story.source ? '' : ` · ${name(story.source)}`}`); append(said, 'p', 'handover-claim', claim(story.incident)); const truth = append(said, 'p', 'handover-truth'); append(truth, 'strong', '', 'The record: '); truth.append(fact(story.incident));
      const out = append(item, 'div', 'handover-out'); const total = append(out, 'p', 'handover-total'); if (count(story)) { append(total, 'strong', '', String(count(story))); total.append(count(story) === 1 ? ' account passed it on' : ' accounts passed it on'); } else total.append('Nobody else on record passed it on');
      const groups = new Map(); story.carriers.forEach(row => { const label = waitName(row.wait); if (!groups.has(label)) groups.set(label, []); groups.get(label).push(row); });
      groups.forEach((rows, label) => { const group = append(out, 'div', 'handover-group'); append(group, 'h4', '', label); const names = append(group, 'ul'); rows.forEach(row => { const button = append(append(names, 'li'), 'button', `handover-name${row.self ? ' is-self' : several.has(row.id) ? ' is-shared' : ''}`); button.type = 'button'; button.dataset.edge = row.edge.edge_id; button.setAttribute('aria-pressed', String(row.edge.edge_id === edgeId || Boolean(node) && node.node_id === row.id && !row.self)); append(button, 'i', '').setAttribute('aria-hidden', 'true'); append(button, 'span', '', row.self ? `${name(row.id)}, again` : name(row.id)); button.addEventListener('click', () => pickCarrier(row.edge.edge_id)); }); });
    });
    key(marks);
  }

  // The award is an insult with a receipt. The joke may only use what the cited incident records.
  const AWARD_JABS = {
    'WOL-SRC-ETHAN-LEVINS': ['The Nineteen Tanks Cup', 'WOL-BS-ETHAN-19-TANKS-2006-PHOTO-20260327', 'The tank in the photo burned in 2006. Levins has now destroyed it a second time.'],
    'WOL-SRC-VALENTI-VIDEOS': ['The Nuclear War Nobody Threatened', 'WOL-BS-VALENTI-MAR3-NUCLEAR-WAR-20260303', 'Trump was talking about Iran’s nuclear program. The nuclear war was added at no extra charge.'],
    'WOL-SRC-PRESS-TV': ['The Wrong Airplane Trophy', 'WOL-EVT-F15E-002', 'It was an F-15E. They printed that correction themselves, so somebody there can count engines.'],
    'WOL-SRC-TASNIM': ['The Failed Rescue That Worked', 'WOL-EVT-PUB-TASNIM-RESCUE-FAILURE-20260405', 'The rescue succeeded. Nobody rescued the headline.'],
    'WOL-SRC-LIM-TEAN': ['The Broken Calculator', 'WOL-BS-LIM-TEAN-INSURANCE-4000X-20260723', 'From 0.1 percent to 4 percent is 40 times. Close. Only off by a factor of a hundred.'],
    'WOL-SRC-MEIDASTOUCH': ['The Empty Cupboard', 'WOL-BS-MEIDAS-RAN-OUT-ALL-WEAPONS-20260807', 'Four days later, U.S. forces fired two Hellfire missiles. They must have found them behind the couch.'],
    'WOL-SRC-RKM-RKMTIMES': ['The Unsinkable Ship, Sunk', 'WOL-BS-RKM-LINCOLN-SUNK-20260301', 'The aircraft carrier did not sink. It is a large ship, and somebody would have noticed.'],
    'WOL-SRC-WMX-MEDIA': ['The Wrong Beach Medal', 'WOL-BS-WMX-EILAT-DAYTONA-20260315', 'That is Daytona Beach. It is in Florida. The missiles were not.'],
    'WOL-SRC-ZARDSI': ['The Airport of Exile', 'WOL-BS-ZARDSI-KRAKOW-FLEEING-ISRAELIS-20260309', 'The footage was from January. They were fleeing a war that had not started.']
  };

  // What is stuck in each pile. A new winner gets a plain one.
  const AWARD_PROPS = { 'WOL-SRC-ETHAN-LEVINS': ['tank', 'a toy tank'], 'WOL-SRC-VALENTI-VIDEOS': ['mushroom', 'a cotton-wool mushroom cloud'], 'WOL-SRC-PRESS-TV': ['jet', 'the wrong toy airplane, nose first'], 'WOL-SRC-TASNIM': ['ring', 'a life ring'], 'WOL-SRC-LIM-TEAN': ['calculator', 'a calculator snapped in two'], 'WOL-SRC-MEIDASTOUCH': ['cupboard', 'an empty cupboard'], 'WOL-SRC-RKM-RKMTIMES': ['ship', 'a toy aircraft carrier, still afloat'], 'WOL-SRC-WMX-MEDIA': ['beach', 'a beach umbrella'], 'WOL-SRC-ZARDSI': ['suitcase', 'a packed suitcase'] };
  // AWARD_ART start: 3D renders packed by prototypes/site-r3/trophy/pack.py. Do not edit by hand.
  const AWARD_ART = Object.freeze({
    beach: 'data:image/avif;base64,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',
    bull: 'data:image/avif;base64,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',
    calculator: 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAANzbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAACxpbG9jAAAAAEQAAAIAAQAAAAEAAA33AAA08wACAAAAAQAAA5sAAApcAAAAQmlpbmYAAAAAAAIAAAAaaW5mZQIAAAAAAQAAYXYwMUNvbG9yAAAAABppbmZlAgAAAAACAABhdjAxQWxwaGEAAAAAGmlyZWYAAAAAAAAADmF1eGwAAgABAAEAAAKwaXBycAAAAolpcGNvAAAAFGlzcGUAAAAAAAABuAAAAsEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBBAwAAAAB7GNvbHJwcm9mAAAB4GxjbXMEIAAAbW50clJHQiBYWVogB+IAAwAUAAkADgAdYWNzcE1TRlQAAAAAc2F3c2N0cmwAAAAAAAAAAAAAAAAAAPbWAAEAAAAA0y1oYW5keem/Vlo+AbaDI4VVRvdPqgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKZGVzYwAAAPwAAAAkY3BydAAAASAAAAAid3RwdAAAAUQAAAAUY2hhZAAAAVgAAAAsclhZWgAAAYQAAAAUZ1hZWgAAAZgAAAAUYlhZWgAAAawAAAAUclRSQwAAAcAAAAAgZ1RSQwAAAcAAAAAgYlRSQwAAAcAAAAAgbWx1YwAAAAAAAAABAAAADGVuVVMAAAAIAAAAHABzAFIARwBCbWx1YwAAAAAAAAABAAAADGVuVVMAAAAGAAAAHABDAEMAMAAAWFlaIAAAAAAAAPbWAAEAAAAA0y1zZjMyAAAAAAABDD8AAAXd///zJgAAB5AAAP2S///7of///aIAAAPcAADAcVhZWiAAAAAAAABvoAAAOPIAAAOPWFlaIAAAAAAAAGKWAAC3iQAAGNpYWVogAAAAAAAAJKAAAA+FAAC2xHBhcmEAAAAAAAMAAAACZmkAAPKnAAANWQAAE9AAAApbAAAAE2NvbHJuY2x4AAIAAgAGgAAAAA5waXhpAAAAAAEIAAAADGF2MUOBBBwAAAAAOGF1eEMAAAAAdXJuOm1wZWc6bXBlZ0I6Y2ljcDpzeXN0ZW1zOmF1eGlsaWFyeTphbHBoYQAAAAAfaXBtYQAAAAAAAAACAAEFAQKDBAUAAgQBBocIAAA/V21kYXQSAAoHGSJ29gMqgDLOFBRhAPVE8AB2BuDIkEhnivANkCBDADG1C8WIIDsegJmk2fS6D64KYH96JqVW86gi15D474PmebDUJzuMzvU71X/T1kNDPqLcVD31IrN87uqdnqZtrNg/pbJbuzfIYXaHTQnHRkHgGQ/qcQw9CFpjA9QGVs3ZxdNzJQP/U0CVmVJrKQAYIZYfjK/NY2zbHiZHS43yfwYAJzsewB8GaZvsgZs6pGDo0UXaXepCBLl8U7Dk0qcG8KUobKsvLzwjRlCpkoX3JpU37/9UvCtvI5P0P179VAD2Ur5xKPyCiDq5CB3caYvg6R4C28mGk8Tp579/ExF1L7rLkhqIBKguJ2AAEwv1t3FocLMi5sZeRZwVQTdgJqfIHLFv4Tj29PeHF2oow1cg+kSjPoIBV4snFIBR4OYsKbR1h9vgr7kP9PKIRy+dvwZH8YfqST21RYOofP7Uj206y4vvA9+uizONgMHu81RzO1yfssWnTlVxb0BJC8wxo7inmJW/7OqJDD5W4TdKuuEDcjDBc/18YoRLPYZ2vcPfQ7f8uOZf4O7G6PEM5L838QqHo0OeQqOlfeEYFf1+t2TT917nZjuEzIhcQqvvt5sDSypajIfoA23Y/CIL9fPO6UMGRlRKHkv1le1VLijTRZjIS80qYjZFb6hJIK0mGcEVQ97xuPm95Ex6/1D4ajW39fSrEOkV5uyR1f5482q+Ty4QkyqSP0tEYOeTlJSEoT26ySVfXIYoNuGNaWHpSADjYxLpkMUe0mA6wlV/1OUE7P/VST4RpVxJ/KG9TiD4J0iZj/amYfFq09NpqNJdQ2h0SnlPiCtzmDr7c8R00x+ChHLzmKC1jnSe+DuZSqU1/BIjDgw14Tb9NFJ+q+r8lb5aA/gJJ2nDS269gQfazhHtqQzDxXXx5bXchME8AIKaIE8PCW9cIpg4kh5PD8puRwXF0QKHfDXoiwkW/d8YToHYjFfhkVgH2CvdFUkpeCFirIyd3PZ0wgZjDoPqwGJ9HLnTdQ3zopdkS2PAS/+aBo1CMexX6j4pvSeA+fEAWKAGAz0F5WyyGRReykfh6cXKqhfOUatQuT8x9uj+hJtld94JGZbIbwGj9pq42v7Ibf9x+eGPqC+Tod+JN9JSLXtLtCI1EJzeiblwZKByWT6Ic0vHPJlnTYGJYpplHJmmp+T9gvudXqiirjA0QX1/XS6r6atUkeKl95+86+4PacjZtlmjBpU8KQVm8ED5OPLEYj6tAs9HdxddQRYtqpTqxPzyyNqZPWiNEhCGFe1voZ7VGMh/0/V9eMbhrPlm96PW8yQ2ZtbMhzCcfM0AyLOax2tbh7oiUjkKQqlEDJhWmryi+W8S2zD34vPKnm8jWGwJu61VeBJVDtl464I7iI+L58cCxamKGvdYlCZEKZrB2+CNa+uTloW8i5SvI2EC8X9rSX07bMZO9hVBz1kqaMpas/TjOgNiG/iQgWEeTPzoYPaV3GHP8le8QIgySsXTjlx6UbVhEzOKgwmSlzrdEpsVPjlyBjhINIs4a2Mc1OPUgf8SbWLWnPbVrx1NHfHsELRX7DkzKh5zEwlCzxHi2m+19iaDqp1bbr037ea/lyco5WkJkJLkuuzERJhkRJHgbZpBsckSSkmFBSZf0AwXaDHBw0ULVWNIjhUyKrcb/UN517V1KYcaWzyogsqU4uSbOXoxUJxm+I22kIe3zw60WZBzzeGPdkKOiFDgjRIg5eGf5QVatafawTh8AC7ROpTWTvq/Ip0KBrzNX2SvUNKtb5DseJRRVd3VPH/MCYzGKfWPJHrxIw3CjxCwGbgxdZCHEMWPFZxCu1c+ziFtG4RQTYplEAEUqcjZuXJ33QSTzP4D1aC4L271gCFZA1Y7IFoNy4kI/LHOXLoIFREMIMHyOT2oHnXAQQjpVYy/4s2GCMbRwVGnjGw1Z3XOS4CCKtutgQ3qrmhkppeFta8z8UGNwS7pdQKcLFNAgzTi/KpBPCEj3TIGc2jI27v/VSI6xXWuTWRx888J/nBAOFpbjsSU/kh+mP0rZXcRvOr38hF/SkzlmsmDKOr8IV7CVwxmnQTL+F/J6oQMPvtgWvBLtmnGzODi6oE6AgFuzfQjhHz4gcy2y13YSeKYw25IAeeK0P5klz0TsM0YBVgazXSwxQ6TPfNt3JWS6OKV/paNzYUFUVAcln/j7hN0enfddOq+WbiwuFxGHReRm5xIfqMuSxTImunqvyvR+vSY2ALC8olYRyUU9FOnGsK4Je5h1Q5QIjxQ/7DnfNQvm4b/Nj/xhxdlZnVwdgfMG3N4gjKQmCAOtezDPmWr53Q8ojyZudYRvnyMiV3vxlVhnhrsxxxfU2NAPjI8Hb/mQaaJ53J2QfH9S84VQMYrwDRmFmtbLlJh7naj5dM2EvTk4SuncIuuF4h/GCGJxTZqNn+O9NXXaMtGmvTs1fCje3FkP5TZdONXBOBFFzW+J9HDmcpdkEi3HtcGJirGjZHKceN7JS1LqXTVDjA76IV9mhd9oO4TVZxMl4mgog34RRiT4UqnT7SuNotESOgpbJ3FeqiZMClpgUZ4TJndsfcxcelwh0XJJ7VWNWe3TL0+Uy9hFuP2LbyjOOw3LrezQcLZLCLeQ1PhzopuFfgmYutXoeeRJZIARpdaG1Ymg+RdRTE4bECOeec6HQeTZiJCOQVu8WZQ41hiPV9IfCN5BqVT+ebohc/3ndO0NZDqMjRNdBw8/qyKQaE3oPdJ042OcpVRwzCtm2thVR4qAXxAAgPzlukXWuyAgQ/33K1xw3loaB+OXEubrtzJ7/6bqIXiwYWwDwakFqi60/mHKrXHHYHz3OCOSSTfvcT7+y7VBnBxf78aKIyWw0vTMnbPNkbssJa/SDFwjOmKh/D62InBdmTLtI64taDzsF+er5ndiy+yDsXqXnIP34ZofXUjCvhibykSx5d9wB7Q56z7vjhKD8tZ0hk/tsz0yx6Z3SxY1t5BvJbvqkBpYhbe3KPlTSQRWbFLx3Ek65q9upPNm0Ekuwg7e+TTu35+cOn6IF4NC6yS9t/w5nr4X6jezVnC4elOuT9xiUyBqoYEvDJtBIewKTXA6JMoclPrHuO1qnKFrS9ff/Ug7xXv3RznnNFBt6YKPQ6VZXD20ln4hQnbJ90j3mHEZmGQ3Q6AxzF2ngw7iqFGmOCA/lmlenB9Du4+JudHWvczn1gkNtd2xGkeJbyiq6nPiz4vC5yMQV9Ey6RjhZcvA1ty+apdasfJaGNUTHJ7OSCHSRACYjDkYYLW5vexXovECXlGtlKvH5+AfgZ8tuX71L+eUPhWGzM667S6PbKJRRXVi+ivrc9isexLU4PP2QJBikvAoxAWFxvzam1EfIZpX2UU4PXVpOeEAL/2pEy5uTi8jS2UuFMR6XbHhGG1ejzM9P8P1jqHx/6guBZ0W5/L5LFQ5omc1GRx2jfwJVu38a1Njt5F1OPD8hDIS585MN8sqdO731FiniAY8FVMCkR8Tdm9IAXF9jCpdKe9w2aCR6XAnbSiK0HRvMdl5n1Wbfh32HESAAoKGSJ29gNkCAgaEDLiaRVnHh4YhibJxppFAZI80AA5GdFu9y+EJlADJMLct8IcqI+1hbb3eMd+eja7lTC45+xIAYjGLLbgoBOGGXaRxOWl5U+UpEfn3x125A8T7F2E07fyOtuJKmBkF2yHPvOoeeyki2hrmZlZ174zFf1YNUi0hVpyGx7exLT27RjgMBMripeEo+DL4hFh3XXksaBPOx+DTKlEbMJij0Mrvv9uVzLEOGSAV/Fq6nINH6OS9KZFzqBHcQ+7DwO4O2LnoLlFq7yxrPCgZTsMrao193OE5GaUPmLY2uRG5egyNKarSxs3Sfm39FHW1ZQ5gT5F2BGG/6jrsRkis3gP5M41un5TW/7oxvraC4GwZyK6C4ezteRhz+cVDqfrKfpAm9mIwhcX1+vJD2mnb4NAWCglc8D5g8+KGaC3yixBbqCOjAvhf5vpPMA3YFPBbbb9C3oildOfjYPHeikQ2ydj+mOOyB5BMbEKgeVd1x0P/aTvuaOoi8kc+q954w2LWYcfYKfI5cxHfDoWKXVPbc2WaplBrw9Saad3b4f5giKNGh1ujl1Ufe6oYlUqaYa7SY44/hL2GoU1uEJBFXEn5UfKQFylxC45+506p/BP/DwY71EgYxxJ6dUFTOR3pFwhklfwaqj93/exwXZNW9DT+mECdBehh33y3/CmzM095DaBvJvMQNldahIh3LzTQa8KZFt8pxeFyKlaPTCVuZTob0MDthW5EnVy0xC7ekuIhN76OZh8LSNG71mnRifcTJ183LcU4Ds1VbrcW/Y55T89S7SR9Elkqdwu7haqnbpdXff4pYlYhOHRsq9PvpnFq4WAB/b117YxjQH5zRPqwMhEy1/ZypHZZBTAUlpnAvjK1BNJyHfqGYhToen/pAYhoVhJDHBX8yueDH6CT+NJVkbvhavFM5TXoQhYZeFHhf325WgxS4BvssKrGnPcfQB1EahvR1BkwdUddqeSNZWhuvfVVMFQQPhSAANTm2r8bmCtuCgPY/F6ZD12buXo3N1pjVh9AWj02PAGN8ef8Ykjh38pc1nqph1LhlaOKODdoGdJvzcZNRWmgdaLX53cJdmqIpuQ1dnzvDKvpJfBJY1XTyezeBHW//O1tvKOOrW3EpQsmQrioz42IiE2N4mvWllDl7i2u/k0/5NmIgzPkYkkxCSE0dbniH6yUorTZh2K3/g7nS4FZLOu+fYCH2IhPEK/z2uxN1Ot1l/FzRYFTSW4CJ5////rLcWr6k7yoBNBwrGrs0Up+WgmOPvB2hGxvpCL63ZL9pXtfEKJ1NyUytK9DM25CGDub/ZURCfzSa5LLSSssDJhn769flkaB0xX5Qs6loAuhrq/rTXyJ/W0oDb5eDcRsP7U2zLcKUQgW4lhyq/MNTntzki2B0eBI+Q5d5Q5amImmRvRN0DvWkQCBiopbJ6Mjv5UbvNyjfa41F3srfPSYIsG/8I/tS49dVUyWVuv6k2bX96P72a5tyeMiykx9hacNdv+Hye+I+2IfIDRqEdqaxNPetofUpJqOIBvRku9uRV661GoT+cqZvB6PMshbiv/QzAII4PIa0dXb466rmTcuPx7hb2LBxelEMSvzt5nRotIN6EaiDLyChN+XpQUkpLXXSQQkybTT/Qok+58qWQL5QW49SXbCYjJw2lNPJQshstpo5za7ec3/wSFMRKM/28LZMtpZDR2Ah50MBAqFSKeYztJ/q8GcYQ0rM59uyfjxvwYbdFgnHMVIdb0YTM4BmnMzD6jQppFTg6GgNmt6JWvRchTgpHJlBQcHc0ibrREvwvz+FB6H2Xhmn5Ey9Nh5yxGkUWbzWNXc23Nht0cdPI/Q85MyLBvcf5qerrGHatVKGov4wtxyLzAK67B2YiLzdfQqW7uRLTGGuPHD/1WugIwzfL21WnVC04fP4qk20sBvLjrVgQuAFe2g/XlxT26G1WFplR8xI/o79oknLsm+AYOHLLwYQmZrCB1cDzxJaAkyfrsGLau41jBDdQ4lH2JiIcT3g0c+I6ubD9oZGL35CWofbxjCn9hP591cL6o2dTq56jx2CGbqajIMr1+l71XpnNNkD8osYnYsiDK9rJduGd7COjiEZ04pOnpCloAjMMSYfxHfTUfHYhb1T3caGIHPbzYevj3eRhvQ91UkxoiOcgIbh1HuNXDDdV+2SqOEfIfRLtb5n5RK5MD7DAXkIVsG7SS/M+aSmAU/UitQmpt8/IpjEN2to+MYExxG455VcaNguB/KR0AI0z8PYTDyhxCkZW3bjO9bGElJT+CuwMF/KU8iC1QxAatyIpWuCqjUSnGw9A8X5vV3ovG1smZ3B02SwzYwqLftBFsn4tQrNe8SzZlXcIkbj9K0mmT6wGRNkfsD07iSwT/lx8WLNuwtSYoF2edFC9aRMxRJt7yqMgdMworjCQ/Lw5Slx6FZJUrxdPn8nlkSxMhFrupxlY7PGDugRVXq0lv4F4r+F2taK5EfdLkz8TV6sfKyXpH2/azuNIMCjPAH3b4Wq7mlr/FUdcvEt6vMNPl6fpfuj9kozmliDBqQltYsTkSByX4scuyKgJj9gephd3uH1dX0pAAjICPZH8ONNOIhCj80nUDqH+HGTyvyml8vcjIOKyMRZMEDu803AYGqvpRTrYWD5ePO+JCKTk9L9QXOpjT9yc9Mq1zNaMqyNm2qW/tzvHUFTsMJ9uxiwIEmBeg+q/Lo+DwVdggk7yfK5lUwLAFRqAxDDxqnuzKe51NFiQOObUInGuS5cQPxbz4FAap99acYleAjR/Y+DwBuHYL1nsCrqlAf61GEAnZhp57EhKyMtrXXCnUHrYDzfC9QMffvfnlJqaqiIPErSaQaYbcAJfsYF6ZEeEb4NVEt6VQtzamyNGuaru7LCUQ8x4JqGws8tqWYNKf9PLDb0EHgZaJpHS6lIzwXwixP3fLrua4QugQ9S0uVPdEBa6rJmbQvYE4HIEMe8G9Y6slvNtrM7wVsyHf6tXvYDZnueFth1XKI39l29aL8MLLY1qylqJEXXYpcjMxGZQGENC0yM3Hx4ZFJ5cgC52Qp7FY9I0gz9Zm1cS4bI7P6LLxP+OxA8OflWZNhWoJbCvRmUL0qqxFly1o1OXNOMfXEVxkRFYfkjPIYZWqhzGcTsgcmcV2TKcBH+oOREo2hgEf6jSIH0072CNpwVc+DTMOhApWvyrOOu7H83rv4AhX6UExCgmg1O2XNCICon9gfil4ae5p9ZoyojIwfcdzf4QT/FqYVjQz7PtkC1m9p2NBLzRpKlOOE1uYh9xW9Uvi78TDHBKEMjmcZdeY1byyTCsBUSE3B4m1u9+Gs8foeWsY+oxuhYCcsbTvjpEHFvcA1qdAzM1yPAdJmatkel2y5HHExSyKczbcXQ2ZsqnWvh9bwc2AT5mBAHERJlB6tQvWBeYEvn6fXH5yU0b8eJ30mJCtxEEaA6aIs2lMLGc1JPiO1EJMWoaOx/pyMVqikFfDAYtQUV2dsvaElwys5CFhe2ZFIVscl5K5MmuV6Sogicm7xAloEnbx8gX/TLbHyBgu8aO9L540wJqvRuT2ZEbnpVz4Ph/K34ZFSTAQ0GwhDvpgFrlTJU9DmRNpgcfMVFtplqzDRsvYxfiyqKxN5CI8vz9fU0ADbozq5cdCP2xW/JUNly8UN8sLnfR1CF1UaIkjBchZUh8ZyQgFvg4Ktpv7Wkmt6MyIkZWsCUJI9WrUWAirgurn9RHgHqvnY/dQQh9Vi+B8npgPknviUQdbaLB7FUiod1ecNK5GxP/gWiDXFhSKP4PLXEP20asSQYzCAHQ8j7WXAbYwmdrj6GXrY7f3K/ekVDD9sumb6aIwun8bIwDWVR2pSFt+kQYBi/p1HCzOSYynQOPBIU37qgDXPVruFoP4NOGQcFmGSl2k0QE9zKc5MtIkVhs+S56SxqIuo/JlwHn6WDxJAXqETzu6YP2LaUBjbsu7zTNMWeKFQ0NBd6HUguP2KAOsV+wy3EYBhun4hXO2ihXy81pf2djErTxvCiBahp6AnN2Xe/tSWinyl/B5isqJaNYzRFQxjDxDmzU1TpBz+hW6KI6bZy6qRY6a056hR7YwUzE/06sjtMfMfcXUvgF+lu0ZSVJ7jBvHrWfwybKJnqvJUX5qwy02G0FY+7gwc8QO8+7eJoJj49ncUWVJk9+PyYwH/EYOzceL4pI25Tk+usN/F0j9VU8OhMdNngmQw7tGqBWKNglKtUM9DPu09CcZVah5UQWqshw5AMxIrglvXXVfkBXaCJDhfABSBh4Bf0OmR2NDjFZ+oO5nfelq81YUhjHvF82Y7yrwE8J6EPa5xmR/L61XqKnNtHaC1m/OPLwP5xQ0iIG095xrbG70j+CV8KPB+LaGIIwzLAao13k+Db1Mu0vqhdDxi0X4TRVtgm7xMgZ8GJWBiqcPavUTiytUVaVSqJZTUjUhoRUNK6B1zguhUHH3ih+EQMSpEk3b8kWMPwlqiCxU4k7x1kyGzOR2ChPWyv4zOD6g/+8uAOX8NvNK5qgG0NT6F8WBg3K0zW6oeSz3JFEgLcPR9MznKGaHBD1NCTR7u54C27yM5O8A6LbXD/T1wviQ5lni9WInAuDFregx7SMI7e1x21Q1MHW8+9t/70zBM1l18rLEmNRFhqbmW211lp2yyq5RaGz7vCDux7AKM3lL5F3AkcML09Cvr2mva1PnQROUi2+Yvv8dDcu9lNb4F3v/ocoi59gOfL3yDafkyNNwWUzqRl+19hhxfxjYJnue17Gea03rFCh61wAZAycNdUk/lEL3Y+x6HFEXbIxBsUv0BKLBd7/0aj9vyUNjci4kmvCRRxON8HjiCqmJAshneVA5J1iZlxGmc5fTzaAXlXJ4uFGfQFlJphTQ73fXtn3EOu5MfT0etD22Z3xitYdsCZ05xFzJWjxabhlVlIbHONnFKUDWqOAGm3vmf3sm8K1vdMEQySfofp6crqFiOd2BNOKA20JGwiOB+sdyT68CMBs5W8Hva3W5nQO3nMibDMxgSxRlt0MXbIu87qFIYNQBN76/O/Vm2w0zBLu10FtwEosW/AGUUUS/7wOcdWQasiBKKudjoP82OKS8jZPuyz8jXIE3j17vGwmM8PkzZuz2I44U/YwgB7T8tQ+VeY/MZrPKcFn1iX8OPLzYeKserV8go4Y77459WxHsVmSzB6N+f6q9nSB076ABg+gbPafqNX2qUsUR1PfIpKdpheCClktrMQxnnzvMgWnO6ycTHCGjWkcx9NoRMOg9Gxm4SmQXqO+XVu9BfBhKIdDad+bADZWICeZpPoMWdzEGcsMCnY6ppV+J5wf8uQ07zhQX2vznT87fu2JVuR5yF+0WtQg12uuKizc49XfqtHIcGn8T9/orpmlyiq9srhu/DD+ltW9KQN82BMs0nH97z2i7H7dE7DVTi8ViHQMczcvg+BIfbiFzdcTQqQQ52Mb/djOhAsAmxN3CrPsAqdlGR86KesKiVhd4h2M7KxFpE9Nh2wjGSt0ZU7TZ9K4tv67VC3brxyTkEYWqCNgYU3FcnSVNSr194ebpUB8EWIWZGbxO8F57kpvUMz1cELmsH/r4gHcTifc4iFekibk3rxwsOKetKFYd5G1m/lWAhaUKvxqm6tIA8T1TZe71/NeMMIdwZTpwxkJ1bwFut0QWR1tcRj+aG+2w+QLW28xQsGJTZfmfyID+WDI5Au/60paUe5L+aBX1ul/BT2XmRmqyyGeMTOmFdMWy2/C7WZJm7Ql8PWcRrrfdlPdLfAAJE+lWYzLgBSqzf+I5Cqe5HLrEkD2u5umNQ5VDOuWnF6nb98y5qs3MYweDXh7r7bftGQrJSca+fZmro9u5wjHU1dDZnCIDVlBtWTT0zvqTZsDX6SqwckH5qAfq6oVUgIAxZ627Xf6bliSsdOTyRLG4dffpGwAsunqjyp6yCdDzsvHlP/2T8jUnL6CKYFn2pvBbrgoi2SBYqkiA6qWRl5uT9230XG3Y0J8QQlr+DXuXy0qd0Ls3+0t0/HcmfCnZprp7iJNI8aCIZGI7bAlUgr+cvtkO3qJbMWOjJocW0lGzf8KUqXv9s2D6XYHrThSi8iAk9fU4CGZ2PhU/PMuLkOgBWed0Edi1cS5g65sU/2nDixmwEbecKeZyiaJ+1lTFNgXsIJLR3Uoyts0sGP+2GdKJ5FGtA9iHxLuCU1thZrhlo6qcdG0Jxx+8+CMIPvkPMApy45MF1pJlg2ddnCUgsmT//HGkziFCCK/OF3d43BX//AIG6e/fAM4JLRoP29DKZxPQ+ixRiiTPwejXiDcoUsXtoDOk+Z2OHoviyqb4aYn58N9eXKRJWuCE9Zf39fDYHtpw7TyFdnmoYYa6z7XftgmRyUvSIq4k1wbuNI/yhS+yA4D5uD4nWYIi+igFRzSyFAynDTaMxL362AAfaAq/Ps/N6sL3+Y+gWT859mvNfkhHcHGNXD5ew7/Hyb3tELQqB7oq5iVVSHwQ9lIWXHVYiJBiy7JXXTIwDYlD4iiVqTIdWaDulyfUSXDC/tAgFIbfGWPbGF5fAZbOj7OSucUNgNO8jiXprPhz3Fj+yhwKaSofT3HGKJHjDqqEJ87x/7ZHe7XiGM5aFKzaToQn18Ond4rTIZ7HEsuQRd+SIuYoI5WZTEU54xfeVyY294McaJoE6pYfSvDwQkMb5gCf4XnqnaZoZ4bOUHw/JumbfgSakNSfsddg2IyLPPkf8HO14XGuBEK8VV3kxp8CMArGTSzmaMG7WydQQIJ7cfwDsVBlAGhVGEQWTYL7cN2RnnGoMA0v9nwD9WlPSMWeGAK3A7MjSJ36CGL/jnAmzvPRaGCImAU9utRNCkORe/OsyVe5iSdN6urIpQIB+h15m00rtU3har1FYBdb+QIf6GKS3yY4O652WDGOeq6pqiEkBwIVRlCire7swR6W+Y2dbzwzJP2aucaloItc4kACRh9nVc2tvq04IN5J+U3vBnAFiVVDks8rZowTof4/E5yXA63a64hyCSmWOJQh/cmq4dBTzlKk4yqNrzXBMLEkMvc0Q9Y0ke2m63n8QyXGawIAmkBTpWRVtr0qIas3vygQ61hIT757ltvmqkcMomJm+4fyvTmifhNc5T0YEgXpncM7eZlyWh/ouNelDbE2VuN06BdUzHvKnzmmGj1qE+70pA2kXZ/H4h3czOPWPfKEL/28DbMPB82s94hXuPJ7a2Xo89nT+/O2TjzPzg2xkFZKq/OqLsT4dgn+d155Xo1HYbCNlo6S3ReAuexPjafBhF54iAkE01JeeUV/fRDer+9kpB4vRpP5A1/9CfhJZA9PULaLG4efPAwBJ8cff6tHOm1206pSSosMJGuVO9U0gnByXHyFiZCwl3EzXYa14teNxFO4PyCWjU31KJpPFz0sWrGRM42LLVDNnd/g6jAGDU8wcUBra5XPttp8rhb9oZnWUPrbnpkV8W2tGsANAdAsRVg674wqR3ChiMI88HMpP77hOZMb/xFO7oJXGxwWm4vrtILyQS813DDRefVnWX1KeEsZIFS2Sqpt5szWvXb9dyU7xiBng5eHogC+Gf5m0J42Sim0yJg4AQWPyEP+BpiFVboLi+As3Htlq8Jia46XymqdkdQ3lnXEBtzWLHGIPOC1Yupw0OOE0TscDX5dw8VeLqL6gQ6dGDBXynNk8M+v1BgHp09POn6K2RN9rZnVx3gG61I5pC8smKKSeYeEXx16xfctk2yhTMNLPtMqUdR6xXjhq+x4fE0MjfsKG2TlM3zzxQ4/XWQu2A4QWGNKCf4kUHnuW8Sv3aW4VJh51tET4sE7dHi7UMC7HLo+537/3qzzEQtOrFfNASC8HksTCS5s2jp1a33B3ycySjQOmNrx/WDveLYEB2H+Jct1zlY4iDKQ94qI7QlMloh8S6eMndA45AVRStUeL7JPzBe2Oy3Rmsw7Y2mojiR9HT/4PbXfnRmPui2XW9UpWF7fXLQrCtU/XsshKR7GF9VsjKze90NmwnnU9Qsv1lt8lOCHUkosNqprHaM00iI0bLiRvkm7ZXrBRnu8ncWxDO8LXiU2dJQhUF2APrRXa71/4IQgxfwN0bnVks93okdZDXG/KLzdHiNp5SVJyLvz57FBC/wFfItdPoO4uEzFjVKU/htOrZ2U992iQc0zGisorL6ZChboiVwD4prsvVjCWkFIpMz5RWk1WTh+CYqlxtHb20TPQo2wROXNCFIHTZ9Z1uXlPxhi2PajfBwu5SQh2h3TCU7Hmno/MLVygudcYzQm9O+7rbLN/lstTXA6woaFsOd9p+Odxk2282q71nMOUi97dquukLNNcVlHvdsNz2qrul1KP8/20NKxkmukvSk+7eHC/wJt2O2OIZVuv+IAsSvi1qMhPmOlM+0II8QSj3RguJhNfVKwYNKX2lloDEEstdQTSn96J9obODtEwobUllQFtw/TTv8M0YwAUIv2HtJj0hMU5tpVr1pOKzSXirl/5/910UTU7ROHhTU4LKIw/ysZyMld2qjGlMiJqrtl7GwgJ29LQaNbWiCM/dKjZNBkZb46IIrZUEvv1X6f+IpTCn5/pt7+QUIb3YzQEEWTk/88lv/QnQNe5a7xZbKNwTEHiTVfTI3ROOPUcENH8i775O9454rb5JwLxzV3+LOLH34c++IwbnrjEDQZqP9gZkMF6U3rKctXDvlVix9n2ZSgq9S3EWI26C4eVB+0aWaT/exXnq9zLmObe5fHVVziALSI03uMsRHhEtjMdUNtbNcNuKao3Xlt4RkGh44T9cbINbAgtrutIF2zP+YA7S0trLcwAALERKqcGxuvooLhph6lKQBbBVIUam67yFcdqSAN9u+TtnTSvPqY3khxKkp8potK9QOHi0Kn/jqGzusMjE+rcsCUl4wWWwNwuuGFZq8qXW7D+LqeafAIUieti6NnnDNDsTAqiuVOodjdgv3ZVQJwwVeSWILxmm9fh0wdiFUmhTOuz2wvvKx3K1KW3G8WBNCcLjytQZl/kbqhZM0ztbQod8+RZMaOrqaiDPR27+megUoXNjTPRhUoEhvIJgqIE7acj7aIYF7KDgFDdkLNgH3Jx/gpdO45+XQIpGjHXTtW6HMSAZR3Jaq05bWq2DCEF/ZU8ZJ0iUBDTybKwi/2No8SI72Nm5aeGQi+7tzoRK/6yrxjgdf0YI0IRB5VUABh53Bsl8a34w6TsFstKGxy1E6XN0W0bhoWgWYAlPgkbJiSv06nLH/1pk9bL7aV6jFgmF9fDLJbUI2S6jgf3okiW/aKakls6U7YvjfsI061AWf0n9lyAzUbKkRjunbmHY+xVB9QeBd8p3rlYztavCGuNR1qAXG/Bw6EVHV4aHuDu1EWSMuwS1HmIDA9J14qWqzeN8pimxntSDpQwPAS/8lnzAcwngYD5QKVyuvf2nXfNzomAw77y4+MUUolS0cuxvXvBP0smlkI8vGXYybUUg6VSnR9eI6CEWokyFxinQcZ29UH2n2ksSq5eCGwO/jaovUWCgbUCqfu0jRSa7jAaWFpSF8z9/C/BaNVeHGI/U4JRL62flmeGLdaVLkK/kf5kJ+/qKVG1UdYVG4tmHHLlAOpvj8vI+ta6Ab5OYY3W+dTeldMUNbqa3gE+OTm6rpKMtL/vSK6WK9a6ZddxIit+GV+GmOPz8tKHDK+dy4fBOKhP6g3BDZmvSY+nRoMu8tZqdHsklLiu61ZCe9sDratdvyNXgSACCi8kXxtN+DQ7nlfA0BqKcid/fVDkSHCTGBur/c+8V/XquVaTBH9FVueiYLKLXAMuaxydsbuvMyWx2lDvL9viC51hYlAdGbjlyes181230rf/7ssMuueHlADHc+vHS0DZh8xHVz0oIOsMfLM+Bq6SreuqQYi/dStMhcZnI3ZB8dyOgB7GiaFqI+P/b3WfFkeF/8RdmQZxkWmlzSH3ffoPpXtFI5V3ZJllFD8dZjF7UgVvnazEyFXRD4CADS3yhcNBc+gavE499kuI6NnsY4XUCLsp8mCfKK1AoqNKyS2un8CfOsJZOFKPJ4fNon3F/bWha4NsIKidwHaOpj1vjQqieyJxRaEcc5ihj3zlrZkVeZ053q03Atvexo2Tm2CWOlMCwLX2YPnwcAhbfkOcs0jtBZ+FRnpL3FX89+J198QLZpPnU+X4Ex3d3JqB2AO8B3DBUJ1MQoHBihcLtk1lrHxWYVguqV3bYPCTSJdyjmN3+1FPOAp/MnMImkw4TP64m4mjn5iya1f5IDIxOA95eG1OSdlXITlAvjIm73Cn1sMEhuFChK/7KltG19yweD2NcM7cEX8oDodK8dA14INDedm2kPmNebSePgtdIjAW4ayL3vPF1V22csiyhbxHykoe/3Fli8lm2O8TBQ1pam2SdlbweTqcEJ28ZbPHdUEPKJZu0woLgIgURmv66ySCkUh99uvfBomvIgyESao9KQllIARLzf7IFoCnh6m8jHF+8DFN9TY2rsNAYSOzYLyHyIyEH0nNsEulL7KwQvZ/GklQSd2UfbG3VBLDNVTZD/RmQhoCvt8QRsZ0v28hsmHdFLtKaBwkEXu89KEq+rEbLdNdJSmz/jqO8nx3y5LpMrxxSTJtjBJn+Z5cUA0kH+7tI9D8xyrBA/AN62bm6Mq/9XcY+eI2Xi5pPCDyVd3NvuGnTBFPbOsWUvs2usOGrlroIP4tq9LEEHVnl9v+qwR1OOTKRiTDSwiZXGbx+U2xpFMEvtp5Vg5x/uvCMv3QGG1d7BzdmvAWJ5T3XmAop7KMj0KANRUArxUajOF5XbGWUJGbq/O0YbktQnyHWxlE+rOZmoDc6z3+HkjETD64It6FEAy4phqiNz7VraS1Rk7MvUrOWmEsxGr5T5Fd94JNumv+KqGr7uvbsSiPg+IRlwIyPLzCva/dZgKF/1ngU/kTqh7aih3z7UGvC9M6xEzQs2CDqi6oIHtYOOn5Z+hZJvUABa12pKxiUUBnp20Ep7b8N/Acrsbvfz31g+YTFqWfqh3qT/SNYucHyfQCNMXTQ3/cZ5CpHtTAirl3f/GKKyHP7KqPjZShSssy5rhgDLIcUe1gQplkjOkcfPhfwl837zXatncM2oU+ryTVpZBMpuILzdABDt00tBsgMVx55txj99fGscbVI0pVR6ZVXmjay2YmuFLPyzTisfonvnyDFbO8rlKi3CSzKR/8YZI3kDUixdNk9XBlyuK/g0ZT6OweKVuU0nZBBTWxjr26FmBsbEe8xxO7/pxh0+C2Qv7xuiHjUlxtBGu3i8osItZz6TqIpT3QfzbJxaig+FdurFhtUBnhYjNkYIjPdI+EfSCTQraZEm03eLVK1c3a9L7kcvYgeTb8B2oBWpTDhc0XEHVi/hI2ZeJoWzJUrHc9EB64AniN/CtJdOEYXM/yzGKnfWfFmy9aHllDDDAu8cV8RvwWRGzwVcHP7XbJw+XPZvr9BKGeRiDNErUcQw0TspUXjUboaueHrtosTDRJCmZRrn5+l6e5227YyMPc7Mew+ja5TLGYu8Q1MWtyor/6IfGCB4fs4xB0jccv5fy808BZEPimwyW3QuSmqQV+2ioWa8xtPPOoSHuSMLaAIMNEcDneHjavuG8rmjfW580py22G0i5hbVjN6nqpxl2onVLnsB/LrWXmX/4bqvfV7qHCkhQjfsGEB6AMc4YNTo5c3ashC7GjOzqV2Y4ksIMjTyZcElMY9KGVbRopa430HASESEucvb05z63YUqC9YIY1vhk6WO3CM3Tfggz9vUhhB4IBNrfkgSat82cWZvXxLzHnu4cvffQQU01xfQL3Mk2MizSMM2z8qVJxgBZ3o8MPVaFy2dUfM+E3PTx0+Y/wvJYfroPNxDg0RQ5LrUCr6e1sj+seQzbsQawXWyICYevNpBUQXpF8CtbkcEXCWZrp2Tpa9yil9TytUB3SBNwTxZr13UXuAZ4cjh5VZNMBDz09UaNWN19wbkPreGxtWTXa+GIHs7l+QPOMsn13DJJhVwvnIcDNrwoTLurdXsKtFuV+Uvx07n/euvfiqGDl2wT3R3xA4cuc+bZKfsoMbwr7yCirj4n/CECeowND+B3M9sW27Hz9FJszh0S4qpsqZDz8q/L6/UEgkIqkmn5K0eZEkglkxXEW3gU6nLA9ku/wPSBuXiERNQqpFxR6qp3DLi7JoAEtSP8qENEXwqecu7/ijS+Bq6KQQV2KIf1BWYkOt6GUi0L9BYMqD70iZF1s903Ubj/qdMbMeL5iR5yy3EYPrpXrQdrrhL3gip1EBuDK5FnmU9RN707Z5SKVuFVVvj7kJ6988ICWW3ySV7Zr82MeUla00mq1an+9+hnI6efTtnTYgu9VYBHgZEuNd7M9LT7Sf9gf5qe1NqRiNvQSzQ5n02RH3W73F043Ra6MmC6wD48mVReI9aV+K5Xg5kWCGnMdrrNahg0d/RDmN/K377VtPHNkZhkgFtX8rqdFIFPtQnPFDo9QN8I5dofGpExpeZyy1iHfTUMVkuDj0UamHSnix6sd6FGE2rpNOT9YKWrZ8K6zaOia2Hj/5iiM3M8Hb6r/L/lHalxh2QL4wMVUbSU5gy5ILnmrLD37CAMlRTgkabBlRwubSBywGdV0MH3nUeg3UG0DWyizVPuy5/ISTSlUeTBxdPweGNov0d/hudlDsFkQkZKwwcpFur6hpNc0Cbj8W2jD0gqgqmBFZHZWMml2FnA8Vl2TOHg3kXg7q2u8ZX7FZZKFVFpikbx9zra7pG1FI70upVDlLPJZuMvtfOrZsEGiWrigfwQ1N33cGTqIrwEoMPKA+yWA2JGHZnzRKcQIWP2/PyX2fZO2YwjLJtXT7XtWBYsxN169f3hts4CJ1iR6cg9n36cNP6YI3926m2A3/TwmjVhwSl4NWv3gDU4mWam+KH8Lrc9OVC+BzqjLbSD8TfQnyt4WzJapa8E1pzcSC5zWKOdJdRQUZsIDPfsR6bcI29DiqnSmOezKzUFJ5Y2tsHfnuYRRyurr+E7BWtKLDL1bc9QqK5gmIaBD411lMJycSf/GsDHA9XpfeA6EBO57YT2UiW6c2GbPw1XPvhKo2GrcbQNXtplHbOzwidBIy7q30J44iL43m+RLkpM5aHTJemiLmCZOZAjyNKVLGQo2JzSGoweVzyhVD6TEDBS2lihTscaZoKzYOmIp/tJqiLcINKVH+pyfI4gx8sUWQrrX8yQmuoffReUu4Q5hJWR0w+fT6nOxQDq6FDSrkGuN9ax3AaaltnmvQZsr9Abj9hG08OX7DZh/jo2W4AN1ZeExGNWdDOAbGt6AadRfSw7dtCeA9xwPcOgWxtoihI6njGkdO9m5CPeasyMneKdWrrwuc0Z/thqA8tXDbsEGhqhyysWlgjVmJl+CcuSISRqDu1LAASZVNjw4mwfuf9Y8zERAkV5WG82Cbx74MwFS67ZkhZ4/03HVYzAGFsR1H6hJHxCKKUXaTceVhUhfwbaTs/ID9TVS93vWRcuZMVCqGyrH6c7mpRUkqjIg91Vnrjff61d/Kxz1EIrFGmr9GPkSGTXn6ZpeCPyyL4EeGI5t4pQDak6lHISJNWzS5NBDmf2P9Bkojqiw5g+AQcGN0GEyezQBiG5cEcqVSw53qYunqgPQSuCN0URgHw4+uZMF/9Cxq06mleI4ISJDpoF0t3lGRW08lTsbcc5nNp2US6v1VFrNawGVY5ylNKBT9VQ15aftYcfNIl9B3TOqxjCmNaP2LZhEY2QWQxUF5edrf6jZ8EpY+6OQzi+DeCr35H8tuKdPeZCpwiUheGdeTA7imGnjTC43MvjJgGCk/VBW6b946XGJFdecOEX0Uy/AVuxBZmuhdJcd/33GSOw5ClrFb/nObLeCOlNicQNEbdMpihoG2Ip8JqzA/3Kt2XX/C2rSkVNM9WmfNx/YkBpwAxxwG78ti9QoMTDVipdw2KmE7Jys8IDoghK2qDgK3AZn5qYM54vCXzwBurWO3oTW/WIZd7ymJdnbu+nAQ+51g6SFBUEvyA+C0GKXaOpLMdIARKeW500aEyeouj84MUjNbSiBa518RlbbLKDNZB5Nqloe7BwzImjUTxo+wnaAFD736CZVm/57u2Lb6lKvJA+GUsnVQjW2ZaQFns+O2izSlakXBeZMfwnAfKXSogRJHQ1F2OLcKuK1mKzziAjcl07C+qkYhRtC9nh+yk1Ffe4jMv6fuhybjd3ssc4TjY9azLd7ciZBfthB32ijBS51AOV1o6IYGN4FhVGi/K9N9elQuMlsuXABsvmyqs/BUa3lB3hK1PInU6AozorJ0Uz9MUUgDUJZmes7j5+ivT/umbJETVFgGugvj8XRQOnG1ItNELGIgBHDtVMixYfecq28NRV35trSVqvRzwyZsPFENVpKooitIc32qIS4dV4cCsGKsRyW1mGojv6QXVngvDoPcBkccpheCySqnzanOE2QwTE3AhaddcQB3kCGMviI6qEIlqemZ6t6ZcJsPW+tgdih6o99Z1bhYtav/IuBMk+uIXNGy0PEoUqfnQxG6hWwqvFzFEwOy94DP6k2ZHyd8cMmMNgvkY2ZVT9QoIGtPsks6vRKAMeyDydSZOAHzz3fPe3j+gK4+hpEQAxIPwehmPGARMBFM2u0h6c1cB3I7pexYiNp5vgKJvxKvugmSfWSPCbinjXWKfn41d+dtVo2iKE6nI5bBEWVdlIPKbY0vK1bfDC+D+LMtuouh6CakVNNfU9FOneZofBGMpj+10NZ8UD1Ew7l9SB0MLNVL9FvuZEHKdpP8OxbU4uXUwgVj9b+NluhnwvFXbfCXXzSWObsccoLSzqktXkifLO3sONGJmgSTnBElJK9In8fvTCiVH6/1iECed1Ff0AVGtxPuF+z8NxjlvYGxB1lfkznlYuhg5Y/YTX2r+ZmH194+Q3axkNbX3a046H/qRQGYNz8mcQe/RIMbUd7L8rKKF02F5XR27waZuEs5xWR24ohGBr5PPUeIQKrqOzhiG6rjxxmfn8czgQ+pm3Y8LRA/1w0ydwfi17KSz1tUxTfPUgHz7e5UebRlwCUtILqUvDKPdy2meXGuFKT+ZDsMtMZsd577p7R5u/uphCRLY1pShW32+TTAxAI6eLgd9yRxiSZZ//htCknyyF3qFwqoV+OWvmsjI7hLXF6IUxfpVsvWwqqWNaBYNpB2sl8D0DkFjGdghVos8K4mJw+c0cwsdMwbmUt8cNDenYI3YD9XFAFbRGAZwKXgfF1DkcIHL+GB9BzZKaJB2m/Gsa9j7g5x+HDG79GeuKTJab9a2RiqKwL3dFAe1iFvGkYDkUnYtN3w7T/ysqO8cLhYswGuRtVZGdCKjSI6ESX/ce19Pqq+W3SDp9F1ybk/CP6FAF/ol06goU6KeNd3SvsjLC2GnwS6Z903Yqp7lw8sKj2aboMt6Xs7ViFWeur73VzjQugoOhW+Db4FMN0LC+CUiiDlDSG/AuuX2g5pY2OvJCQW4CCK74P7H9U0G352KGXR9i19uIz5vuCyBrDx90GdxYTu0LdWGx1siP+YB53POjNRWa+lbRbD0BBNTifY3mv1htfkn8XM1IkkzUuI6LUvPl4bBbRPEW7S7Ayu0tDhLbdD7D9ruZnuOnOc8xretYW3IiUAsyUYyFVyq3h1N94349p/3QM5CkarOiAZV/nznEEWbsQpaVAXXYsQdDNywKsKO5HVfNM6P8w/sL/NrRnF9m35L90JcsTYr5vpCNd2EH5VEBi7tcJr4MJkdnqxsXtek4OYEidzi3qCH3wt5hSCOG7NLCCltu+NHRkuOt8tfdus+OuCa1rkHQDTqXFKt27x1of35ZeDw5UbCdoZK7hcTFi58nIVzPvnpGlMI/kugKrv1/5xn/lsbL/Xh/RD315qc+ixj6DuISaszd3qPP8g9fGwDdVYgNtu9jM9HYejhTe4HeRMUlcrcE0ZhaVSbeiy1NZLX7DhZQ8ZmUXIet4LtN8Cd52KkEuzrsrvLULuAIJ5YV2iG75HxsjPWT+si4uiXUaBcNyXh9ASRHF6zcH5KjGifm1g/OBLN4YPgBkGOyf9mza8ADnNP98fFFeqmDi9fpZvXoy80b9O5NP7mKEdWB5AHq/xUXbrHGYgiCNljsMPdgCEVYRh3fxXoidoU4F5KKl72+wq4WdkGif1kJDmsaiZIttIQQhMIozLJwHxbnrtRinYjL+05SR6sKyfc+NULTUjqzFr3fHHCiYgLPYO984AxluuThIOPRILzDoyaB12m01HsjiEKUGypD40rDwaqLE1g7YGucA1uhtfun6aMq8xm5fXc586wIiTIhWGyrBfXxjv2gBihx9GP/Ph7+/AcAGh3yWmPjNaMEDnhSvxhvALsXso8O4NwafvtxmbwA9qUzWs0l2sGUHXTxQavZLdp3S+I4XhLMAEUJT8NMTLPtADAjxdYZFW2nfLYoWBzTcQ7vReMg12KJKWFfAGItyaq9Tv+ge8uAla/4VUHnDo5LhCLmzd0vJhixKVqFnwMqP26qPBOFZkWglWChwQd9CpLfCpBTmNCr/AgrUxCiiS6ycpvGSj9hkFeqEdEXuP2t/8aQ14+nuxNZxAylgmiMhE24nuke4zff6rZvIerwq2C/pvaTEOv6cqVWkwVM9Vfr0APdeHQPFjqjFa6Us4noTHh3kwoNPLKH6LF8YarZjXAC6SsKDeXJm5P1AW63VHhQTilaCS7ixXCFJzLo1cvuDgHyFaMrsIW5GS3PQzNttLpHblsmx1lLl/mqg7rOc6OsPfo/q+kLtSDLnWbR0FM/XGTzpHbJA2XIR7HvTBIJYiEHdTZTaQB9LjUAS4dVJLMWCP8mZK6z3aQSBORCkVRO33gC4uUYiJ5BKm6slgU6kDIsEuCaLIhSKU6Sw5Gs2aXheCHn6VjjlpMq9BvlOqWxE7V9pCFiUpaVfRfH8bAiDXTtKpssWIXPhHqnvlSzPokZEJEK+zLc67t5mCD+yY1zDLrfML40GOq9qeXgKM1I1gN9TBe69YxJEPM7BhnuEw0RYMeNK9Cn9ixjhs0ObXPwp91biThFMBgPvrlLjRD108el5qWhy5mgnotqBdm69KVQL+moiVaLyDksNWGZOWtkQTR4iojtS6f9vInoqgy0Z+fi9EmUkDE8PIXFsPoJggwHJL+6c2VFodIqpKd4zntH6ll1velo+5LgzqEh51/UOEyf5iMG24xszha8hGDc71LTTv6ku4Q+vYZrb/umGXqet/gVV5u+nKhORGo2Mfeuw4LxRkf78WdvBhq7wDRDu8OnGhvpxSTdeeN1dtxZqDby9u0WJjcTM5QjKBYRS9GZHV1NdVnR7CIXoWOaHhbzkBGz+9oocl8hhqXXOeI9QsVeHab4ToG0YY9m8Kx+ppAVQ8nTIU6cRFcUss7lgF7BeRVE4tP5r07xuGCjdRxqgOoRhdithJdx+upDVwOmaybCRHp6x/J3Zq+nTu+jqPJi5hmYzVfvmV3sR270RG2IEuZnDgrGbwu3tsUeYFwUlJuMs3xkrK1T1NwVXM+w80f1GAHSiCgdgJwxZk8m80KlAqIZ9+McemOckPsckURHPq2VLJpDK8rgakey7wgqrriGnkvzomccgA7b4BV3jMkBr65lug9btwhMrI4ws6Lf5DN0YXFu38rs4EtLRWOVuBEOELLGq3HIMzlPoUcCMDpC3od0ciVb/Zt6q8MkiIrOGgdWI0ru5bAyvMB1CRpFQM0YYeeO1waGisO0/rN2G1NoUpgKznY/fJehemkPQ6e3OajFpcRSxKKRl1JuJtrKXXCrd+Zjn9fuR0rQJD4Y2MXz4yxQX8OsO1Jj7qeyqMU5AkkgULpj6jqVgn+J3y96r1EH6lI7OVeZz4Bga5ic0WBONXWgsct9SE8JJUU58IeBQL3Vji0SqG4qMqGN9sXf9AZeh2w0q7zIHqGJoQcjqNFK7sWoMOHDT2gXKZv5fykGaqanjoC5CKypsoHb+zmwTDrb3oukbvxWDBghvsjdawLB0AstB1dfwdq4JA2K3Z2RM4oU47tC4wVlSldHBmkrCkAP3mwIuQYlvlRI7v5TBPNz2C9dtYCpWfwrBwRCFKW5kvcOmfVlSs80WRugQy6zfQKE0PX+5mjim8pDhkPMLWR4ogWtpP4JrYe1+VoVKXth/wz7WmYti+kQ',
    cupboard: 'data:image/avif;base64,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',
    fly: 'data:image/avif;base64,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',
    jet: 'data:image/avif;base64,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',
    mushroom: 'data:image/avif;base64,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',
    plain: 'data:image/avif;base64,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',
    ring: 'data:image/avif;base64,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',
    ship: 'data:image/avif;base64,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',
    suitcase: 'data:image/avif;base64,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',
    tank: 'data:image/avif;base64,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',
    tankSpin: 'data:image/avif;base64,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'
  });
  // AWARD_ART end

  function pileTrophy(host, incidents, nodeId) {
    const [kind, thing] = AWARD_PROPS[nodeId] || ['plain', '']; const stage = append(host, 'div', 'trophy');
    const image = append(stage, 'img', 'trophy-art'); image.src = AWARD_ART[kind]; image.width = 440; image.height = 705; image.decoding = 'sync'; image.alt = `Statuette: a pile of bull droppings on a marble plinth${thing ? `, with ${thing} stuck in the top` : ''}.`;
    append(stage, 'span', 'trophy-plate', String(incidents)).setAttribute('aria-hidden', 'true');
    const flies = svgPart(stage, 'svg', { viewBox: '0 0 440 705', class: 'trophy-flies', 'aria-hidden': 'true' });
    for (let index = 0; index < Math.round(incidents / 2); index += 1) { const turn = index * 2.39996; const side = index % 2 ? 1 : -1; const x = 220 + side * (110 + (index * 53) % 100); const y = 50 + (index * 139) % 380; const size = 30 + (index % 3) * 9; const place = svgPart(flies, 'g', { transform: `translate(${x.toFixed(0)} ${y}) rotate(${(Math.sin(turn) * 40).toFixed(0)}) scale(${side} 1)` }); svgPart(place, 'image', { href: AWARD_ART.fly, x: -size / 2, y: -size / 2, width: size, height: size, class: `trophy-fly is-${index % 5}` }); }
    return { stage, image, spin: AWARD_ART[`${kind}Spin`] || '' };
  }

  function awardCeremony(host, nodes, incidents, openEvidence) {
    const winners = nodes.filter(node => node.node_type === 'BULLSHITTER').sort((a, b) => Number(b.award_incident_count || 0) - Number(a.award_incident_count || 0) || String(a.display_name).localeCompare(String(b.display_name))); if (!winners.length) return null;
    const incidentById = new Map(incidents.map(row => [row.event_id || row.incident_id, row])); const section = append(host, 'section', 'award-night');
    const opening = append(section, 'header', 'award-opening'); const words = append(opening, 'div'); append(words, 'h3', '', 'The Bullshitter Awards'); append(words, 'p', '', 'Nobody applied. Nobody was nominated. Every winner did the work alone, in public, at least six times. The bull is gold. The award is what the bull left behind.');
    const bull = append(opening, 'img', 'award-bull'); bull.src = AWARD_ART.bull; bull.width = 440; bull.height = 705; bull.decoding = 'sync'; bull.alt = 'A golden bull on a plinth, seen from behind, tail up, with a small fresh pile under it.';
    const list = append(section, 'ol', 'award-list');
    winners.forEach((node, index) => {
      const count = Number(node.award_incident_count || 0); const jab = AWARD_JABS[node.node_id]; const incident = jab && incidentById.get(jab[1]); const title = publicNarrative(node.display_name, 'Unknown source');
      const card = append(list, 'li', `award${index < 3 ? ' is-podium' : ''}`); card.dataset.awardSource = node.node_id; const trophy = pileTrophy(append(card, 'div', 'award-trophy'), count, node.node_id);
      const body = append(card, 'div', 'award-body'); append(body, 'p', 'award-place', index < 3 ? ['Best in show', 'Runner-up', 'Third place, by smell'][index] : 'Also stepped in'); append(body, 'h4', '', title); append(body, 'p', 'award-count', `${count} documented incidents`);
      if (incident) {
        append(body, 'p', 'award-title', jab[0]); const said = append(body, 'p', 'award-said'); append(said, 'strong', '', 'For this: '); said.append(publicNarrative(incident.statement_identity || incident.exact_statement, ''));
        append(body, 'p', 'award-jab', jab[2]);
      }
      const actions = append(body, 'div', 'award-actions'); const open = append(actions, 'button', 'action', `Smell all ${count}`); open.type = 'button'; open.dataset.awardOpen = node.node_id; open.setAttribute('aria-label', `Read the evidence for all ${count} incidents by ${title}`); open.addEventListener('click', () => openEvidence(node.node_id));
      if (index === 0 && trophy.spin) { const turn = append(actions, 'button', 'action award-spin', 'See its good side'); turn.type = 'button'; turn.setAttribute('aria-label', `Turn the statuette of ${title} once around`); let spin = null; turn.addEventListener('click', () => { const still = AWARD_ART[AWARD_PROPS[node.node_id][0]]; if (spin) { spin.onfinish = null; spin.cancel(); } trophy.image.src = trophy.spin; spin = trophy.image.animate([{ opacity: 1 }, { opacity: 1 }], 2160); spin.onfinish = () => { trophy.image.src = still; spin = null; }; }); }
    });
    append(section, 'p', 'chart-hint', 'The jokes are the Guide’s. The incidents are on record. One fly stands for two of them. The number on the plate is the number of incidents.');
    return section;
  }

  // Figures used in the economy pictures. Each one is tied to its record and is left out if the record no longer says it.
  const PRESSURE_FACTS = {
    china2025: ['ECO-UPD-20260821-CHINA-OIL', /1\.4m bpd/], chinaAug: ['ECO-UPD-20260821-CHINA-OIL', /534,000/], chinaSep: ['ECON-IRAN-OIL-EXPORT-ISOLATION-20261006', /590,000/], noCrude: ['ECON-IRAN-OIL-EXPORT-ISOLATION-20261006', /exported no crude in September/],
    noBreakout: ['ECON-20261128-IRAN-RIAL-BLOCKADE-PRESSURE', /no verified crude breakout/], marchRecord: ['ECO-PKG-002', /record levels/], aprilOpen: ['ECO-PKG-003', /still functioning/], bankChief: ['ECO-PKG-006', /currently zero/],
    pricesJul: ['ECO-PKG-004', /66%/], foodJul: ['ECO-PKG-004', /128%/], rialNov: ['ECON-20261130-IRAN-RIAL-THREE-MILLION', /three million/], pricesNov: ['ECON-20261130-IRAN-RIAL-THREE-MILLION', /86%/],
    gulfOil: ['ECON-20261113-IEA-OIL-MARKET-RECOVERY', /26% below prewar/], iraqOil: ['ECON-20261130-IRAQ-BASRA-EXPORT-RECOVERY', /3\.292 million/], iraqPrewar: ['ECON-IRAQ-DINAR-DEVALUATION-20261007', /3\.6 million/], dinar: ['ECON-IRAQ-DINAR-DEVALUATION-20261007', /14\.5%/],
    lebanon: ['ECO-UPD-20260821-LEBANON', /17\.5%/], flights: ['ECON-IRAN-AVIATION-SECONDARY-SANCTIONS-20260923', /suspension of Iranian flights/]
  };

  function pressureFacts(context) {
    const rows = new Map(['ledger.economics', 'gate3.economics'].flatMap(key => recordArray(modelData(context.model, key))).map(row => [row.economic_id || row.id, row])); const ids = new Set();
    const holds = key => { const [id, words] = PRESSURE_FACTS[key]; const row = rows.get(id); const ok = Boolean(row && words.test(JSON.stringify(row))); if (ok) sourceIdsFrom(row).forEach(source => ids.add(source)); return ok; };
    const lastDay = from => [...rows.values()].map(row => String(row.date || row.event_date || '').slice(0, 10)).filter(day => /^2026-\d\d-\d\d$/.test(day)).concat(from).sort().pop();
    return { holds, lastDay, sources: () => [...ids] };
  }

  const pointsWord = value => `${value > 0 ? '+' : ''}${Number(value).toFixed(1)} points`;
  const pictureSources = (host, context, ids, label) => { if (ids.length) host.append(EvidenceDrawer.create(context, { source_ids: ids }, {})); return label; };

  // Iran's year on one calendar. Every row is drawn so that down means worse for Iran.
  function iranYear(chart, context, { rows, sanctions, evidenceDate, electionDate }) {
    const facts = pressureFacts(context); const svg = svgPart(chart, 'svg', { viewBox: '0 0 1200 1010', role: 'img', class: 'economic-year-svg', 'aria-label': 'Four rows on one 2026 calendar: growth forecasts for Iran and six neighbors, Iranian oil reaching China, what an unchanged Iranian wage still buys, and what one million rials buys in dollars. All four fall for Iran. The same numbers are in the table below.' });
    const left = 262; const right = 900; const first = dayNumber('2026-01-01'); const last = dayNumber('2026-12-31'); const at = day => left + (Math.min(last, Math.max(first, dayNumber(day))) - first) / (last - first) * (right - left);
    const line = (x1, y1, x2, y2, name, extra) => svgPart(svg, 'line', { x1, y1, x2, y2, class: name, ...extra }); const words = (x, y, text, name, anchor) => { const node = svgPart(svg, 'text', { x, y, class: name, 'text-anchor': anchor || 'start' }); node.textContent = text; return node; };
    const top = 62; const foot = 868; const lastDay = facts.lastDay(evidenceDate); const end = at(lastDay);
    svgPart(svg, 'rect', { x: at('2026-07-10'), y: top - 6, width: end - at('2026-07-10'), height: foot - top + 6, class: 'year-squeeze' });
    words(at('2026-07-10') + 8, top + 12, 'From July 10: go-betweens named', 'year-note');
    for (let month = 1; month <= 12; month += 1) { const day = `2026-${String(month).padStart(2, '0')}-01`; line(at(day), top - 6, at(day), foot, 'economic-grid-line'); words(at(day) + 27, 992, monthName(day).slice(0, 3), 'year-month', 'middle'); }
    const rowOf = (title, y, note) => { words(10, y, title, 'year-title'); if (note) words(10, y + 24, note, 'year-note'); };
    // Row 1. Growth forecasts, all seven economies.
    const gTop = 90; const gBottom = 352; const values = rows.flatMap(row => [Number(row.prewar), Number(row.current)]); const low = Math.floor(Math.min(...values) - 1); const high = Math.ceil(Math.max(...values) + 1); const gy = value => gBottom - (value - low) / (high - low) * (gBottom - gTop);
    rowOf('Growth', 30, 'How much each economy was expected to grow this year'); svgPart(svg, 'rect', { x: left, y: gy(0), width: right - left, height: gBottom - gy(0), class: 'year-below' }); line(left, gy(0), right, gy(0), 'economic-zero-line'); words(left + 6, gBottom - 8, 'Below the line, the economy shrinks', 'year-note');
    const sources = new Map(asArray(context.model.sources && context.model.sources.records).map(record => [record.source_id, record])); const dated = id => String((sources.get(id) || {}).publication_date || (sources.get(id) || {}).date || '').slice(0, 10);
    const series = rows.map(row => { const days = asArray(row.source_ids).map(dated).filter(day => /^2026-/.test(day)).sort(); const explicit = asArray(row.snapshots).map(point => ({ date: String(point.date || '').slice(0, 10), value: Number(point.value) })).filter(point => /^2026-/.test(point.date) && Number.isFinite(point.value)).sort((a, b) => a.date.localeCompare(b.date));
      return { row, iran: row.country === 'Iran', points: explicit.length >= 2 ? explicit : [{ date: days[0] || '2026-01-01', value: Number(row.prewar) }, { date: days[days.length - 1] || evidenceDate, value: Number(row.current) }] }; }).sort((a, b) => a.iran - b.iran);
    const spread = pick => { const sorted = series.map(item => ({ item, y: gy(pick(item)) })).sort((a, b) => a.y - b.y); sorted.forEach((entry, index) => { entry.y = Math.max(entry.y, 84 + index * 36, index ? sorted[index - 1].y + 36 : 0); }); for (let index = sorted.length - 1; index >= 0; index -= 1) sorted[index].y = Math.min(sorted[index].y, 350 - (sorted.length - 1 - index) * 36); return new Map(sorted.map(entry => [entry.item, entry.y])); };
    const starts = spread(item => item.points[0].value); const ends = spread(item => item.points[item.points.length - 1].value);
    const flagAt = (country, x, y) => { const asset = flagSource && sideCodes(country)[0] && flagSource.resolve(sideCodes(country)[0]); if (asset) svgPart(svg, 'image', { href: asset.path, x, y: y - 9, width: 24, height: 18 }); };
    series.forEach(item => {
      const { row, iran, points } = item; const look = iran ? ' iran' : ''; const from = points[0]; const to = points[points.length - 1]; const y0 = starts.get(item); const y1 = ends.get(item); const short = row.country === 'United Arab Emirates' ? 'UAE' : row.country;
      svgPart(svg, 'path', { d: points.map((point, index) => `${index ? 'L' : 'M'}${at(point.date).toFixed(1)} ${gy(point.value).toFixed(1)}`).join(''), class: `economic-line${look}`, 'data-economic-series': row.country, 'data-snapshot-count': points.length });
      line(at(to.date), gy(to.value), right, gy(to.value), `economic-line${look} scenario`); points.forEach(point => svgPart(svg, 'circle', { cx: at(point.date), cy: gy(point.value), r: iran ? 8 : 5, class: `economic-point${look}`, 'data-economic-snapshot': row.country }));
      line(200, y0, at(from.date) - 7, gy(from.value), 'economic-label-leader'); line(right, gy(to.value), right + 14, y1, 'economic-label-leader');
      flagAt(row.country, 10, y0); words(42, y0 + 7, `${short} ${Number(row.prewar).toFixed(1)}%`, `economic-start-label${look}`); flagAt(row.country, right + 20, y1); words(right + 52, y1 + 7, `${short} ${Number(row.current).toFixed(1)}%`, `economic-end-label${look}`);
    });
    // Rows 2 to 4. Iran alone.
    const plot = (title, note, yTop, yBottom, max, points, latest, detail, start) => {
      const y = value => yBottom - value / max * (yBottom - yTop); rowOf(title, yTop + 18, note[0]); note.slice(1).forEach((text, index) => words(10, yTop + 66 + index * 24, text, 'year-note')); line(left, yBottom, right, yBottom, 'economic-zero-line'); line(left, yTop - 16, right + 290, yTop - 16, 'economic-grid-line');
      if (!points.length) { words(left + 8, yBottom - 12, 'Not on record', 'year-note'); return; }
      if (start) { line(left, y(start.value), at(points[0].date), y(points[0].value), 'year-gap'); svgPart(svg, 'circle', { cx: left, cy: y(start.value), r: 7, class: 'year-open' }); words(left + 14, y(start.value) - 8, start.label, 'year-note'); }
      svgPart(svg, 'path', { d: points.map((point, index) => `${index ? 'L' : 'M'}${at(point.date).toFixed(1)} ${y(point.value).toFixed(1)}`).join(''), class: 'year-line' }); const to = points[points.length - 1]; line(at(to.date), y(to.value), right, y(to.value), 'year-line is-ahead');
      points.forEach(point => { svgPart(svg, 'circle', { cx: at(point.date), cy: y(point.value), r: 8, class: 'economic-point iran' }); if (point.label) words(at(point.date) + (point.dx || 0), y(point.value) + (point.dy || -16), point.label, 'year-value', point.anchor || 'middle'); });
      words(right + 20, yTop + 42, latest, 'year-latest'); detail.forEach((text, index) => words(right + 20, yTop + 68 + index * 22, text, 'year-note'));
    };
    const has = facts.holds;
    plot('Oil to China', ['Barrels a day'], 408, 520, 1500000, [has('chinaAug') && { date: '2026-08-21', value: 534000, label: '534,000', anchor: 'end', dx: -12, dy: 6 }, has('chinaSep') && { date: '2026-09-30', value: 590000, label: '590,000' }].filter(Boolean), 'Less than half', has('noCrude') ? ['of last year. This was oil', 'already at sea: Iran shipped', 'no new crude in September'] : ['of last year'], has('china2025') && { value: 1400000, label: '2025 average: 1.4 million a day' });
    plot('Buying power', ['What the same pay buys', 'against a year before'], 570, 682, 100, [has('pricesJul') && { date: '2026-07-31', value: 60.2, label: '60%', dx: 6 }, has('pricesNov') && { date: '2026-11-30', value: 53.8, label: '54%' }].filter(Boolean), 'About half', has('pricesNov') ? ['of the same shopping. Prices', 'rose 86% in a year'] : [], { value: 100, label: 'A year before: 100%' });
    plot('Iran’s money', ['What one million rials', 'buys in U.S. money'], 732, 844, 80, [{ date: '2026-10-03', value: 37.2, label: '37 cents' }, has('rialNov') && { date: '2026-11-30', value: 33.3, label: '33 cents' }].filter(Boolean), 'Less than half', ['of a year ago. One dollar now', 'costs about 3 million rials', 'at the unofficial rate'], { value: 74.4, label: 'October 2025: more than 74 cents' });
    // What was done to Iran, on the same calendar.
    words(10, 896, 'Sanctions steps', 'year-note'); words(10, 938, 'U.S. Navy blockade', 'year-note');
    const steps = new Map(); [...sanctions, ...asArray((modelData(context.model, 'analysis.sanctions_network') || {}).wartime_actions)].forEach(record => { const day = String(record.date || record.event_date).slice(0, 10); if (!steps.has(day)) steps.set(day, record); });
    steps.forEach((record, day) => { const tick = line(at(day), 876, at(day), 904, 'economic-sanction-line'); svgPart(tick, 'title').textContent = `${readableDate(day)}: ${publicNarrative(record.metric || record.topic || record.title, 'Sanctions action')}`; });
    words(right + 20, 896, `On ${steps.size} different days`, 'year-note'); [['2026-04-13', 'Begins April 13'], ['2026-07-14', 'Resumes July 14']].forEach(([day, text]) => { line(at(day), 918, at(day), 946, 'year-blockade'); words(at(day) + 8, 938, text, 'year-note'); });
    const vote = at(electionDate); line(vote, top + 20, vote, 950, 'economic-election-line'); words(vote - 6, 968, 'Nov. 3, U.S. midterm election', 'economic-election-label', 'end'); line(end, top - 6, end, 950, 'economic-current-line'); words(end - 6, 50, `Last record: ${readableDate(lastDay)}`, 'economic-current-label', 'end');
    return facts;
  }

  // The same war, the same shut strait. Each bar is measured against that country's own starting point.
  function iranAndNeighbors(host, context, rows) {
    const facts = pressureFacts(context); const has = facts.holds; const section = storyFrame(host, 'The neighbors were hit too. Iran is the one that is not recovering', 'Oil sellers across the Gulf lost trade when the strait closed. Taken together, the others are selling again. Iran is not, and its money and prices are in far worse shape than any other figure on record here.', 'neighbors');
    const block = (title, icon, note, entries) => {
      const shown = entries.filter(entry => entry[4] !== false); if (!shown.length) return; const part = append(section, 'section', 'neighbor-part'); const head = append(part, 'h4'); head.append(guideIcon(host.ownerDocument, icon)); append(head, 'span', '', title); append(part, 'p', 'chart-hint', note); const list = append(part, 'ul');
      shown.forEach(([name, amount, text, when]) => { const row = append(list, 'li', /^Iran$/.test(name) ? 'is-iran' : ''); sideTag(row, name, 'span', /^Gulf/.test(name) ? [] : undefined); const track = append(row, 'span', 'neighbor-track'); track.setAttribute('aria-hidden', 'true'); append(track, 'i').style.width = `${amount}%`; const say = append(row, 'span', 'neighbor-say'); append(say, 'strong', '', text); append(say, 'small', '', when); });
    };
    block('Oil still leaving the country', 'oil', 'A full bar is what each one shipped before the war. Three trackers made these counts, so compare each bar with its own full length.', [
      ['Iran', 0, 'None', 'New crude shipped in September. No confirmed escape by November 28', has('noCrude') && has('noBreakout')], ['Gulf sellers, without Oman', 74, '74%', 'October, International Energy Agency', has('gulfOil')], ['Iraq', 91, 'At most 91%', 'November, against more than 3.6 million barrels a day', has('iraqOil') && has('iraqPrewar')]]);
    block('What the country’s money is still worth in dollars', 'money', 'A full bar is its value before the fall.', [['Iran', 49, 'Less than half', 'Lost in one year, and still falling', has('rialNov')], ['Iraq', 85.5, '85.5%', 'One official step down in October', has('dinar')]]);
    block('How much prices rose in a year', 'basket', 'A full bar means that prices doubled. No figure for the Gulf monarchies is on record here.', [['Iran', 86, '86%', 'November, Iran’s central bank', has('pricesNov')], ['Lebanon', 17.5, 'About 17.5%', 'World Bank forecast for 2026', has('lebanon')]]);
    const worst = Math.max(...rows.map(row => Math.abs(Number(row.delta)))); block('How far growth forecasts were cut', 'growth', 'This is the one measure where Iran is not the worst hit. Qatar, Kuwait and Bahrain live on exports through the strait, so their forecasts fell further.', rows.slice().sort((a, b) => a.delta - b.delta).map(row => [row.country, row.delta < 0 ? Math.abs(row.delta) / worst * 100 : 0, row.delta < 0 ? `Cut by ${Math.abs(row.delta).toFixed(1)} points` : `Raised by ${Number(row.delta).toFixed(1)} points`, `From ${Number(row.prewar).toFixed(1)}% to ${Number(row.current).toFixed(1)}%`]));
    pictureSources(section, context, [...new Set([...facts.sources(), ...rows.flatMap(row => asArray(row.source_ids))])]); return section;
  }

  // Direct sanctions against secondary sanctions, drawn as the roads Iran's money and goods can take.
  const DETOURS = [
    ['bank', 'U.S. banks and companies', 'shut', 'shut', 'Shut since 1979', null], ['exchange', 'Exchange houses', 'open', 'hit', 'Named July 10', '2026-07-10'], ['shield', 'Ship insurance and payment firms', 'open', 'hit', 'Named July 29', '2026-07-29'], ['crypto', 'Crypto exchanges', 'open', 'hit', 'Named August 7', '2026-08-07'],
    ['bank', 'A bank in the Emirates', 'open', 'hit', 'Cutoff from U.S. banks proposed August 28', '2026-08-28'], ['plane', 'Airlines and their helpers', 'open', 'hit', 'Named September 8. The Emirates then stopped Iranian flights', '2026-09-08'], ['bank', 'VTB, a Russian bank', 'open', 'hit', 'Named September 14', '2026-09-14'], ['basket', 'Swaps and local money', 'open', 'open', 'Still possible', null]
  ];

  function sanctionsAtWork(host, context) {
    const network = modelData(context.model, 'analysis.sanctions_network') || {}; const actions = asArray(network.wartime_actions); const acted = new Map(actions.map(action => [action.date, action])); const facts = pressureFacts(context); const has = facts.holds;
    const section = storyFrame(host, 'How 47 years of sanctions differ from five months of these', 'For 47 years the United States mostly shut its own door, and Iran went around it. Secondary sanctions go after the people who helped Iran go around. They tell a foreign bank, insurer or airline: deal with Iran, or keep your access to the U.S. dollar. Most need the dollar to do business.', 'sanctions'); section.id = 'how-sanctions-work';
    const board = append(section, 'div', 'detours'); const heads = append(board, 'div', 'detour-heads'); [['', ''], ['Direct sanctions', 'America stops its own companies'], ['Secondary sanctions', 'America makes everyone else choose']].forEach(([title, note]) => { const head = append(heads, 'p'); append(head, 'strong', '', title); append(head, 'span', '', note); });
    const list = append(board, 'ul'); const say = { open: 'Open', shut: 'Shut', hit: 'Under threat' };
    DETOURS.filter(row => !row[5] || acted.has(row[5])).forEach(([icon, name, before, now, when]) => {
      const row = append(list, 'li'); const label = append(row, 'p', 'detour-name'); label.append(guideIcon(host.ownerDocument, icon)); append(label, 'strong', '', name);
      [[before, before === 'open' ? 'A way around' : 'Shut'], [now, when]].forEach(([state, text], index) => { const road = append(row, 'div', `detour is-${state}`); road.dataset.era = index ? 'Secondary' : 'Direct'; append(road, 'i').setAttribute('aria-hidden', 'true'); append(road, 'strong', '', say[state]); append(road, 'span', '', text); });
    });
    append(section, 'p', 'chart-hint', '“Under threat” means named or punished. It does not prove that every payment stopped. The law behind secondary sanctions is older than this war. What changed in 2026 is how many helpers were named, and how fast.');
    append(section, 'h4', '', 'The same thing on a calendar'); const years = append(section, 'div', 'year-boxes'); years.setAttribute('role', 'img'); years.setAttribute('aria-label', 'One box for each year from 1979 to 2026. The last box, 2026, is marked.'); for (let year = 1979; year <= 2026; year += 1) append(years, 'i', year === 2026 ? 'is-now' : '').title = String(year);
    const ends = append(section, 'p', 'year-ends'); append(ends, 'span', '', '1979: the first U.S. sanctions'); append(ends, 'strong', '', '2026');
    if (has('china2025')) append(section, 'p', 'year-point', 'After 46 of those years Iran was still selling China about 1.4 million barrels of oil a day.');
    const start = dayNumber('2026-07-10'); const steps = append(section, 'ol', 'pressure-steps');
    [['2026-04-30', 'Before the push', 'The blockade was 17 days old. Chinese refiners were still buying, and Iran’s banks and shops were still working under severe strain.', has('marchRecord') && has('aprilOpen')], ['2026-07-10', 'The first go-betweens are named', 'Exchange houses and front companies that moved Iran’s money.', acted.has('2026-07-10')], ['2026-08-20', 'Oil exports are zero', 'Said by the head of Iran’s own central bank.', has('bankChief')],
      ['2026-09-30', 'A whole month with no crude shipped', 'The first in ship-tracking records that start in 2013.', has('noCrude')], ['2026-10-05', 'Foreign banks are warned directly', 'They can be cut off from U.S. banking.', acted.has('2026-10-05')], ['2026-11-30', 'One dollar costs about 3 million rials', 'More than twice the price of a year earlier. Prices in shops are up 86%.', has('rialNov') && has('pricesNov')]].filter(row => row[3]).forEach(([day, title, text]) => {
      const count = Math.round(dayNumber(day) - start); const item = append(steps, 'li', count < 0 ? 'is-before' : ''); append(item, 'strong', 'pressure-day', count < 0 ? 'Before' : count ? `Day ${count}` : 'Start'); append(item, 'time', '', dayName(day)).dateTime = day; append(item, 'h5', '', title); append(item, 'p', '', text);
    });
    const care = append(section, 'aside', 'scope-note'); append(care, 'strong', '', 'What this does not prove'); append(care, 'p', '', 'Sanctions did not do this alone. The U.S. Navy also blockaded Iran’s ports from April 13, and again from July 14, and the war damaged the country. The record does not say how much each one did.');
    pictureSources(section, context, [...facts.sources()]); section.append(EvidenceDrawer.create(context, { source_ids: [...new Set(actions.flatMap(action => asArray(action.source_ids)))] }, { localSources: localSourceMap(network) })); return section;
  }

  const StoryVisual = Object.freeze({ phaseBands, strikeLanes, facilityBoard, launchTally, launchCounts, outcomes, strikeOutcome, lossTiles, lossKind, runUp, wolReach, handoverStories, handoverBoard, openRecord, storyFrame, sanctionsAtWork, iranAndNeighbors, monthRuler, dayNumber, dayName, isDay, share });

  // Where each country's name stands: inside the country, or beside a small one on its open side.
  const COUNTRY_ANCHORS = {
    Afghanistan: [66, 33.8], Bahrain: [50.55, 26.05, 'e'], Bangladesh: [90.2, 24], China: [98, 35.5], Djibouti: [42.6, 11.7, 'e'], Egypt: [29.6, 26.6], Eritrea: [38.2, 15.6], Iran: [54.3, 32.6], Iraq: [43.2, 33], Israel: [34.9, 31.6, 'w'],
    Jordan: [36.7, 31], Kazakhstan: [67, 48], Kuwait: [47.7, 29.3, 'e'], Lebanon: [35.7, 33.9, 'w'], Nigeria: [8, 9.5], Oman: [56.6, 20.8], Pakistan: [67.5, 28.6], Qatar: [51.2, 25.3, 'e'], Russia: [45, 53], 'Saudi Arabia': [44.6, 24],
    Somalia: [45.5, 4.500], Sudan: [30, 16], Syria: [38.6, 35.1], Turkey: [33.5, 39], Turkmenistan: [59, 39.4], 'United Arab Emirates': [54.3, 23.6], Yemen: [47.5, 15.7]
  };
  const countryAnchor = name => (COUNTRY_ANCHORS[name === 'Türkiye' ? 'Turkey' : name] || [null]).slice(0, 2);

  function placeLabels(context, geography, contextLabels, involved) {
    const documentObject = context.documentObject; const seen = new Set(); const rows = [];
    const add = (label, lon, lat, priority, kind, side) => {
      if (!label || seen.has(label) || !Number.isFinite(lat) || !Number.isFinite(lon) || rows.length >= 80) return; seen.add(label);
      const node = element(documentObject, 'span', `guide-map-label guide-map-label--${kind}`); node.dataset.labelPriority = String(priority);
      if (kind === 'country') sideCodes(label).slice(0, 1).forEach(code => { const flag = flagImage(documentObject, code); if (flag) node.append(flag); });
      append(node, 'span', '', label); rows.push({ node, lon, lat, priority, kind, side });
    };
    const named = new Set(asArray(geography && geography.features).filter(feature => feature.properties.layer === 'regional_50m').map(feature => String(feature.properties.name)));
    const main = new Set(['Iran', 'Iraq', 'Saudi Arabia', ...asArray(involved)]);
    Object.entries(COUNTRY_ANCHORS).filter(([name]) => named.has(name)).sort((a, b) => main.has(b[0]) - main.has(a[0])).forEach(([name, [lon, lat, side]]) => add(name, lon, lat, main.has(name) ? involved ? 0 : 1 : 2, 'country', side));
    asArray(geography && geography.metadata && geography.metadata.labels).forEach(row => {
      const country = row.kind === 'country'; const own = country && COUNTRY_ANCHORS[String(row.label).split(' / ')[0]];
      add(String(row.label || '').trim(), own ? own[0] : Number(row.lon), own ? own[1] : Number(row.lat), row.kind === 'water' ? involved ? 3 : 0 : 1, row.kind || 'place', own && own[2]);
    });
    asArray(contextLabels).forEach(row => add(String(row && row.label || '').trim(), Number(row && row.lon), Number(row && row.lat), Number(row && row.priority || 0), row && row.kind || 'place'));
    return rows;
  }

  // Draws every marker once: one round badge, one icon. A base shows its state by color, with the same building icon on top.
  function markerImages(map, documentObject, tone) {
    const ink = { military: 'met', shipping: 'accent-blue', maritime: 'accent-blue', pipeline: 'series-3' };
    ['military', 'shipping', 'facility', 'money', 'picture', 'maritime', 'pipeline', 'rail', 'state'].forEach(name => {
      if (map.hasImage(name)) return;
      const canvas = documentObject.createElement('canvas'); canvas.width = 56; canvas.height = 56; const ctx = canvas.getContext('2d'); ctx.scale(2, 2);
      if (name !== 'state') { ctx.fillStyle = tone(ink[name] || 'text-secondary'); ctx.strokeStyle = tone('map-land'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(14, 14, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      ctx.translate(6.5, 6.5); ctx.scale(.625, .625); ctx.fillStyle = name === 'state' ? '#0c2830' : tone('surface-1'); ctx.fill(new (documentObject.defaultView || root).Path2D(ICONS[name === 'state' ? 'facility' : name]), 'evenodd');
      map.addImage(name, ctx.getImageData(0, 0, 56, 56), { pixelRatio: 2 });
    });
  }

  // Shows as many place names as fit without covering each other. The most important go first.
  function placeNames(map, names, points) {
    const zoom = map.getZoom(); const { clientWidth: width = 0, clientHeight: height = 0 } = map.getContainer() || {};
    const budget = zoom < 3.2 ? (width <= 480 ? 4 : 7) : zoom < 5.2 ? (width <= 480 ? 9 : 18) : names.length;
    // The strait is what most of these maps are about, so its name is placed before any other.
    const rank = row => row.priority < 3 && /Strait of Hormuz/.test(row.node.textContent) ? -1 : row.priority;
    const taken = []; const named = []; let count = 0;
    const dots = points.map(point => map.project(point.geometry.coordinates)).map(at => [at.x - 13, at.y - 13, at.x + 13, at.y + 13]); taken.push(...countPlaces(map, points));
    const hits = (box, others) => others.some(other => box[0] < other[2] && box[2] > other[0] && box[1] < other[3] && box[3] > other[1]);
    names.slice().sort((a, b) => rank(a) - rank(b)).forEach(row => {
      const eligible = (row.priority <= 2 || zoom >= 5.2) && (row.priority <= 0 || count < budget);
      // One place gets one name, so "Israel" and "Israel / Palestinian territories" never stand together.
      const text = row.node.textContent; const twice = named.some(other => other.startsWith(text) || text.startsWith(other));
      row.node.hidden = !eligible || twice;
      if (row.node.hidden) return;
      const at = map.project(row.marker.getLngLat()); const w = row.node.offsetWidth / 2 + 3; const h = row.node.offsetHeight / 2 + 2;
      // A name may step aside a little to leave a marker or another name clear.
      // A country's name never leaves its country: it stays on the anchor, or stands beside a small state on its open side.
      const places = (row.kind === 'country' ? row.side ? [[row.side === 'e' ? w + 5 : -w - 5, 0], [row.side === 'e' ? w + 5 : -w - 5, h], [row.side === 'e' ? w + 5 : -w - 5, -h]] : [[0, 0], [0, -h - 6], [0, h + 6], [0, -2 * h], [0, 2 * h]] : [[0, 0], [0, -h - 6], [0, h + 6], [w + 8, 0], [-w - 8, 0], [0, -2 * h - 16], [0, 2 * h + 16], [w + 26, 0], [-w - 26, 0], [w, -h - 16], [-w, -h - 16], [w, h + 16], [-w, h + 16], [w + 40, -h - 24], [-w - 40, -h - 24]])
        .map(([dx, dy]) => ({ dx, dy, box: [at.x + dx - w, at.y + dy - h, at.x + dx + w, at.y + dy + h] }))
        .filter(({ box }) => box[0] >= 0 && box[1] >= 0 && box[2] <= width && box[3] <= height && !hits(box, taken));
      const place = places.find(({ box }) => !hits(box, dots)) || (row.kind === 'country' ? null : places[0]);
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
    const equivalent = append(section, 'details', 'visualization-text-equivalent');
    equivalent.dataset.phase5MapEquivalent = 'locations';
    equivalent.dataset.phase6MapEquivalent = 'geography';
    const mapped = [];
    asArray(records).forEach(record => {
      const point = ia.MapView.pointFromRecord(record, context.services.locationResolver, asArray(relatedRecords));
      if (point && Number.isFinite(Number(point.lat)) && Number.isFinite(Number(point.lon))) mapped.push({ record, point });
    });
    append(equivalent, 'summary', '', `Text equivalent for this map (${mapped.length || !asArray(routes).length ? `${mapped.length} locations` : `${asArray(routes).length} routes`})`);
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

  const VisualAid = Object.freeze({ appendChartEquivalent, appendTextEquivalent, imageryControlLabel, isDay, isMonth, monthName, dayName, shown, calendar, createLegend, placeNames, placeLabels, countryAnchor, markerImages, sideTag });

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
