/* ATLAS PUBLIC READER SUPPORT
 *
 * Reader-first projection helpers for the authoritative public page registry.
 * This module has no route lifecycle or mount authority. It receives a staged
 * route owned by the registry and projects reader-safe semantics before the
 * route can be promoted. It may not manufacture facts.
 */
(function installAtlasPublicReaderSupport(root) {
  'use strict';

  const existingModule = typeof module === 'object' && module.exports && typeof module.exports.mount === 'function'
    ? module.exports
    : null;
  const base = existingModule || root.AtlasPublicIA || (
    typeof require === 'function' ? require('./public-ia.js') : null
  );
  if (!base || typeof base.mount !== 'function') return;

  const VERSION = 'atlas-reader-support-v1.3';
  const INTERNAL_TEXT = /\b(?:ROOK|PR\/CI)\b|claim[_ -]?instance[_ -]?id|proposition[_ -]?id|chain[_ -]?id|publication[_ -]?blocker|knowledge[_ -]?basis[_ -]?support[_ -]?failure/i;

  const asArray = value => Array.isArray(value) ? value : [];
  const text = value => value === null || value === undefined ? '' : String(value).trim();
  const slug = value => text(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'unknown';
  const unique = values => [...new Set(asArray(values).filter(Boolean))];

  function el(documentObject, tag, className, value) {
    const node = documentObject.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined && value !== null) node.textContent = String(value);
    return node;
  }

  function append(host, tag, className, value) {
    const node = el(host.ownerDocument || host, tag, className, value);
    host.append(node);
    return node;
  }

  function prependDossierBreadcrumb(article, parentRouteKey, parentLabel, currentLabel) {
    const header = article.querySelector('.page-intro');
    if (!header || header.querySelector('.dossier-breadcrumb')) return null;
    const nav = el(article.ownerDocument, 'nav', 'dossier-breadcrumb');
    nav.setAttribute('aria-label', 'Breadcrumb');
    const intelligence = append(nav, 'a', '', 'Intelligence');
    intelligence.href = base.routeHref('evidence.claims');
    append(nav, 'span', 'dossier-breadcrumb-separator', '›');
    const parent = append(nav, 'a', '', parentLabel);
    parent.href = base.routeHref(parentRouteKey);
    append(nav, 'span', 'dossier-breadcrumb-separator', '›');
    const current = append(nav, 'span', 'dossier-breadcrumb-current', currentLabel);
    current.setAttribute('aria-current', 'page');
    header.prepend(nav);
    return nav;
  }

  function insertGuideAnchor(beforeNode, id) {
    if (!beforeNode || !beforeNode.parentNode) return null;
    const anchor = el(beforeNode.ownerDocument, 'span', 'guide-dossier-anchor');
    anchor.dataset.guideSection = id;
    anchor.id = id;
    anchor.setAttribute('aria-hidden', 'true');
    beforeNode.parentNode.insertBefore(anchor, beforeNode);
    return anchor;
  }

  function findSection(article, title) {
    return [...article.querySelectorAll(':scope > section, :scope > details')].find(node => {
      const heading = node.querySelector(':scope > h2, :scope > summary');
      return heading && heading.textContent.trim().toLowerCase() === String(title).trim().toLowerCase();
    }) || null;
  }

  function collapseSection(article, title, summaryText) {
    const section = findSection(article, title);
    if (!section || section.tagName === 'DETAILS') return section;
    const details = el(article.ownerDocument, 'details', 'secondary-context reader-method-detail');
    if (section.id) details.id = section.id;
    Object.entries(section.dataset || {}).forEach(([key, value]) => { details.dataset[key] = value; });
    append(details, 'summary', '', summaryText || title);
    [...section.children].forEach(child => {
      if (child.tagName !== 'H2') details.append(child);
    });
    section.replaceWith(details);
    return details;
  }

  function sourceIdsFrom(record) {
    if (!record || typeof record !== 'object') return [];
    const support = record.evidence_support && typeof record.evidence_support === 'object' ? record.evidence_support : {};
    return unique([
      ...asArray(record.source_ids),
      ...asArray(record.sources).filter(value => typeof value === 'string'),
      ...Object.values(support).flatMap(value => asArray(value)).filter(value => typeof value === 'string')
    ]);
  }

  function directSourceUrls(record) {
    if (!record || typeof record !== 'object') return [];
    return unique([
      ...asArray(record.source_urls),
      ...asArray(record.unresolved_source_urls),
      ...(typeof record.url === 'string' ? [record.url] : [])
    ]).filter(value => /^https?:\/\//i.test(value));
  }

  function addEvidence(host, context, records, label) {
    const rows = asArray(records).filter(Boolean);
    const sourceIds = unique(rows.flatMap(sourceIdsFrom));
    const urls = unique(rows.flatMap(directSourceUrls));
    if (sourceIds.length && base.EvidenceDrawer && typeof base.EvidenceDrawer.create === 'function') {
      const drawer = base.EvidenceDrawer.create(context, { source_ids: sourceIds });
      const summary = drawer.querySelector('summary');
      if (summary && label) summary.textContent = label;
      host.append(drawer);
    }
    if (urls.length) {
      const details = append(host, 'details', 'reader-direct-sources');
      append(details, 'summary', '', label || `Sources (${urls.length})`);
      const list = append(details, 'ul', 'reader-source-list');
      urls.forEach((url, index) => {
        const item = append(list, 'li');
        const link = append(item, 'a', '', `Source ${index + 1}`);
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      });
    }
  }

  function addDeferredEvidence(host, context, records, label) {
    const rows = asArray(records).filter(Boolean);
    const sourceIds = unique(rows.flatMap(sourceIdsFrom));
    const urls = unique(rows.flatMap(directSourceUrls));
    if (!sourceIds.length && !urls.length) return null;

    const documentObject = host.ownerDocument || context.documentObject;
    const placeholder = append(host, 'details', 'evidence-drawer reader-deferred-evidence');
    placeholder.dataset.component = 'SharedEvidenceDrawer';
    append(placeholder, 'summary', '', label || `Evidence (${sourceIds.length + urls.length})`);
    append(placeholder, 'p', 'reader-deferred-evidence-note', 'Open to load the linked source record.');

    let hydrated = false;
    placeholder.addEventListener('toggle', () => {
      if (!placeholder.open || hydrated) return;
      hydrated = true;

      const staging = documentObject.createElement('div');
      addEvidence(staging, context, rows, label);
      const rendered = [...staging.children];
      if (!rendered.length) return;

      rendered.forEach(node => {
        node.querySelectorAll?.('.evidence-role-guide, .technical-record-metadata').forEach(child => child.remove());
        if (node.tagName === 'DETAILS') node.open = true;
      });

      const primary = rendered.shift();
      placeholder.replaceWith(primary);
      if (rendered.length) primary.after(...rendered);
    });

    return placeholder;
  }

  function cleanPublicText(value) {
    let result = text(value);
    result = result.replace(/\bROOK(?:'s)?\b/gi, 'the review');
    result = result.replace(/\bPR\/CI\b/gi, 'evidence review');
    result = result.replace(/\bPARTLY_TRUE\b/g, 'partly true');
    result = result.replace(/\s{2,}/g, ' ').trim();
    return result;
  }

  const LEDGER_CAUTION_TEXT = /\b(?:no (?:parent )?lie finding|knowledge insufficient for a lie finding|does not promote .*? to lie|does not meet .*?lie threshold|not automatically a false finding|withholds? .*?knowledge attribution|does not impute .*?knowledge|does not let .*?propagate|lie threshold)\b/i;

  function plainLedgerText(value) {
    let result = cleanPublicText(value);
    result = result.replace(/\bpropositions\b/gi, 'claims');
    result = result.replace(/\bproposition\b/gi, 'claim');
    result = result.replace(/\bbranches\b/gi, 'claims');
    result = result.replace(/\bbranch\b/gi, 'claim');
    result = result.replace(/\bdenominators\b/gi, 'counting bases');
    result = result.replace(/\bdenominator\b/gi, 'counting basis');
    result = result.replace(/\bBDA\b/g, 'damage assessment');
    result = result.replace(/\bcanonically\b/gi, 'directly in the record');
    result = result.replace(/\bcanonical\b/gi, 'recorded');
    result = result.replace(/\badjudicates\b/gi, 'settles');
    result = result.replace(/\badjudicated\b/gi, 'assessed');
    result = result.replace(/\badjudication\b/gi, 'finding');
    result = result.replace(/\bclaimant\b/gi, 'speaker');
    result = result.replace(/\bknowledge attribution\b/gi, 'what the source knew');
    result = result.replace(/\bpublisher-level knowledge\b/gi, 'publisher awareness');
    result = result.replace(/\bnodes\b/gi, 'records');
    result = result.replace(/\bpublication act\b/gi, 'publication');
    return result.replace(/\s{2,}/g, ' ').trim();
  }

  function enforcePublicBoundary(article, routeKey) {
    article.querySelectorAll('.evidence-role-guide, .technical-record-metadata').forEach(node => node.remove());
    article.querySelectorAll('[data-phase5-chart-equivalent]').forEach(details => {
      if (routeKey !== 'military.campaigns' || details.dataset.phase5ChartEquivalent !== 'campaign-tempo') return;
      details.classList.add('reader-pending-campaign-drilldown');
    });
    if (!['evidence.method', 'evidence.archive'].includes(routeKey)) {
      article.querySelectorAll('.evidence-clocks, .evidence-clock-bar').forEach(node => node.remove());
    }
    article.querySelectorAll('.fact-list dt, .fact-list dd, .record-status, .section-note').forEach(node => {
      if (INTERNAL_TEXT.test(node.textContent || '')) node.remove();
    });
  }


  function setPageIntro(article, copy) {
    const intro = article.querySelector('.page-intro');
    if (!intro) return;
    const paragraphs = [...intro.querySelectorAll(':scope > p')].filter(node => !node.classList.contains('eyebrow'));
    if (paragraphs[0]) paragraphs[0].textContent = copy;
  }

  function simplifyOverview(article) {
    const replacements = new Map([
      ['U.S. strike capacity remained intact; Iran retained disruptive capability', 'U.S. / coalition forces retained the strike advantage'],
      ['The Strait remains physically traversable but commercially contested', 'Iran has not secured exclusive control of Hormuz'],
      ['Economic pressure on Iran is severe; regime collapse is not established', 'Economic pressure on Iran is severe'],
      ['The June MOU no longer controls either side, but talks remain active', 'The June MOU is no longer in force; negotiations continue']
    ]);
    article.querySelectorAll('.orientation-card h3').forEach(heading => {
      const replacement = replacements.get(heading.textContent.trim());
      if (replacement) heading.textContent = replacement;
    });
    const about = findSection(article, 'About the record');
    if (about) collapseSection(article, 'About the record', 'About the evidence record');
  }

  function militaryEventDate(item) {
    return text(item && item.timeline && item.timeline.date || item && item.event && item.event.event_date);
  }

  function militaryEventType(item) {
    return text(item && item.event && item.event.event_type || item && item.timeline && item.timeline.event_type);
  }

  function militaryEventTitle(item) {
    const record = item && item.event || {};
    return cleanPublicText(
      record.observed_fact || record.headline || record.title || item && item.timeline && item.timeline.label || militaryEventType(item) || 'Recorded military event'
    );
  }

  function buildCampaignDrilldown(article, context) {
    const details = article.querySelector('[data-phase5-chart-equivalent="campaign-tempo"]');
    if (!details) return;
    const events = asArray(context.model.chronology).filter(item => /(STRIKE|ATTACK|MISSILE|DRONE|INTERCEPT|MILITARY_OPERATION|NAVAL)/.test(militaryEventType(item)));
    const byMonth = new Map();
    events.forEach(item => {
      const month = militaryEventDate(item).slice(0, 7);
      if (!month) return;
      if (!byMonth.has(month)) byMonth.set(month, []);
      byMonth.get(month).push(item);
    });
    details.replaceChildren();
    details.className = 'reader-constituent-drilldown';
    details.dataset.readerDrilldown = 'event-constituents';
    append(details, 'summary', '', 'What made up these monthly totals');
    append(details, 'p', 'section-note', 'Each monthly number is a count of recorded military events. Open a month to see the records that make up that exact total. Equipment quantities are not substituted for event counts.');
    const monthList = append(details, 'div', 'reader-month-list');
    [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([month, records]) => {
      const monthDetails = append(monthList, 'details', 'reader-month-drilldown');
      append(monthDetails, 'summary', '', `${month} — ${records.length} recorded event${records.length === 1 ? '' : 's'}`);
      const list = append(monthDetails, 'ol', 'reader-constituent-list');
      records.sort((a, b) => militaryEventDate(a).localeCompare(militaryEventDate(b))).forEach(item => {
        const row = append(list, 'li');
        const id = item && item.event_id;
        if (id) {
          const link = append(row, 'a', '', militaryEventTitle(item));
          link.href = base.routeHref('timeline.chronology', { event: id });
        } else append(row, 'span', '', militaryEventTitle(item));
        const date = militaryEventDate(item);
        if (date) append(row, 'small', '', ` ${date}`);
      });
    });
  }

  function normalizeActor(record) {
    const raw = text(record && (record.actor || record.owner || record.side || record.country || record.host)).toUpperCase();
    const id = text(record && (record.facility_id || record.id)).toUpperCase();
    if (/^US-|\bUSA\b|UNITED STATES|U\.S\./.test(`${id} ${raw}`)) return 'United States';
    if (/^FAC-IRN-|\bIRAN\b|\bIRGC\b/.test(`${id} ${raw}`)) return 'Iran';
    if (/SAUDI/.test(raw)) return 'Saudi Arabia';
    if (/YEMEN|HOUTHI|ANSAR/.test(raw)) return 'Yemen / Houthis';
    if (/ISRAEL/.test(raw)) return 'Israel';
    if (/QATAR/.test(raw)) return 'Qatar';
    if (/BAHRAIN/.test(raw)) return 'Bahrain';
    if (/KUWAIT/.test(raw)) return 'Kuwait';
    if (/JORDAN/.test(raw)) return 'Jordan';
    if (/OMAN/.test(raw)) return 'Oman';
    return cleanPublicText(record && (record.actor || record.owner || record.country || record.host)) || 'Other / unresolved';
  }

  const FACILITY_STATUS = Object.freeze({
    RED: { label: 'Inoperable base (whole)', className: 'facility-red' },
    YELLOW: { label: 'Damaged; parts inoperable', className: 'facility-yellow' },
    BLUE: { label: 'Damaged; operable', className: 'facility-blue' },
    GREEN: { label: 'Untouched', className: 'facility-green' },
    PRESUMED_OPERABLE: { label: 'Presumed operating (not verified)', className: 'facility-presumed' },
    PREWAR_DRAWDOWN: { label: 'Prewar withdrawal / drawdown', className: 'facility-drawdown' },
    UNCLASSIFIED: { label: 'Unclassified', className: 'facility-unclassified' }
  });

  function facilityAdjudication(context) {
    const payload = base.modelData(context.model, 'analysis.facility_operational_status') || {};
    const classifiedById = new Map(asArray(payload.classified).map(item => [
      text(item && item.facility_id),
      text(item && item.public_operational_state).toUpperCase()
    ]).filter(([id, state]) => id && Object.prototype.hasOwnProperty.call(FACILITY_STATUS, state) && state !== 'UNCLASSIFIED'));
    const unclassifiedById = new Map(asArray(payload.unclassified_tracked).map(item => [text(item && item.facility_id), item]).filter(([id]) => id));
    return { payload, classifiedById, unclassifiedById };
  }

  function facilityStatus(record, acceptedStateById) {
    const id = text(record && (record.facility_id || record.id || record.name));
    const state = acceptedStateById instanceof Map ? text(acceptedStateById.get(id)).toUpperCase() : '';
    return Object.prototype.hasOwnProperty.call(FACILITY_STATUS, state) && state !== 'UNCLASSIFIED' ? state : 'UNCLASSIFIED';
  }

  function facilityDisplayStatus(record, accepted) {
    const id = text(record && (record.facility_id || record.id || record.name));
    const verified = facilityStatus(record, accepted.classifiedById);
    if (verified !== 'UNCLASSIFIED') return verified;
    const unresolved = accepted.unclassifiedById.get(id);
    if (!unresolved) return 'UNCLASSIFIED';
    return (/withdrew before the war|withdrawal completed before the war/i.test(text(unresolved.reason)) ||
      (id === 'US-QASRAK' && /^Withdrawal began Feb\. 23, 2026\./i.test(text(record && record.current_presence_status))) ||
      (id === 'US-RMELAN' && /Feb\. 23.*broader U\.S\. Syria withdrawal was underway/i.test(text(record && record.current_presence_status))))
      ? 'PREWAR_DRAWDOWN' : 'PRESUMED_OPERABLE';
  }

  function facilityDate(record) {
    const dates = [
      record && record.last_reviewed,
      record && record.assessment_date,
      record && record.date,
      ...asArray(record && record.damage_evidence_dates)
    ].filter(Boolean).map(String).sort();
    return dates[dates.length - 1] || null;
  }

  function mergeFacilities(context) {
    const baseRows = base.recordArray(base.modelData(context.model, 'ledger.facilities'));
    const currentRows = base.recordArray(base.modelData(context.model, 'gate3.facilities'));
    const map = new Map();
    [...baseRows, ...currentRows].forEach(record => {
      const id = record && (record.facility_id || record.id || record.name);
      if (!id) return;
      map.set(id, { ...(map.get(id) || {}), ...record, facility_id: record.facility_id || record.id || id });
    });
    return [...map.values()];
  }

  function buildFacilityDashboard(article, context) {
    if (article.querySelector('[data-reader-facility-dashboard]')) return;
    const facilityRecords = mergeFacilities(context);
    if (!facilityRecords.length) return;
    const accepted = facilityAdjudication(context);
    const documentObject = article.ownerDocument;
    const dashboard = el(documentObject, 'section', 'content-section reader-facility-dashboard');
    dashboard.dataset.readerFacilityDashboard = VERSION;
    dashboard.dataset.facilityStatusAuthority = 'analysis.facility_operational_status';
    append(dashboard, 'h2', '', 'Facility status by actor');
    append(dashboard, 'p', 'section-note', 'The original four colors show verified findings. Teal marks presumed operation, not confirmed intact condition. Purple marks prewar withdrawals.');
    const groups = new Map();
    facilityRecords.forEach(record => {
      const actor = normalizeActor(record);
      if (!groups.has(actor)) groups.set(actor, []);
      groups.get(actor).push(record);
    });
    const actorOrder = ['Iran', 'United States', 'Saudi Arabia', 'Yemen / Houthis', 'Israel', 'Qatar', 'Bahrain', 'Kuwait', 'Jordan', 'Oman'];
    const sortedGroups = [...groups.entries()].sort(([a], [b]) => {
      const ai = actorOrder.indexOf(a); const bi = actorOrder.indexOf(b);
      if (ai !== -1 || bi !== -1) return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
      return a.localeCompare(b);
    });
    const statusOrder = ['RED', 'YELLOW', 'BLUE', 'GREEN', 'PRESUMED_OPERABLE', 'PREWAR_DRAWDOWN', 'UNCLASSIFIED'];
    sortedGroups.forEach(([actor, facilities]) => {
      const panel = append(dashboard, 'section', 'reader-facility-actor');
      append(panel, 'h3', '', actor);
      const buckets = new Map(statusOrder.map(key => [key, []]));
      facilities.forEach(record => buckets.get(facilityDisplayStatus(record, accepted)).push(record));
      const denominator = facilities.length;
      const bar = append(panel, 'div', 'reader-status-bar');
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', statusOrder.map(key => `${FACILITY_STATUS[key].label}: ${buckets.get(key).length}`).join('; '));
      statusOrder.forEach(key => {
        const count = buckets.get(key).length;
        if (!count) return;
        const segment = append(bar, 'span', `reader-status-segment ${FACILITY_STATUS[key].className}`);
        segment.style.width = `${denominator ? count / denominator * 100 : 0}%`;
        segment.title = `${FACILITY_STATUS[key].label}: ${count}`;
      });
      const legend = append(panel, 'div', 'reader-status-legend');
      statusOrder.forEach(key => {
        const item = append(legend, 'span', `reader-status-key ${FACILITY_STATUS[key].className}`);
        append(item, 'strong', '', String(buckets.get(key).length));
        item.append(documentObject.createTextNode(` ${FACILITY_STATUS[key].label}`));
      });
      statusOrder.forEach(key => {
        const rows = buckets.get(key);
        if (!rows.length) return;
        const details = append(panel, 'details', `reader-facility-drawer ${FACILITY_STATUS[key].className}`);
        append(details, 'summary', '', `${FACILITY_STATUS[key].label} (${rows.length})`);
        const list = append(details, 'div', 'reader-facility-list');
        rows.sort((a, b) => text(a.name).localeCompare(text(b.name))).forEach(record => {
          const id = text(record.facility_id || record.id || record.name);
          const classified = asArray(accepted.payload.classified).find(item => text(item && item.facility_id) === id);
          const unresolved = accepted.unclassifiedById.get(id);
          const card = append(list, 'article', 'reader-facility-card');
          card.dataset.facilityId = id;
          card.dataset.facilityOperationalStatus = key;
          append(card, 'h4', '', cleanPublicText(record.name || record.facility_id || record.id));
          append(card, 'p', 'card-kicker', `Operational map state: ${FACILITY_STATUS[key].label}`);
          const date = facilityDate(record);
          if (date) append(card, 'p', 'card-kicker', `Evidence through ${date}`);
          const finding = cleanPublicText(classified && classified.basis || unresolved && unresolved.reason || 'No accepted four-state classification is available for this facility.');
          if (finding) append(card, 'p', '', finding);
          const evidenceRecord = { ...record, source_ids: [...new Set([...asArray(record.source_ids), ...asArray(classified && classified.source_ids), ...asArray(unresolved && unresolved.source_ids)])] };
          addEvidence(card, context, [evidenceRecord], key === 'UNCLASSIFIED' ? 'Evidence and qualification' : 'Why this status is supported');
        });
      });
    });
    const map = article.querySelector(':scope > .context-map, :scope > section .context-map');
    if (map && map.parentElement === article) article.insertBefore(dashboard, map);
    else article.querySelector('.page-intro')?.after(dashboard);

    const old = findSection(article, 'Facility assessments');
    if (old) {
      const details = el(documentObject, 'details', 'secondary-context reader-full-facility-records');
      append(details, 'summary', '', `Browse full facility records (${facilityRecords.length})`);
      [...old.children].forEach(child => { if (child.tagName !== 'H2') details.append(child); });
      old.replaceWith(details);
    }
  }

  function unresolvedPublicAdjudication(record) {
    const qualifier = text(record && record.truth_qualifier).toUpperCase();
    if (
      /PARTLY_CONFIRMED|PARTIAL_MERCHANT_CORROBORATION|THREAT_ACTIVITY_SUPPORTED_SPECIFIC_EFFECTS_UNVERIFIED/.test(qualifier)
    ) return { label: 'Partly supported', key: 'partly-supported' };
    if (/UNSUBSTANTIATED/.test(qualifier)) return { label: 'Unsupported', key: 'unsupported' };
    if (
      /UNVERIFIED|NOT_INDEPENDENTLY|INDEPENDENT_CONFIRMATION_INSUFFICIENT|NOT_CONFIRMED|NOT_ESTABLISHED|DOES_NOT_ESTABLISH|BURDEN_UNMET|NO_VERIFIED_UPPER_BOUND|EXACT_COUNT.*UNRESOLVED|EXACT_AGGREGATE|QUANTITATIVE_CLAIM|SPECIFIC_BDA/.test(qualifier)
    ) return { label: 'Unverified', key: 'unverified' };
    return { label: 'Unresolved', key: 'unresolved' };
  }

  function publicAdjudication(record) {
    const publication = text(record && record.publication_status).toUpperCase();
    const truth = text(record && record.truth_adjudication).toUpperCase();
    const rawKnowledge = text(record && (record.public_knowledge_judgment || record.knowledge_judgment)).toUpperCase();
    const knowledgeQualified = !['BLOCKED_EVIDENCE_COMPLETION', 'NOT_REASSESSED', 'NOT_ROOK_REASSESSED'].includes(publication);
    const knowledge = knowledgeQualified ? rawKnowledge : '';
    if (truth === 'FALSE') {
      if (knowledge === 'KNOWING_FALSEHOOD_ESTABLISHED') return { label: 'Lie', key: 'lie' };
      if (['LIKELY_KNEW_FALSE', 'VERY_LIKELY_KNEW_FALSE'].includes(knowledge)) return { label: 'Likely lie', key: 'likely-lie' };
      return { label: 'False', key: 'false' };
    }
    if (truth === 'MISLEADING') return { label: 'Misleading', key: 'misleading' };
    if (truth === 'PARTLY_TRUE') return { label: 'Partly true', key: 'partly-true' };
    if (truth === 'SUPPORTED') return { label: 'Supported', key: 'supported' };
    if (truth === 'UNRESOLVED') return unresolvedPublicAdjudication(record);
    if (!knowledgeQualified) return { label: 'Review incomplete', key: 'pending' };
    return { label: 'Unresolved', key: 'unresolved' };
  }

  function intentReviewNote(record) {
    const publication = text(record && record.publication_status).toUpperCase();
    if (publication === 'BLOCKED_EVIDENCE_COMPLETION') {
      return 'The factual finding is shown above. The separate knowledge/intent assessment remains pending additional evidence.';
    }
    if (['NOT_REASSESSED', 'NOT_ROOK_REASSESSED'].includes(publication)) {
      return 'The factual finding is shown above. The claimant’s knowledge or intent has not yet been assessed.';
    }
    return '';
  }

  function statementDate(record) {
    return text(record && record.statement_time && (record.statement_time.display_time || record.statement_time.date) || record && record.event_time);
  }

  function recordProposition(record) {
    return cleanPublicText(record && (record.proposition || record.source_proposition || record.claim || 'Claim text unavailable'));
  }

  function howWeKnow(record, adjudication) {
    const facts = asArray(record && record.observed_facts)
      .map(plainLedgerText)
      .filter(value => value && !LEDGER_CAUTION_TEXT.test(value));
    const result = facts.slice(0, 3);
    const addUnique = value => {
      const cleaned = plainLedgerText(value);
      if (!cleaned || INTERNAL_TEXT.test(cleaned) || LEDGER_CAUTION_TEXT.test(cleaned)) return;
      if (!result.some(item => item.toLowerCase() === cleaned.toLowerCase())) result.push(cleaned);
    };

    addUnique(record && record.analytic_inference);

    const knowledgeSummaries = asArray(record && record.knowledge_indicators)
      .map(item => plainLedgerText(item && item.summary))
      .filter(value => value && !INTERNAL_TEXT.test(value) && !LEDGER_CAUTION_TEXT.test(value));
    knowledgeSummaries.slice(0, 2).forEach(addUnique);

    if (['lie', 'likely-lie'].includes(adjudication.key)) {
      addUnique(record && record.comparative_assessment);
      if (!result.some(value => /knew|knowledge|access|possess|record|contradict/i.test(value))) {
        addUnique(adjudication.key === 'lie'
          ? 'The claim is false, and the evidence shows the claimant had access to information contradicting it when the statement was made.'
          : 'The claim is false, and the access, chronology, repetition, or internal contradictions make knowing falsity more likely than an innocent error.');
      }
    }

    if (!result.length) {
      const fallback = {
        false: 'The evidence contradicts the claim.',
        misleading: 'The evidence shows the claim gives a materially distorted picture.',
        unsupported: 'The available evidence does not support the claim.',
        unverified: 'The available evidence does not independently verify the claim.',
        unresolved: 'The available evidence does not settle the claim.',
        'partly-supported': 'Part of the claim is supported, but the full claim is not verified.'
      }[adjudication.key] || 'The evidence supports this finding.';
      result.push(fallback);
    }
    return result.slice(0, 7);
  }

  function chainPublicAdjudication(chain) {
    const raw = chain && (chain.public_finding || chain.event_level_finding || chain.chain_finding);
    if (!raw) return null;
    const rawLabel = typeof raw === 'object'
      ? cleanPublicText(raw.label || raw.public_label || raw.finding || '')
      : cleanPublicText(raw);
    if (!rawLabel) return null;

    const normalized = rawLabel.toLowerCase();
    if (/false custody claim.*likely lie/.test(normalized)) {
      return { label: 'False / likely lie', key: 'likely-lie' };
    }
    if (/false.*(?:no lie finding|knowledge not established)/.test(normalized)) {
      return { label: 'False', key: 'false' };
    }
    if (/(?:overstated|misleading).*(?:no lie finding|knowledge not established)/.test(normalized)) {
      return { label: 'Misleading', key: 'misleading' };
    }
    if (/(?:unresolved|exact line-item tally).*(?:no parent lie finding|no lie finding)/.test(normalized)) {
      return { label: 'Unverified', key: 'unverified' };
    }

    const key = typeof raw === 'object'
      ? text(raw.key || raw.public_key || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      : rawLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { label: rawLabel, key: key || 'chain-finding' };
  }

  function chainPlainEnglish(chain, records) {
    const explicit = asArray(chain && (chain.how_we_know || chain.public_reasoning || chain.logic_summary))
      .map(plainLedgerText)
      .filter(value => value && !INTERNAL_TEXT.test(value) && !LEDGER_CAUTION_TEXT.test(value));
    if (explicit.length) return explicit;

    const findings = new Map();
    records.forEach(record => {
      const finding = publicAdjudication(record).label;
      findings.set(finding, (findings.get(finding) || 0) + 1);
    });
    const findingSummary = [...findings.entries()]
      .map(([label, count]) => `${count} ${label.toLowerCase()}`)
      .join(', ');

    const explanation = [];
    if (findingSummary) explanation.push(`Findings in this claim record: ${findingSummary}.`);

    const seen = new Set();
    const add = value => {
      const cleaned = plainLedgerText(value);
      if (!cleaned || INTERNAL_TEXT.test(cleaned) || LEDGER_CAUTION_TEXT.test(cleaned)) return;
      const key = cleaned.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        explanation.push(cleaned);
      }
    };
    records.forEach(record => {
      asArray(record && record.observed_facts).slice(0, 1).forEach(add);
      add(record && record.analytic_inference);
    });
    return explanation.slice(0, 7).length
      ? explanation.slice(0, 7)
      : ['The findings below show what was claimed, what the evidence shows and why the claim received its finding.'];
  }

  function evidenceGapText(gap) {
    if (typeof gap === 'string') return cleanPublicText(gap);
    if (!gap || typeof gap !== 'object') return '';
    const needed = asArray(gap.needed_evidence || gap.falsifier).map(cleanPublicText).filter(Boolean);
    return needed.length ? needed.join(' ') : '';
  }

  function readerSummaryText(value) {
    const source = plainLedgerText(value);
    if (!source) return '';
    const sentences = source.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [source];
    const procedural = /\b(?:atlas (?:therefore|keeps|treats|separates|publishes)|no (?:parent )?lie finding|knowledge (?:is )?not established|knowledge insufficient for a lie finding|rather than a falsehood finding|does not automatically|does not publish a lie finding|should be counted as the accusation|speaker knowledge strongly enough for a lie finding|adjudicated separately|assessed separately|remains unresolved unless)\b/i;
    const kept = sentences.map(item => item.trim()).filter(item => item && !procedural.test(item));
    return cleanPublicText((kept.length ? kept : sentences.slice(0, 1)).join(' '));
  }

  function ledgerActorMatch(rawActor, context, record) {
    const raw = cleanPublicText(rawActor);
    const normalized = raw.toLowerCase();
    if (!normalized) return null;
    const payload = base.modelData(context.model, 'current.actors');
    const allActors = base.recordArray(payload).map(item => item && item.record || item).filter(Boolean);
    const candidates = allActors.filter(actor =>
      actor.parent_state && ['state', 'state-institution'].includes(text(actor.affiliation_type).toLowerCase())
    );

    let best = null;
    candidates.forEach(actor => {
      const names = unique([actor.canonical_name, ...asArray(actor.aliases)])
        .map(value => cleanPublicText(value))
        .filter(value => value.length >= 4);
      names.forEach(name => {
        const needle = name.toLowerCase();
        if (!normalized.includes(needle)) return;
        if (!best || needle.length > best.length) best = { actor, length: needle.length };
      });
    });
    if (best) return best.actor;

    if (/originator identified|third-party|social-media circulation|unnamed|origin not established/i.test(raw)) return null;
    const sourceIds = new Set(sourceIdsFrom(record));
    const sourceRecords = asArray(context.model && context.model.sources && context.model.sources.records);
    for (const source of sourceRecords) {
      if (!sourceIds.has(source && source.source_id)) continue;
      const profile = source && source.outlet_profile || {};
      const outlet = cleanPublicText(profile.display_name || source && source.record && source.record.outlet);
      const country = cleanPublicText(profile.country);
      if (!outlet || !country || !normalized.includes(outlet.toLowerCase())) continue;
      const stateActor = allActors.find(actor =>
        text(actor.affiliation_type).toLowerCase() === 'state' &&
        cleanPublicText(actor.parent_state || actor.canonical_name).toLowerCase() === country.toLowerCase()
      );
      if (stateActor) return stateActor;
    }
    return null;
  }

  // The flag of the state that a speaker belongs to, or nothing when the record does not say.
  const actorFlags = new Map();
  function actorFlag(context, record) {
    const actorText = cleanPublicText(record && record.actor); const service = context.services.actorIdentity;
    const key = `${actorText}|${sourceIdsFrom(record).join()}`; if (!actorFlags.has(key)) actorFlags.set(key, ledgerActorMatch(actorText, context, record));
    const matched = actorFlags.get(key); if (!matched || !service || typeof service.create !== 'function') return null;
    const flag = service.create(context.documentObject, matched.actor_id || matched.canonical_name).querySelector('.actor-flag'); if (flag) flag.dataset.side = cleanPublicText(matched.parent_state || matched.canonical_name); return flag;
  }

  function appendLedgerActorKicker(host, context, record, includeDate = true) {
    const documentObject = host.ownerDocument;
    const kicker = append(host, 'p', 'card-kicker reader-actor-kicker');
    const actorText = cleanPublicText(record && record.actor);
    const matched = ledgerActorMatch(actorText, context, record);
    if (matched && context.services.actorIdentity && typeof context.services.actorIdentity.create === 'function') {
      const identity = context.services.actorIdentity.create(documentObject, matched.actor_id || matched.canonical_name);
      const flag = identity.querySelector('.actor-flag');
      if (flag) {
        flag.classList.add('reader-actor-flag');
        kicker.append(flag);
      }
    }
    append(kicker, 'span', 'reader-actor-name', actorText || 'Source');
    const date = includeDate ? statementDate(record) : '';
    if (date) append(kicker, 'span', 'reader-actor-date', date);
    return kicker;
  }

  // How far each statement sits from the evidence. The finding decides the distance; nothing here is a new judgment.
  const DRIFT_STEPS = { supported: 0, 'partly-true': 1, 'partly-supported': 1, misleading: 2, false: 3, 'likely-lie': 3, lie: 3 };
  const DRIFT_NAMES = ['Matches the evidence', 'Partly true', 'Misleading', 'False'];
  const DRIFT_FROM = '2026-01-29';

  function driftDate(record) {
    const value = text(record && record.statement_time && record.statement_time.date) || text(record && record.event_time);
    return /^2026-\d{2}-\d{2}/.test(value) ? { day: value.slice(0, 10), exact: value.length === 10 } : /^2026-\d{2}/.test(value) ? { day: `${value.slice(0, 7)}-01`, exact: false } : null;
  }

  function driftStatements(chain) {
    const seen = new Set();
    return asArray(chain && chain.proposition_records).map(record => {
      const finding = publicAdjudication(record); const when = driftDate(record);
      return { record, finding, when, step: Object.prototype.hasOwnProperty.call(DRIFT_STEPS, finding.key) ? DRIFT_STEPS[finding.key] : null, claim: recordProposition(record), actor: cleanPublicText(record.actor || 'Speaker not named') };
    }).filter(row => { const key = `${row.claim.toLowerCase()}|${row.actor}|${row.when && row.when.day}`; if (seen.has(key)) return false; seen.add(key); return true; })
      .sort((a, b) => (a.when ? a.when.day : '9').localeCompare(b.when ? b.when.day : '9') || (a.step === null ? 9 : a.step) - (b.step === null ? 9 : b.step));
  }

  function driftSvg(host, name, attributes) {
    const node = host.ownerDocument.createElementNS('http://www.w3.org/2000/svg', name); Object.entries(attributes || {}).forEach(([key, value]) => node.setAttribute(key, String(value))); host.append(node); return node;
  }

  // One line is the evidence. One line is the story, in the order it was told.
  function driftTrace(host, statements) {
    const placed = statements.filter(row => row.step !== null); const width = 340; const base0 = 62; const gap = statements.length > 1 ? Math.min(34, (width - 24) / (statements.length - 1)) : 0;
    const svg = driftSvg(host, 'svg', { viewBox: `0 0 ${width} 86`, class: 'drift-trace', role: 'img', 'aria-label': `${placed.filter(row => row.step === 0).length} statements match the evidence, ${placed.filter(row => row.step > 0).length} depart from it, ${statements.length - placed.length} are not settled.` });
    driftSvg(svg, 'path', { d: `M2 ${base0}H${width - 2}`, class: 'drift-evidence' });
    const at = statements.map((row, index) => ({ row, x: 12 + index * gap, y: row.step === null ? base0 + 15 : base0 - row.step * 18 }));
    const path = at.filter(point => point.row.step !== null); if (path.length > 1) driftSvg(svg, 'path', { d: `M${path.map(point => `${point.x.toFixed(1)} ${point.y}`).join('L')}`, class: 'drift-story' });
    at.forEach(({ row, x, y }) => driftSvg(svg, 'circle', { cx: x.toFixed(1), cy: y, r: gap && gap < 13 ? 4 : 6, class: row.step === null ? 'is-open' : row.step === 0 ? 'is-true' : 'is-off' }));
  }

  function claimDrift(article, context, chains, requestedCaseId, before) {
    const story = base.StoryVisual; if (!story) return;
    const stories = chains.filter(chain => chain && chain.public_include_in_accusation_count !== false).map(chain => ({ chain, id: text(chain.chain_id || chain.narrative_family_id), statements: driftStatements(chain) }))
      .filter(row => row.statements.length && (!requestedCaseId || row.id === requestedCaseId))
      .map(row => { const exact = row.statements.find(item => item.when && item.when.exact); const any = row.statements.find(item => item.when); return { ...row, start: exact && any && exact.when.day.slice(0, 7) === any.when.day.slice(0, 7) ? exact.when : any ? any.when : null }; })
      .sort((a, b) => (a.start ? a.start.day : '9').localeCompare(b.start ? b.start.day : '9'));
    if (!stories.length) return;
    const section = el(article.ownerDocument, 'section', 'content-section claim-drift'); article.insertBefore(section, before); section.id = 'claims-against-evidence';
    append(section, 'h2', '', requestedCaseId ? 'What was said, against the evidence' : 'What they said, against what happened');
    const all = stories.flatMap(row => row.statements.map(statement => ({ ...statement, story: row })));

    if (!requestedCaseId) {
      const off = all.filter(row => row.step > 0).length; const on = all.filter(row => row.step === 0).length;
      const frame = story.storyFrame(section, 'How far each statement was from the evidence', `Of ${all.length} statements checked, ${on} match the evidence and ${off} depart from it. The other ${all.length - on - off} are not settled. These are statements the Guide chose to check, so this is not a score for everything a side said.`, 'drift');
      const last = all.map(row => row.when && row.when.day).filter(Boolean).sort().pop(); const low = story.dayNumber(DRIFT_FROM); const weeks = Math.ceil((story.dayNumber(last) + 1 - low) / 7); const slot = 22; const left = 210; const width = left + weeks * slot + 8;
      const cells = new Map(); all.forEach(row => { if (!row.when) return; const week = Math.max(0, Math.floor((story.dayNumber(row.when.day) - low) / 7)); const key = `${row.step === null ? 'open' : row.step}|${week}`; if (!cells.has(key)) cells.set(key, []); cells.get(key).push(row); });
      const tall = lane => Math.max(1, ...[...cells].filter(([key]) => key.startsWith(`${lane}|`)).map(([, rows]) => Math.ceil(rows.length / 2))) * 11 + 18;
      const lanes = [[3, DRIFT_NAMES[3]], [2, DRIFT_NAMES[2]], [1, DRIFT_NAMES[1]], [0, DRIFT_NAMES[0]], ['open', 'Not settled']]; const height = lanes.reduce((sum, [lane]) => sum + tall(lane), 0) + 64;
      const scroll = append(frame, 'div', 'drift-scroll'); scroll.tabIndex = 0; scroll.setAttribute('role', 'group'); scroll.setAttribute('aria-label', 'Chart of statements by week. The same statements are listed below it in date order.');
      const svg = driftSvg(scroll, 'svg', { viewBox: `0 0 ${width} ${height}`, class: 'drift-chart', role: 'img', 'aria-label': lanes.map(([lane, name]) => `${name}: ${all.filter(row => (row.step === null ? 'open' : row.step) === lane).length}`).join('. ') });
      const war = left + (story.dayNumber('2026-02-28') - low) / 7 * slot; driftSvg(svg, 'rect', { x: left, y: 0, width: war - left, height: height - 30, class: 'drift-before' });
      const beforeLabel = driftSvg(svg, 'text', { x: left + 6, y: 18, class: 'drift-small' }); beforeLabel.textContent = 'Before war'; let y = 26;
      lanes.forEach(([lane, name]) => {
        const size = tall(lane); y += size; const label = driftSvg(svg, 'text', { x: 0, y: y - 5, class: `drift-lane${lane === 0 ? ' is-evidence' : ''}` }); label.textContent = name;
        driftSvg(svg, 'path', { d: `M0 ${y}H${width}`, class: lane === 0 ? 'drift-evidence' : 'drift-rule' });
        cells.forEach((rows, key) => { const [where, week] = key.split('|'); if (where !== String(lane)) return; rows.forEach((row, index) => { const mark = driftSvg(svg, 'rect', { x: left + Number(week) * slot + (index % 2) * 10 + 1, y: y - 11 - Math.floor(index / 2) * 11, width: 8.5, height: 8.5, class: lane === 'open' ? 'is-open' : lane === 0 ? 'is-true' : 'is-off' }); const title = driftSvg(mark, 'title'); title.textContent = `${row.actor}: ${row.claim} ${row.finding.label}.`; }); });
        if (lane === 0) y += 8;
      });
      ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].forEach((month, index) => { const x = left + (story.dayNumber(`2026-${month}-01`) - low) / 7 * slot; driftSvg(svg, 'path', { d: `M${x} 26V${height - 22}`, class: 'drift-month' }); const label = driftSvg(svg, 'text', { x: x + 3, y: height - 6, class: 'drift-small' }); label.textContent = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'][index]; });
      const undated = all.filter(row => !row.when).length; append(frame, 'p', 'chart-hint', `One square is one statement, in the week it was made. The solid line is the evidence.${undated ? ` ${undated} statements have no recorded date and are only in the list.` : ''}`);
      append(section, 'h3', '', 'Every story, in the order it began'); story.runUp(section, context, 'The first claim the Guide checked is from February 28. This is what came before it: threats to shipping, a warning, and talks that did not finish.');
    }

    let month = ''; const list = append(section, 'div', 'drift-stories');
    stories.forEach(row => {
      const label = row.start ? new Date(`${row.start.day}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }) : 'Date not recorded';
      if (label !== month && !requestedCaseId) { month = label; append(list, 'h4', 'drift-month-name', label); }
      const card = append(list, 'details', 'drift-story-card'); card.dataset.driftCase = row.id; const summary = append(card, 'summary');
      const words = append(summary, 'span', 'drift-story-words'); append(words, 'strong', '', cleanPublicText(row.chain.public_title || row.chain.title || row.chain.reader_title || row.statements[0].claim));
      const off = row.statements.filter(item => item.step > 0).length; const on = row.statements.filter(item => item.step === 0).length; const open = row.statements.length - on - off;
      append(words, 'span', '', [on && `${on} match${on === 1 ? 'es' : ''} the evidence`, off && `${off} depart${off === 1 ? 's' : ''} from it`, open && `${open} not settled`].filter(Boolean).join(', '));
      const who = append(words, 'span', 'drift-who'); const shown = new Set();
      row.statements.forEach(item => { const flag = item.record.actor_role !== 'CORRECTOR' && actorFlag(context, item.record); if (flag && !shown.has(flag.getAttribute('src'))) { if (!shown.size) append(who, 'span', '', 'Said by'); shown.add(flag.getAttribute('src')); const side = append(who, 'span', 'side-tag'); side.append(flag); append(side, 'span', '', flag.dataset.side); } }); if (!shown.size) who.remove();
      driftTrace(summary, row.statements);
      let filled = false; const fill = () => {
        if (filled) return; filled = true;
        const heads = append(card, 'div', 'drift-heads'); heads.setAttribute('aria-hidden', 'true'); ['', 'What was said', 'What the evidence shows'].forEach(value => append(heads, 'span', '', value));
        const steps = append(card, 'ol', 'drift-steps');
        row.statements.forEach(item => {
          const step = append(steps, 'li', `drift-step is-${item.step === null ? 'open' : item.step === 0 ? 'true' : 'off'}`);
          const date = append(step, 'p', 'drift-when'); if (item.when && item.when.exact) append(date, 'time', '', story.dayName(item.when.day)).dateTime = item.when.day; else append(date, 'span', '', item.when ? 'Day not recorded' : 'No date'); append(date, 'strong', '', item.finding.label);
          const said = append(step, 'div', 'drift-said'); append(said, 'span', 'drift-tag', item.record.actor_role === 'CORRECTOR' ? 'Correction' : 'Said'); append(said, 'p', '', item.claim); const speaker = append(said, 'small', 'side-tag'); const flag = actorFlag(context, item.record); if (flag) speaker.append(flag); append(speaker, 'span', '', item.actor);
          const shows = append(step, 'div', 'drift-shows'); append(shows, 'span', 'drift-tag', 'Evidence'); const facts = howWeKnow(item.record, item.finding).filter(value => value.toLowerCase() !== item.claim.toLowerCase()).slice(0, 2);
          if (facts.length) facts.forEach(value => append(shows, 'p', '', value)); else append(shows, 'p', '', 'The record gives a finding and no further explanation.');
          addDeferredEvidence(shows, context, [item.record], 'Sources');
        });
        if (row.id && !requestedCaseId) { const link = append(append(card, 'p', 'drift-links'), 'a', 'inline-route-link', 'Open the full case'); link.href = base.routeHref('evidence.information', { case: row.id }); }
      };
      card.addEventListener('toggle', () => { if (card.open) fill(); }); if (requestedCaseId) { fill(); card.open = true; }
    });
  }

  function rebuildLieLedger(article, context) {
    const payload = base.modelData(context.model, 'gate3.lie_ledger') || {};
    const chains = asArray(payload.records).length ? asArray(payload.records) : base.recordArray(payload);
    const documentObject = article.ownerDocument;
    const header = article.querySelector('.page-intro');
    const requestedCaseId = text(context.route && context.route.params && context.route.params.case);
    if (!header) return;

    setPageIntro(article, 'Documented false claims, misleading claims and lies, with the evidence behind each finding.');
    [...article.children].forEach(child => { if (child !== header) child.remove(); });
    article.classList.add('reader-lie-ledger-page');

    const section = append(article, 'section', 'content-section reader-lie-ledger');
    section.dataset.readerLieLedger = VERSION;
    claimDrift(article, context, chains, requestedCaseId, section);
    append(section, 'h2', '', 'Lie Ledger');
    append(section, 'p', 'section-note reader-ledger-lead', 'Each card shows the claim, the finding, what happened and the evidence.');

    const companionNav = append(section, 'nav', 'forensic-companion-nav');
    companionNav.setAttribute('aria-label', 'Lie Ledger and Web of Lies');
    const ledgerCurrent = append(companionNav, 'span', 'forensic-companion-link is-current', 'Lie Ledger');
    ledgerCurrent.setAttribute('aria-current', 'page');
    const wolLink = append(companionNav, 'a', 'forensic-companion-link', 'Web of Lies');
    wolLink.href = base.routeHref('evidence.web_of_lies');

    const controls = append(section, 'form', 'reader-ledger-controls');
    controls.addEventListener('submit', event => event.preventDefault());
    const searchLabel = append(controls, 'label', '', 'Search chains or claims');
    const search = append(searchLabel, 'input');
    search.type = 'search';
    search.placeholder = 'Search claim, claimant, or finding';
    const statusLabel = append(controls, 'label', '', 'Finding');
    const status = append(statusLabel, 'select');
    append(status, 'option', '', 'All findings').value = '';

    const statusKeys = new Map();
    const cards = [];

    chains.forEach(chain => {
      if (chain && chain.public_include_in_accusation_count === false) return;
      const records = asArray(chain && chain.proposition_records);
      if (!records.length) return;

      const groups = new Map();
      records.forEach(record => {
        const key = record.proposition_id || recordProposition(record).toLowerCase();
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(record);
      });

      const groupEntries = [...groups.entries()];
      const branchMains = groupEntries.map(([, groupRecords]) =>
        groupRecords.find(record => record.actor_role === 'ORIGINATOR' || record.relation_type === 'ORIGINATION') || groupRecords[0]
      ).filter(Boolean);
      const first = branchMains[0] || records[0];
      const chainFinding = chainPublicAdjudication(chain);
      const branchFindings = branchMains.map(publicAdjudication);
      branchFindings.forEach(item => statusKeys.set(item.key, item.label));
      if (chainFinding) statusKeys.set(chainFinding.key, chainFinding.label);

      const findingKeys = new Set(branchFindings.map(item => item.key));
      if (chainFinding) findingKeys.add(chainFinding.key);

      const card = append(section, 'article', 'reader-ledger-card reader-ledger-chain-card');
      const caseId = text(chain.chain_id || chain.narrative_family_id);
      if (caseId) card.dataset.readerCaseId = caseId;
      card.dataset.readerFindings = [...findingKeys].join(' ');
      const searchText = [
        chain.public_title,
        chain.title,
        chain.public_summary,
        chain.plain_english_summary,
        ...records.flatMap(record => [
          recordProposition(record),
          cleanPublicText(record.actor),
          publicAdjudication(record).label
        ])
      ].filter(Boolean).join(' ').toLowerCase();
      card.dataset.readerSearch = searchText;

      const top = append(card, 'div', 'reader-ledger-card-head');
      const copy = append(top, 'div');
      const dates = records.map(statementDate).filter(Boolean);
      const dateLabel = dates.length > 1 && dates[0] !== dates[dates.length - 1]
        ? `${dates[0]} – ${dates[dates.length - 1]}`
        : (dates[0] || '');
      append(copy, 'p', 'card-kicker', ['Claim record', dateLabel].filter(Boolean).join(' · '));

      const chainTitle = cleanPublicText(chain.public_title || chain.title || chain.reader_title || recordProposition(first));
      const titleHeading = append(copy, 'h3');
      if (caseId) {
        const caseLink = append(titleHeading, 'a', 'reader-case-link', chainTitle || 'Claim record');
        caseLink.href = base.routeHref('evidence.information', { case: caseId });
      } else {
        titleHeading.textContent = chainTitle || 'Claim record';
      }
      appendLedgerActorKicker(copy, context, first, false);
      const traceLink = append(top, 'a', 'inline-route-link reader-wol-trace', 'Trace this claim');
      traceLink.href = base.routeHref('evidence.web_of_lies', { claim_family: chain.chain_id || chain.narrative_family_id });

      const chainSummary = readerSummaryText(chain.plain_english_summary || chain.public_summary || chain.event_level_summary || '');
      if (chainSummary) append(copy, 'p', 'reader-chain-summary', chainSummary);
      if (chainFinding) {
        append(top, 'strong', `reader-claim-status ${chainFinding.key}`, chainFinding.label);
        card.classList.add(`finding-${chainFinding.key}`);
      } else if (branchFindings.length === 1) {
        const directFinding = branchFindings[0];
        const actionRow = append(card, 'div', 'reader-ledger-single-actions');
        const finding = append(actionRow, 'div', `reader-single-finding finding-${directFinding.key}`);
        append(finding, 'span', 'reader-single-finding-label', 'Finding');
        append(finding, 'strong', `reader-claim-status ${directFinding.key}`, directFinding.label);
        actionRow.append(traceLink);
        card.classList.add(`finding-${directFinding.key}`);
      }

      const eventBaseline = cleanPublicText(chain.event_baseline || '');
      if (eventBaseline) {
        const baseline = append(card, 'section', 'reader-chain-baseline');
        append(baseline, 'h4', '', 'What happened');
        append(baseline, 'p', '', eventBaseline);
      }

      const terminalState = cleanPublicText(chain.terminal_event_state || '');
      if (terminalState) {
        const outcome = append(card, 'section', 'reader-chain-outcome');
        append(outcome, 'h4', '', 'Bottom line');
        append(outcome, 'p', '', terminalState);
      }

      const chainWhy = append(card, 'details', 'reader-how-we-know reader-chain-how-we-know');
      append(chainWhy, 'summary', '', 'Why these findings');
      const chainExplanation = append(chainWhy, 'ul', 'reader-explanation-list');
      chainPlainEnglish(chain, records).forEach(value => append(chainExplanation, 'li', '', value));
      addDeferredEvidence(chainWhy, context, records, 'Sources');

      const gaps = asArray(chain && chain.open_evidence_gaps).map(evidenceGapText).filter(Boolean);
      const openFindingKeys = new Set(branchFindings.map(item => item.key));
      if (gaps.length && ['unresolved', 'unsupported', 'unverified', 'partly-supported', 'pending'].some(key => openFindingKeys.has(key))) {
        const unknown = append(card, 'details', 'reader-chain-open-gaps');
        append(unknown, 'summary', '', 'Open evidence questions');
        const list = append(unknown, 'ul', 'reader-explanation-list');
        gaps.forEach(value => append(list, 'li', '', value));
      }

      const claimsDetail = append(card, 'details', 'reader-chain-claims-detail');
      append(claimsDetail, 'summary', '', `Claim history (${groupEntries.length})`);
      append(claimsDetail, 'p', 'reader-deferred-claims-note', 'Claims and repetitions are shown in chronological order.');

      let claimsHydrated = false;
      claimsDetail.addEventListener('toggle', () => {
        if (!claimsDetail.open || claimsHydrated) return;
        claimsHydrated = true;
        claimsDetail.querySelector('.reader-deferred-claims-note')?.remove();
        const timeline = append(claimsDetail, 'ol', 'reader-chain-timeline');
        groupEntries.forEach(([, groupRecords]) => {
          const main = groupRecords.find(record => record.actor_role === 'ORIGINATOR' || record.relation_type === 'ORIGINATION') || groupRecords[0];
          if (!main) return;
          const adjudication = publicAdjudication(main);
          const item = append(timeline, 'li', `reader-chain-branch finding-${adjudication.key}`);
          const branchHead = append(item, 'div', 'reader-ledger-card-head');
          const branchCopy = append(branchHead, 'div');
          appendLedgerActorKicker(branchCopy, context, main);
          append(branchCopy, 'h4', '', recordProposition(main));
          append(branchHead, 'strong', `reader-claim-status ${adjudication.key}`, adjudication.label);
          const why = append(item, 'details', 'reader-how-we-know reader-branch-how-we-know');
          append(why, 'summary', '', `Why this is ${adjudication.label.toLowerCase()}`);
          const explanation = append(why, 'ul', 'reader-explanation-list');
          howWeKnow(main, adjudication).forEach(value => append(explanation, 'li', '', value));
          addDeferredEvidence(why, context, [main], 'Sources');
          const repeats = groupRecords.filter(record => record !== main && (record.actor_role === 'AMPLIFIER' || ['REPETITION', 'AMPLIFICATION'].includes(record.relation_type)));
          if (repeats.length) {
            const details = append(item, 'details', 'reader-repeated-by');
            append(details, 'summary', '', `Repeated by (${repeats.length})`);
            const list = append(details, 'ul', 'reader-claim-list');
            repeats.forEach(record => {
              const row = append(list, 'li');
              append(row, 'span', '', [cleanPublicText(record.actor || 'Unknown outlet / actor'), statementDate(record)].filter(Boolean).join(' · '));
              append(row, 'small', '', ` — ${publicAdjudication(record).label}`);
            });
            addDeferredEvidence(details, context, repeats, 'Sources');
          }
        });
      });

      cards.push(card);
    });

    [...statusKeys.entries()].sort((a, b) => a[1].localeCompare(b[1])).forEach(([key, label]) => {
      const option = append(status, 'option', '', label);
      option.value = key;
    });

    const resultCount = append(controls, 'p', 'filter-result-count');
    resultCount.setAttribute('aria-live', 'polite');

    const draw = () => {
      const query = search.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach(card => {
        const findings = new Set((card.dataset.readerFindings || '').split(/\s+/).filter(Boolean));
        const hidden = Boolean(
          (query && !card.dataset.readerSearch.includes(query)) ||
          (status.value && !findings.has(status.value))
        );
        card.hidden = hidden;
        if (!hidden) visible += 1;
      });
      resultCount.textContent = `${visible} of ${cards.length} chains shown`;
    };

    search.addEventListener('input', draw);
    status.addEventListener('change', draw);
    draw();

    if (requestedCaseId) {
      const selectedCard = cards.find(card => card.dataset.readerCaseId === requestedCaseId);
      if (!selectedCard) throw new Error(`Requested Lie Ledger case was not found: ${requestedCaseId}`);
      article.classList.add('guide-lie-ledger-dossier');
      article.dataset.dossierCase = requestedCaseId;
      const selectedTitle = text(selectedCard.querySelector('.reader-ledger-card-head h3')?.textContent) || 'Claim record';
      const dossierHeading = header.querySelector('h1');
      if (dossierHeading) dossierHeading.textContent = selectedTitle;
      prependDossierBreadcrumb(article, 'evidence.information', 'Lie Ledger', selectedTitle);
      controls.hidden = true;
      resultCount.hidden = true;
      cards.forEach(card => { card.hidden = card !== selectedCard; });
      selectedCard.classList.add('guide-dossier-record');

      const claimTarget = selectedCard.querySelector('.reader-chain-baseline, .reader-ledger-card-head');
      const findingTarget = selectedCard.querySelector('.reader-chain-outcome, .reader-ledger-single-actions, .reader-ledger-card-head');
      const evidenceTarget = selectedCard.querySelector('.reader-chain-how-we-know, .reader-how-we-know');
      const developmentTarget = selectedCard.querySelector('.reader-chain-claims-detail');
      insertGuideAnchor(claimTarget, 'claim');
      insertGuideAnchor(findingTarget, 'finding');
      insertGuideAnchor(evidenceTarget, 'evidence');
      insertGuideAnchor(developmentTarget, 'development');
    }

    const footerLinks = append(article, 'nav', 'reader-ledger-footer-links');
    if (requestedCaseId) insertGuideAnchor(footerLinks, 'related-material');
    footerLinks.setAttribute('aria-label', 'Lie Ledger related pages');
    const forensicLink = append(footerLinks, 'a', 'inline-route-link', 'Open Web of Lies');
    forensicLink.href = base.routeHref('evidence.web_of_lies');
    const link = append(footerLinks, 'a', 'inline-route-link', 'How we check the evidence');
    link.href = base.routeHref('evidence.method');
  }

  function dedupeWeapons(article) {
    const headings = ['Related equipment losses', 'Aircraft loss cross-check'];
    let anchor = null;
    headings.forEach(title => {
      const section = findSection(article, title);
      if (section) { if (!anchor) anchor = section; else section.remove(); }
    });
    if (anchor) {
      const replacement = el(article.ownerDocument, 'section', 'content-section reader-crosslink-section');
      append(replacement, 'h2', '', 'Equipment losses and aircraft incidents');
      append(replacement, 'p', '', 'The complete equipment-loss and aviation incident record is kept in one place so the same losses are not repeated on multiple pages.');
      const link = append(replacement, 'a', 'inline-route-link', 'Open Casualties & Losses');
      link.href = base.routeHref('military.losses');
      anchor.replaceWith(replacement);
    }
  }

  function dedupeEconomy(article) {
    const forecast = findSection(article, '2026 growth forecasts');
    // Preserve the original forecast/economic baseline until an independently
    // qualified replacement has achieved data, method and responsive parity.
    // An additional [data-economic-viz] is not evidence of replacement parity.
    if (forecast) forecast.dataset.retainedForecastBaseline = 'true';
    const corridors = findSection(article, 'Strategic transport corridors');
    if (corridors) {
      const replacement = el(article.ownerDocument, 'section', 'content-section reader-crosslink-section');
      append(replacement, 'h2', '', 'Transport alternatives');
      append(replacement, 'p', '', 'The route network is maintained on Shipping & Trade. This page focuses on the economic effects and comparable forecast record.');
      const link = append(replacement, 'a', 'inline-route-link', 'Open Shipping & Trade routes');
      link.href = base.routeHref('hormuz.shipping');
      corridors.replaceWith(replacement);
    }
  }

  function simplifyObjectives(article) {
    setPageIntro(article, 'This page compares what each side originally said it wanted with what the evidence shows it has achieved so far. Later narrower goals do not erase the result against the original goal.');
    const method = collapseSection(article, 'Objective benchmarks', 'How objective outcomes are labeled');
    if (method) article.append(method);
  }

  function simplifyPositionChanges(article) {
    setPageIntro(article, 'This page shows what an actor said earlier, what happened next, and what it later said or did. A change is called a walkback only when the record supports a real retreat from the earlier position.');
    const scope = [...article.querySelectorAll(':scope > aside.scope-note')].find(node => /walkback.*(?:analytical classification|means here)/i.test(node.textContent || ''));
    if (scope) {
      const details = el(article.ownerDocument, 'details', 'secondary-context reader-method-detail');
      append(details, 'summary', '', 'How we use “walkback”');
      [...scope.children].forEach(child => { if (child.tagName !== 'STRONG') details.append(child); });
      scope.replaceWith(details);
    }
  }

  function simplifyIranMessaging(article) {
    setPageIntro(article, 'This page compares Iran’s earlier statements with what later happened and what Iranian officials then said or did.');
    const scope = [...article.querySelectorAll(':scope > aside.scope-note')].find(node => /threat.*trigger.*outcome/i.test(node.textContent || ''));
    if (scope) {
      const details = el(article.ownerDocument, 'details', 'secondary-context reader-method-detail');
      append(details, 'summary', '', 'How threats are evaluated');
      [...scope.children].forEach(child => { if (child.tagName !== 'STRONG') details.append(child); });
      scope.replaceWith(details);
    }
  }

  function simplifyHormuz(article) {
    setPageIntro(article, 'How pressure on shipping, oil, finance, and commercial risk shapes the wider war economy.');
  }

  function simplifyMou(article) {
    article.querySelectorAll('[data-agreement-balance], .agreement-balance-matrix').forEach(node => node.remove());
    const explorer = findSection(article, 'Read the agreement clause by clause');
    if (explorer) {
      const note = explorer.querySelector('.section-note');
      if (note) note.textContent = 'Open the clauses when you want the agreement detail and supporting sources.';
    }
  }

  function simplifyLosses(article) {
    const duplicateCharts = findSection(article, 'Losses by status and type');
    if (duplicateCharts && article.querySelector('[data-loss-comparison]')) duplicateCharts.remove();
    const comparison = article.querySelector('[data-loss-comparison] .section-note');
    if (comparison) comparison.textContent = 'These summaries count loss records by side and type. Open a category to see the records that make up the count. Unknown quantities remain unknown.';
  }

  function applyReaderLayer(rootElement, options, context) {
    const article = rootElement.querySelector('.public-page');
    if (!article) return;
    const routeKey = context.route.key;
    article.dataset.readerLayer = VERSION;
    enforcePublicBoundary(article, routeKey);
    if (routeKey === 'start.overview') simplifyOverview(article);
    if (routeKey === 'military.campaigns') buildCampaignDrilldown(article, context);
    if (routeKey === 'military.facilities') buildFacilityDashboard(article, context);
    if (routeKey === 'military.weapons') dedupeWeapons(article);
    if (routeKey === 'military.losses') simplifyLosses(article);
    if (routeKey === 'hormuz.overview') simplifyHormuz(article);
    if (routeKey === 'hormuz.economy') dedupeEconomy(article);
    if (routeKey === 'talks.mou') simplifyMou(article);
    if (routeKey === 'objectives.outcomes') simplifyObjectives(article);
    if (routeKey === 'objectives.positions') simplifyPositionChanges(article);
    if (routeKey === 'objectives.iran') simplifyIranMessaging(article);
    if (routeKey === 'evidence.information') rebuildLieLedger(article, context);
    article.querySelectorAll('.evidence-role-guide, .technical-record-metadata').forEach(node => node.remove());
  }

  function projectShell(rootElement, context) {
    if (!rootElement || !context || !context.route) throw new Error('Reader support requires a staged shell and route context.');
    applyReaderLayer(rootElement, {}, context);
    return rootElement;
  }

  const api = Object.freeze({
    READER_SUPPORT_VERSION: VERSION,
    projectShell,
    readerFacilityStatus: facilityStatus,
    readerPublicAdjudication: publicAdjudication,
    readerIntentReviewNote: intentReviewNote
  });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AtlasPublicReaderSupport = api;
}(typeof globalThis !== 'undefined' ? globalThis : this));
