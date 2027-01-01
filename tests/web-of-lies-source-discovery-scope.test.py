#!/usr/bin/env python3
"""Regression guard for the active 2026 Iran-war source-discovery boundary."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GOV = json.loads((ROOT / "config/web-of-lies-governance.json").read_text(encoding="utf-8"))
DOSSIER = json.loads((ROOT / "data/web-of-lies/source-dossiers.json").read_text(encoding="utf-8"))

scope = GOV["source_discovery_scope"]

authority = GOV["authority"]
exclusive = authority["exclusive_wol_authority"]
assert exclusive["incident_qualification"] is True
assert exclusive["behavior_metrics"] is True
assert exclusive["source_awards"] is True
assert exclusive["hall_of_shame_qualification_and_ranking"] is True
assert exclusive["direct_verdicts_and_appellations"] is True
assert exclusive["external_lane_may_grant_or_deny_wol_outcome"] is False
assert "No external Atlas lane may grant, deny, suppress, override, or require" in exclusive["rule"]
assert "storage/authority boundary, not a veto" in authority["canonical_non_overwrite_rule"]

media_review = GOV["osint_collection"]["media_analysis_review"]
assert media_review["wol_evidence_gate_required_before_adverse_scoring"] is True
assert media_review["upstream_promotion_is_separate_from_wol_scoring"] is True
assert "cannot grant, deny, delay, or override" in media_review["rule"]
assert "upstream_adjudication_required_before_adverse_scoring" not in media_review

contract = (ROOT / GOV["controlling_contract"]).read_text(encoding="utf-8")
assert "WOL may promote it" in contract
assert "without waiting for Claims" in contract
assert "No external Atlas lane may grant, deny, suppress, override, or" in contract
assert scope["conflict_scope"] == "IRAN_WAR_2026"
assert scope["out_of_conflict_research_must_not_be_retained_in_active_corpus"] is True
assert scope["qualification_receipts_required"] is True
assert set(scope["materiality_qualification_bases"]) == {
    "LARGE_DIRECT_AUDIENCE",
    "DOCUMENTED_DOWNSTREAM_AMPLIFICATION",
}
assert scope["arbitrary_numeric_follower_threshold_forbidden"] is True
assert "receipt-backed propagation evidence" in scope["amplifier_behavior_rule"]
assert "amplifier's own source behavior" in scope["amplifier_behavior_rule"]
assert "SELF_AMPLIFICATION" in scope["self_amplification_rule"]
assert "Five or more distinct upstream" in scope["network_pattern_rule"]
assert "ten or more" in scope["network_pattern_rule"]
assert "Network membership alone proves nothing" in scope["no_guilt_by_network_rule"]
assert "node's own qualifying publication conduct" in scope["network_assisted_bullshitter_rule"]
assert scope["megaphone_roster_is_not_award_inheritance"] is True
assert scope["megaphone_cross_awardee_overlap_is_graph_signal"] is True
assert scope["bot_and_country_markers_require_receipts"] is True

bullshitter = GOV["source_awards"]["BULLSHITTER"]
assert bullshitter["self_amplification_counts_as_amplifier_role"] is True
assert bullshitter["qualification_semantics"] == "CUMULATIVE_DISTINCT_QUALIFYING_INCIDENTS"
assert "window_days" not in bullshitter
assert "SELF_AMPLIFICATION" in bullshitter["self_amplification_rule"]
network_award = bullshitter["network_assisted_qualification"]
assert network_award["enabled"] is True
assert network_award["minimum_distinct_upstream_wol_nodes"] == 5
assert network_award["minimum_qualifying_amplification_incidents"] == 6
assert "No time window applies" in network_award["rule"]
assert "window_days" not in network_award
assert network_award["high_density_hub_threshold_distinct_upstream_wol_nodes"] == 10
assert network_award["distinct_upstream_count_excludes_self"] is True
assert network_award["requires_receipt_backed_propagation_edges"] is True
assert network_award["requires_amplifier_publication_conduct"] is True
assert network_award["network_position_alone_does_not_award"] is True
assert network_award["follows_mentions_interactions_do_not_count"] is True
assert network_award["neutral_attributed_reporting_does_not_count"] is True
assert "SYSTEMATIC_BULLSHIT_AMPLIFIER" in GOV["source_behavior_classes"]
assert "SYSTEMATIC_BULLSHIT_AMPLIFIER" in GOV["hall_of_shame"]["hall_of_shame_classes"]

# Audience/reach can select a material source for review; it cannot improve or
# worsen truth, deception, Bullshitter qualification, or Hall rank.
prohibited = set(GOV["hall_of_shame"]["prohibited_ranking_inputs"])
assert "follower_count" in prohibited
assert "subscriber_count" in prohibited
assert "raw_impressions" in prohibited
reach_rule = scope["reach_is_intake_only"]
assert "source-selection materiality" in reach_rule
assert "must not determine truth" in reach_rule
assert "Bullshitter qualification" in reach_rule
assert "Hall-of-Shame score" in reach_rule

profiles = {row["source_id"]: row for row in DOSSIER["source_profiles"]}
incidents = DOSSIER.get("source_behavior_incidents") or []
leads = {row["lead_id"]: row for row in DOSSIER.get("research_leads") or []}

removed_source_ids = {
    "WOL-SRC-GP-PRESSS",
    "WOL-SRC-TACTICAL-TRIBUNE",
    "WOL-SRC-PSYWAR-BUREAU",
    "WOL-SRC-KASHMIR-ENGLISH",
    "WOL-SRC-IRONCLAD-NAVCOM24",
    "WOL-SRC-ZACH-FOR-THE-PEOPLE-FB",
    "WOL-SRC-EL-MARQUES-XD-FB",
}
removed_lead_ids = {
    "LEAD-GP-PRESSS",
    "LEAD-TACTICAL-TRIBUNE",
    "LEAD-PSYWAR-BUREAU",
    "LEAD-KASHMIR-ENGLISH",
    "LEAD-IRONCLAD-NAVCOM24",
    "LEAD-ZACH-FOR-THE-PEOPLE",
    "LEAD-EL-MARQUES-XD",
}
assert not (removed_source_ids & profiles.keys())
assert not (removed_lead_ids & leads.keys())
assert not any(row["source_id"] in removed_source_ids for row in incidents)

expected = {
    "WOL-SRC-RKM-RKMTIMES": "LARGE_DIRECT_AUDIENCE",
    "WOL-SRC-WMX-MEDIA": "LARGE_DIRECT_AUDIENCE",
    "WOL-SRC-ZARDSI": "DOCUMENTED_DOWNSTREAM_AMPLIFICATION",
}
for source_id, basis in expected.items():
    row = profiles[source_id]
    qualification = row["scope_qualification"]
    assert qualification["conflict_scope"] == "IRAN_WAR_2026"
    assert qualification["active_scope"] is True
    assert qualification["qualifying_basis"] == basis
    receipts = qualification["qualification_receipts"]
    assert receipts
    assert all(receipt["source_url"].startswith("https://") for receipt in receipts)
    assert all(receipt["evidence_type"] for receipt in receipts)
    assert all(receipt["evidence_value"] for receipt in receipts)

# The amplification path must be evidence-bearing, not a magic transfer of guilt.
zard = profiles["WOL-SRC-ZARDSI"]["scope_qualification"]
assert any(r["evidence_type"] in {"AMPLIFICATION_CHAIN", "AMPLIFICATION_NETWORK"} for r in zard["qualification_receipts"])
assert all("coordination" not in r.get("evidence_value", "").lower() for r in zard["qualification_receipts"])

# Owner-directed Facebook accounts: recorded by their own publications, with no
# reach claim, no award and no invented propagation edge.
owner_directed = {
    "WOL-SRC-EUGENE-CHINEMEREM-UGURU": {
        "WOL-BS-UGURU-UAE-APOLOGY-20261221",
        "WOL-BS-UGURU-SUICIDE-DEATHS-MISSILES-20261226",
    },
    "WOL-SRC-ZAHARADEEN-SULEIMAN": {
        "WOL-BS-SULEIMAN-KUWAIT-PATRIOT-DESTROYED-20261222",
    },
}
for source_id, expected_incidents in owner_directed.items():
    row = profiles[source_id]
    assert "scope_qualification" not in row
    assert "directed its inclusion" in row["identity_context"]
    assert row["country_region"] is None
    own = [item for item in incidents if item["source_id"] == source_id]
    assert {item["incident_id"] for item in own} == expected_incidents
    assert len(own) < 6
    for item in own:
        assert item["public_receipts"][0]["url"].startswith(row["platform_accounts"][0]["url"] + "/posts/")
        assert len(item["public_receipts"]) >= 2
        assert item["evidentiary_support_review"]["supporting_evidence_found"] is False
    assert not any(
        source_id in (edge.get("amplifier_id"), edge.get("amplifier_source_id"), edge.get("bullshitter_source_id"))
        for edge in DOSSIER.get("amplification_observations") or []
    )

print(
    "web-of-lies source discovery scope: PASS "
    "conflict=IRAN_WAR_2026 retained_material_discoveries=3 "
    "off_scope_sources_removed=7 megaphones=propagation_and_source_behavior dual_roles=self_amplification"
)
