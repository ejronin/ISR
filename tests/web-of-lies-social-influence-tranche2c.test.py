#!/usr/bin/env python3
"""Regression coverage for source-agnostic claim-construction review."""
from __future__ import annotations

import copy
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import build_web_of_lies as wol  # noqa: E402
import build_web_of_lies_discovery_queue as discovery_builder  # noqa: E402
import build_web_of_lies_forensic_input as aggregator  # noqa: E402
import web_of_lies_network as network  # noqa: E402

canonical = json.loads((ROOT / wol.CANONICAL).read_text(encoding="utf-8"))
governance = json.loads((ROOT / wol.GOVERNANCE).read_text(encoding="utf-8"))
assembled = aggregator.build_forensic_input(ROOT)
derived = wol.build_registry(canonical, assembled, governance)
queue = discovery_builder.build_queue(ROOT)
discovery_builder.validate(ROOT, queue)

items = {row["discovery_id"]: row for row in queue["items"]}
leads = {row["lead_id"]: row for row in derived["research_leads"]}
profiles = {row["source_id"]: row for row in derived["source_profiles"]}
behavior_incidents = {
    row["incident_id"]: row for row in derived["source_behavior_incidents"]
}

media_rule = governance["osint_collection"]["media_analysis_review"]
assert media_rule["factual_substrate_is_not_inferential_validation"] is True
assert media_rule["accurate_number_does_not_validate_causal_bridge"] is True
assert media_rule["accurate_quote_does_not_validate_motive_or_control_inference"] is True
assert media_rule["wol_evidence_gate_required_before_adverse_scoring"] is True
assert media_rule["upstream_promotion_is_separate_from_wol_scoring"] is True
assert "upstream_adjudication_required_before_adverse_scoring" not in media_rule
assert "cannot grant, deny, delay, or override" in media_rule["rule"]

# Lim: supported shipping substrate does not automatically validate his causal
# bridge from "more bombs, fewer ships" to U.S. strikes producing the shutdown.
lim = items["WOL-DISC-LIM-TEAN-HORMUZ-MORE-BOMBS-FEWER-SHIPS-20260720"]
assert lim["content_body_evidence"]["medium"] == "TEXT_PUBLICATION"
assert lim["content_body_evidence"]["capture_status"] == "FULL_TEXT_CAPTURED"
assert lim["analysis_decomposition"]["factual_substrate"][0]["evidence_status"] == "PUBLICLY_SUPPORTED"
lim_bridge = lim["analysis_decomposition"]["inferential_bridges"][0]
assert lim_bridge["bridge_type"] == "CAUSAL_ATTRIBUTION"
assert lim_bridge["review_status"] == "UPSTREAM_REVIEW_REQUIRED"
assert "Iranian attacks" in " ".join(lim_bridge["competing_explanations"])
assert leads["LEAD-LIM-TEAN"]["current_disposition"] in {
    "MATERIAL_WOL_HISTORY_FOUND", "UPSTREAM_REVIEW_REQUIRED", "ACTIVE_PATTERN_REVIEW"
}
if leads["LEAD-LIM-TEAN"]["current_disposition"] in {
    "MATERIAL_WOL_HISTORY_FOUND", "ACTIVE_PATTERN_REVIEW"
}:
    lim_native = behavior_incidents["WOL-BS-LIM-TEAN-HORMUZ-CAUSALITY-20260720"]
    assert lim_native["evidentiary_support_review"]["status"] == "NO_SUPPORT_FOUND_AFTER_DOCUMENTED_SEARCH"
    assert lim_bridge["review_status"] == "UPSTREAM_REVIEW_REQUIRED"

# Ethan: the quoted visible-damage premise is separate from the exact two-
# missile attribution and the extrapolation to remaining strike capacity.
ethan = items["WOL-DISC-ETHAN-LEVINS-TWO-MISSILES-ALL-DAMAGE-20260322"]
assert ethan["content_body_evidence"]["capture_status"] == "FULL_TEXT_CAPTURED"
bridge_types = {
    row["bridge_type"] for row in ethan["analysis_decomposition"]["inferential_bridges"]
}
assert {"CAUSAL_ATTRIBUTION", "GENERALIZATION"} <= bridge_types
assert all(
    row["review_status"] == "UPSTREAM_REVIEW_REQUIRED"
    for row in ethan["analysis_decomposition"]["inferential_bridges"]
)

# Video title/description is sufficient to seed a proposition but not to infer
# the spoken narrative. All current Valenti video discoveries remain body-gated.
valenti_ids = {
    "WOL-DISC-VALENTI-31M-SOLDIERS-20260917",
    "WOL-DISC-VALENTI-US-BASES-COMPLETELY-DESTROYED-20260917",
    "WOL-DISC-VALENTI-US-CASUALTY-COVERUP-20260721",
    "WOL-DISC-VALENTI-US-MILITARY-ALLOWED-IRAN-MISSILES-20260727",
}
for discovery_id in valenti_ids:
    row = items[discovery_id]
    assert row["content_body_evidence"]["medium"] == "AUDIO_VIDEO"
    assert row["content_body_evidence"]["capture_status"] == "TITLE_DESCRIPTION_ONLY"
    assert row["content_body_evidence"]["transcript_receipts"] == []
    assert row["content_body_evidence"]["body_claims"] == []
    assert "analysis_decomposition" not in row

# Fail closed: nobody can later attach a narrative inference to title-only video
# evidence without adding transcript/timestamp body evidence.
bad = copy.deepcopy(items["WOL-DISC-VALENTI-US-CASUALTY-COVERUP-20260721"])
bad["analysis_decomposition"] = {
    "factual_substrate": [],
    "inferential_bridges": [{
        "statement": "invented bridge",
        "bridge_type": "OTHER",
        "review_status": "UPSTREAM_REVIEW_REQUIRED",
        "evidentiary_issue": "test",
        "competing_explanations": [],
    }],
    "conclusions": [],
    "decomposition_note": "test",
}
try:
    discovery_builder.validate_native_discovery_content(bad)
except ValueError as exc:
    assert "title/description only" in str(exc)
else:
    raise AssertionError("title-only video narrative decomposition was accepted")

# Conversely, a video can become body-reviewable only after transcript/timestamp
# evidence and at least one body-level claim are present.
good = copy.deepcopy(bad)
good["content_body_evidence"] = {
    "medium": "AUDIO_VIDEO",
    "capture_status": "PARTIAL_TRANSCRIPT_CAPTURED",
    "capture_scope": "test transcript segment",
    "transcript_receipts": [{
        "receipt_id": "TEST-TRANSCRIPT",
        "url": "https://example.test/transcript",
        "provenance_status": "SECONDARY_PRESERVATION",
        "transcript_type": "THIRD_PARTY_TRANSCRIPT",
        "language": "en",
        "timestamp_start": "00:10:00",
        "timestamp_end": "00:12:00",
        "scope_note": "test only",
    }],
    "body_claims": [{
        "body_claim_id": "TEST-BODY-CLAIM",
        "statement_identity": "test",
        "speaker": "test",
        "timestamp_start": "00:10:00",
        "timestamp_end": "00:12:00",
        "evidence_scope": "test",
    }],
}
discovery_builder.validate_native_discovery_content(good)

# Canonical lineage uses the same rule after family assignment. An unresolved
# bridge may be preserved, but it cannot become an adverse behavior finding.
canonical_probe = {
    "event_id": "TEST-CANONICAL-INFERENCE",
    "canonical_claim_refs": ["TEST-CLAIM"],
    "behavior_findings": [],
    "content_body_evidence": {
        "medium": "TEXT_PUBLICATION",
        "capture_status": "FULL_TEXT_CAPTURED",
        "capture_scope": "test",
        "transcript_receipts": [],
        "body_claims": [{
            "body_claim_id": "TEST-BODY",
            "statement_identity": "test",
            "speaker": "test",
            "timestamp_start": None,
            "timestamp_end": None,
            "evidence_scope": "test",
        }],
    },
    "analysis_decomposition": {
        "factual_substrate": [{
            "statement": "supported premise",
            "evidence_status": "PUBLICLY_SUPPORTED",
            "evidence_note": "test",
            "evidence_receipt_ids": [],
        }],
        "inferential_bridges": [{
            "statement": "unresolved causal bridge",
            "bridge_type": "CAUSAL_ATTRIBUTION",
            "review_status": "UPSTREAM_REVIEW_REQUIRED",
            "evidentiary_issue": "test",
            "competing_explanations": [],
        }],
        "conclusions": [],
        "presentation": [],
        "decomposition_note": "test",
    },
}
network._validate_claim_construction(canonical_probe, governance)

bad_canonical = copy.deepcopy(canonical_probe)
bad_canonical["behavior_findings"] = ["NARRATIVE_MUTATION"]
try:
    network._validate_claim_construction(bad_canonical, governance)
except ValueError as exc:
    assert "cannot score adverse behavior" in str(exc)
else:
    raise AssertionError("unresolved inference was allowed to create adverse behavior")

bad_video_lineage = copy.deepcopy(canonical_probe)
bad_video_lineage["content_body_evidence"] = {
    "medium": "AUDIO_VIDEO",
    "capture_status": "TITLE_DESCRIPTION_ONLY",
    "capture_scope": "title only",
    "transcript_receipts": [],
    "body_claims": [],
}
try:
    network._validate_claim_construction(bad_video_lineage, governance)
except ValueError as exc:
    assert "title/description only" in str(exc)
else:
    raise AssertionError("canonical video inference from title-only evidence was accepted")

# Valenti's long-form review queue tracks videos that need body capture rather
# than treating nuclear/ground-invasion titles as complete narrative evidence.
valenti_lead = leads["LEAD-VALENTI-VIDEOS"]
body_queue = valenti_lead["body_capture_queue"]
assert len(body_queue) >= 5
assert all(row["capture_status"] == "TITLE_DESCRIPTION_ONLY" for row in body_queue)
assert all("TRANSCRIPT" in row["required_next_evidence"] for row in body_queue)
assert any(row["url"].endswith("ESojA5kxiFY") for row in body_queue)
assert any(row["url"].endswith("0ZArFpj6zyA") for row in body_queue)
assert any(row["url"].endswith("OzH543I4fZQ") for row in body_queue)
assert any(row["url"].endswith("nqdb4mLOCEM") for row in body_queue)
assert valenti_lead["current_disposition"] == "MATERIAL_WOL_HISTORY_FOUND"
assert valenti_lead["review_progress"]["promoted_incident_count"] == 24

# Sep. 30 follow-up: strengthen the existing Saudi/U.K. false-flag record with
# the later RAF Fairford evidence. Event identity is resolved to Fairford from
# timing/context; the later U.K. assessment strengthens the same claim record
# and must never create a duplicate Valenti incident or increment the count.
native = json.loads((ROOT / "data/web-of-lies/native-discoveries.json").read_text(encoding="utf-8"))
native_items = {row["discovery_id"]: row for row in native["items"]}
uk_false_flag = native_items["WOL-DISC-VALENTI-SAUDI-UK-FALSE-FLAG-20260929"]
assert uk_false_flag["review_target"] == "INFORMATION_CLAIMS_AND_FORENSIC_ADJUDICATION"
assert "treats RAF Fairford as the referenced event" in uk_false_flag["attribution_scope"]
assert "second incident" in uk_false_flag["downstream_note"]
assert uk_false_flag["content_body_evidence"]["capture_status"] == "TITLE_DESCRIPTION_ONLY"
assert uk_false_flag["content_body_evidence"]["body_claims"] == []
assert "RAF Fairford event identity" in uk_false_flag["content_body_evidence"]["capture_scope"]
assert len(uk_false_flag["comparison_sources"]) >= 5
assert "strong indications" in uk_false_flag["comparison_sources"][0]["finding"]
comparison_urls = {row["url"] for row in uk_false_flag["comparison_sources"]}
assert "https://www.reuters.com/world/uk/uk-police-make-further-arrest-relation-suspected-airbase-plot-2026-10-06/" in comparison_urls
assert "https://www.reuters.com/world/uk/iran-drone-plot-fears-led-us-remove-bombers-uk-base-us-officials-say-2026-10-06/" in comparison_urls
assert "do not create a second incident" in uk_false_flag["downstream_note"]
assert "Iranian state direction remains unresolved" in uk_false_flag["downstream_note"]
assert valenti_lead["review_progress"]["promoted_incident_count"] == 24
fairford_queue = next(
    row for row in body_queue
    if row["research_item_id"] == "VALENTI-BODY-DOOMSDAY-SAUDI-UK-FALSE-FLAG-202609"
)
assert fairford_queue["current_comparison_status"] == (
    "RAF_FAIRFORD_EVENT_IDENTITY_RESOLVED; "
    "SEP30_UK_OFFICIAL_ASSESSMENT_POINTS_TO_IRAN_NOT_SAUDI_ARABIA; "
    "EXISTING_CLAIM_STRENGTHENED_NO_NEW_INCIDENT_OR_COUNT_CHANGE"
)
assert "ADDITIONAL_BODY_LEVEL_PROPOSITION" in fairford_queue["required_next_evidence"]
assert valenti_lead["latest_channel_freshness_check"]["main_video_latest"]["video_id"] == "DcmYGpfRybU"
assert valenti_lead["latest_channel_freshness_check"]["livestream_latest"]["video_id"] == "Et0yzV1yYDA"
assert valenti_lead["review_progress"]["corpus_completion_claim"] == "PRIOR_CORPUS_COMPLETE_THROUGH_2026-09-24_POSTCHECKPOINT_YOUTUBE_REVIEW_OPEN"
assert valenti_lead["review_progress"]["resolved_nonincident_count"] == 22

# New Sep. 24-29 YouTube source evidence reopens only the targeted body-review lane.
postcheck = valenti_lead["post_checkpoint_youtube_sweep"]
assert postcheck["disposition"] == "TARGETED_REOPEN_NEW_SOURCE_EVIDENCE"
assert postcheck["promoted_incident_count_before_review"] == 24
assert postcheck["count_change_authorized"] is False
postcheck_ids = {row["research_item_id"] for row in postcheck["items"]}
for new_id in (
    "VALENTI-BODY-DOOMSDAY-SAUDI-UK-FALSE-FLAG-202609",
    "VALENTI-BODY-WW3-FREE-SPEECH-LIVESTREAM-20260929",
    "VALENTI-BODY-SAUDI-MECCA-FALSE-FLAG-LIVESTREAM-202609",
    "VALENTI-BODY-CUBA-INVASION-IMMINENT-202609",
):
    assert new_id in postcheck_ids
    row = next(item for item in body_queue if item["research_item_id"] == new_id)
    assert row["capture_status"] == "TITLE_DESCRIPTION_ONLY"
    assert "TRANSCRIPT" in row["required_next_evidence"]
assert valenti_lead["review_progress"]["status"] == "TARGETED_REOPEN_NEW_YOUTUBE_EVIDENCE_2026-09-29"
assert valenti_lead["review_progress"]["promoted_incident_count"] == 24
assert valenti_lead["review_completion"]["status"] == "PRIOR_CHECKPOINT_COMPLETE_TARGETED_REOPEN_ACTIVE"
resolved_nonincidents = {
    row["review_id"]: row
    for row in valenti_lead["resolved_nonincident_reviews"]
}
for resolved_id in (
    "VALENTI-NONINCIDENT-PILOT-7000FT-202609",
    "VALENTI-NONINCIDENT-G7-NUKED-SELLERS-202606",
    "VALENTI-NONINCIDENT-KHAMENEI-ASSASSINATION-20260302",
    "VALENTI-NONINCIDENT-MAY5-CHILDREN-NUKE-20260505",
    "VALENTI-NONINCIDENT-IRAN-WAR-2029",
    "VALENTI-NONINCIDENT-LINCOLN-JUMPING-SHIP",
    "VALENTI-NONINCIDENT-JUL27-ALLOWS-MISSILES",
    "VALENTI-NONINCIDENT-EUROPE-BASE-THREAT-202608",
    "VALENTI-NONINCIDENT-GENERALS-TURN-AGAINST-EXTENSION-202608",
    "VALENTI-NONINCIDENT-CATERING-DECOY-SAM-GOLF-202608",
    "VALENTI-NONINCIDENT-HOUTHI-MECCA-DRONE-CLAIM-202609",
    "VALENTI-NONINCIDENT-LARGEST-ATTACK-WARSHIPS-BASES-202609",
):
    assert resolved_id in resolved_nonincidents
    assert resolved_nonincidents[resolved_id]["disposition"].startswith("NOT_PROMOTED")
assert len(valenti_lead["review_progress"]["currently_preserved_unscored_candidates"]) >= 9
candidate_status = {
    row["research_item_id"]: row["status"]
    for row in valenti_lead["review_progress"]["currently_preserved_unscored_candidates"]
}
assert candidate_status["VALENTI-CANDIDATE-US-BASES-COMPLETELY-DESTROYED-20260917"] == "EXCLUDED_PENDING_NEW_EVIDENCE"
assert candidate_status["VALENTI-CANDIDATE-US-CASUALTY-COVERUP-20260721"] == "RESOLVED_NOT_PROMOTED_CONTEMPORANEOUS_WITHHOLDING_SUBSTRATE"
assert candidate_status["VALENTI-CANDIDATE-ALLOWS-MISSILES-20260727"] == "EXCLUDED_PENDING_NEW_EVIDENCE"
for promoted_candidate in (
    "VALENTI-CANDIDATE-NEGOTIATING-TEAM-ASSASSINATION-2026",
    "VALENTI-CANDIDATE-KEY-WEST-FALSE-FLAG-2026",
    "VALENTI-CANDIDATE-ONE-TRILLION-SURRENDER-2026",
    "VALENTI-CANDIDATE-GROUND-INVASION-2026",
    "VALENTI-CANDIDATE-CUBA-IRAN-SIMULTANEOUS-2026",
    "VALENTI-CANDIDATE-NUKE-ASK-20260421",
):
    assert candidate_status[promoted_candidate] == "PROMOTED_WOL_INCIDENT"
assert candidate_status["VALENTI-CANDIDATE-ISRAEL-TERMINATES-MOU-202606"] == "PROMOTED_WOL_INCIDENT_DEDUPLICATED_INFORMATION_EVENT"
assert valenti_lead["solicitation_review"]["fundraiser_destination_status"] == "NOT_INDEPENDENTLY_LOCATED_IN_REVIEWED_PUBLIC_LINKS"
assert "not proof" in valenti_lead["solicitation_review"]["inference_limit"]
assert valenti_lead["solicitation_review"]["patreon_scale_observation"]["displayed_member_count_approx"] == 2200
assert valenti_lead["solicitation_review"]["patreon_scale_observation"]["gross_ceiling_if_all_displayed_members_paid_usd_per_month"] == 11000

valenti_profile = profiles["WOL-SRC-VALENTI-VIDEOS"]
assert set(valenti_profile["behavior_classes"]) == {"MONETIZED_INFLUENCER", "NEWS_GRIFT"}
assert {row["role_code"] for row in valenti_profile["claimed_roles"]} == {"HISTORIAN"}
historian_role = next(row for row in valenti_profile["claimed_roles"] if row["role_code"] == "HISTORIAN")
assert len(historian_role["public_receipts"]) >= 2
assert any("valentivideos.com" in row["url"] for row in historian_role["public_receipts"])
assert len(valenti_lead["direct_receipt_upgrade_queue"]) >= 3
direct_upgrade_status = {
    row["research_item_id"]: row["status"]
    for row in valenti_lead["direct_receipt_upgrade_queue"]
}
assert direct_upgrade_status["VALENTI-DIRECT-ID-UN-NUKING-20260923"] == "DIRECT_WATCH_ID_NOT_YET_RECOVERED"
assert direct_upgrade_status["VALENTI-DIRECT-ID-CHINA-NUCLEAR-WAR-20260922"] == "DIRECT_WATCH_ID_NOT_YET_RECOVERED"
assert direct_upgrade_status["VALENTI-DIRECT-BODY-E6B-NUCLEAR-202609"] == "ORIGINAL_ID_RECOVERED_PAGE_BODY_NOT_MACHINE_RECOVERED"
assert valenti_lead["historian_role_review"]["self_claim_status"] == "PUBLICLY_VERIFIED"
assert len(valenti_lead["historian_role_review"]["project_owner_reported_body_claims"]) == 3
assert valenti_lead["historian_role_review"]["status"] == "QUALIFYING_PATTERN_ESTABLISHED"
assert all(
    row["capture_status"] == "PROJECT_OWNER_DIRECT_RECALL_NOT_YET_SOURCE_RECOVERED"
    for row in valenti_lead["historian_role_review"]["project_owner_reported_body_claims"]
)
assert all(
    row["final_pass_status"] == "EXCLUDED_FROM_FINAL_COUNT_SOURCE_NOT_RECOVERED"
    for row in valenti_lead["historian_role_review"]["project_owner_reported_body_claims"]
)
historian_targets = {
    row["research_item_id"]: row
    for row in valenti_lead["historian_role_review"]["targeted_source_recovery_candidates"]
}
assert set(historian_targets) == {
    "VALENTI-HISTORY-FOREVER-WAR-202607",
    "VALENTI-HISTORY-VALENTIFIED-HISTORY-SERIES-202607",
    "VALENTI-HISTORY-GERMANS-FASCISM-20250708",
}
assert historian_targets["VALENTI-HISTORY-FOREVER-WAR-202607"]["discovery_status"] == "SOURCE_RECOVERED_ADJUDICATED"
assert historian_targets["VALENTI-HISTORY-FOREVER-WAR-202607"]["direct_video_id"] == "a3BBuM0bFV0"
assert historian_targets["VALENTI-HISTORY-FOREVER-WAR-202607"]["direct_url"] == "https://www.youtube.com/watch?v=a3BBuM0bFV0"
assert historian_targets["VALENTI-HISTORY-FOREVER-WAR-202607"]["source_capture_scope"] == "PROJECT_OWNER_PROVIDED_TIMESTAMPED_TRANSCRIPT"
assert historian_targets["VALENTI-HISTORY-FOREVER-WAR-202607"]["scoring_status"] == "QUALIFYING_HISTORIAN_FAILURES_RECORDED"
assert historian_targets["VALENTI-HISTORY-FOREVER-WAR-202607"]["qualifying_incident_ids"] == [
    "WOL-ROLE-VALENTI-HIST-TONKIN-EVIDENCE-20260711"
]
assert "Vietnam War press access" in historian_targets["VALENTI-HISTORY-FOREVER-WAR-202607"]["candidate_topics"][0]
assert historian_targets["VALENTI-HISTORY-VALENTIFIED-HISTORY-SERIES-202607"]["scoring_status"] == "NOT_SCORABLE_TOPIC_NOT_RECOVERED"
assert "urlebird.com" in historian_targets["VALENTI-HISTORY-VALENTIFIED-HISTORY-SERIES-202607"]["source_surfaces"][0]
assert historian_targets["VALENTI-HISTORY-GERMANS-FASCISM-20250708"]["direct_video_id"] == "vLx-gAXUXZQ"
assert historian_targets["VALENTI-HISTORY-GERMANS-FASCISM-20250708"]["publication_date"] == "2025-07-08"
assert historian_targets["VALENTI-HISTORY-GERMANS-FASCISM-20250708"]["discovery_status"] == "SOURCE_RECOVERED_ADJUDICATED"
assert historian_targets["VALENTI-HISTORY-GERMANS-FASCISM-20250708"]["source_capture_scope"] == "PROJECT_OWNER_PROVIDED_TIMESTAMPED_TRANSCRIPT"
assert historian_targets["VALENTI-HISTORY-GERMANS-FASCISM-20250708"]["scoring_status"] == "QUALIFYING_HISTORIAN_FAILURES_RECORDED"
assert set(historian_targets["VALENTI-HISTORY-GERMANS-FASCISM-20250708"]["qualifying_incident_ids"]) == {
    "WOL-ROLE-VALENTI-HIST-FRANCO-RUSSIAN-20250708",
    "WOL-ROLE-VALENTI-HIST-BISMARCK-EMPEROR-20250708",
    "WOL-ROLE-VALENTI-HIST-HYPERINFLATION-1929-20250708",
}
assert "Dolchstoß Boils Over" in historian_targets["VALENTI-HISTORY-GERMANS-FASCISM-20250708"]["preserved_chapters"]
historian_controls = {
    row["review_id"]: row
    for row in valenti_lead["historian_role_review"]["resolved_supported_controls"]
}
liberty_control = historian_controls["VALENTI-HISTORY-CONTROL-USS-LIBERTY-20260609"]
assert liberty_control["source_url"] == "https://www.youtube.com/watch?v=_ei6K8gXouw"
assert liberty_control["adjudication_status"] == "HISTORICAL_CLAIM_SUPPORTED_NO_ROLE_FAILURE"
assert liberty_control["role_failure_tags"] == []
assert liberty_control["fake_historian_effect"] == "NONE"
assert len(liberty_control["verification_sources"]) >= 2
assert any("history.navy.mil" in row["url"] for row in liberty_control["verification_sources"])
assert any("nsa.gov" in row["url"] for row in liberty_control["verification_sources"])
assert "does not adjudicate whether the attack was deliberate" in liberty_control["inference_limit"]

assert valenti_lead["historian_role_review"]["adjudicated_failure_count"] == 9
assert valenti_lead["historian_role_review"]["current_appellation_status"] == "FAKE_HISTORIAN_THRESHOLD_MET_BY_QUALIFIED_ROLE_FAILURE_EVIDENCE"
role_evidence = valenti_profile["role_failure_evidence"]
assert len(role_evidence) == 9
assert {
    row["incident_id"] for row in role_evidence
} == {
    "WOL-ROLE-VALENTI-HIST-TONKIN-EVIDENCE-20260711",
    "WOL-ROLE-VALENTI-HIST-FRANCO-RUSSIAN-20250708",
    "WOL-ROLE-VALENTI-HIST-BISMARCK-EMPEROR-20250708",
    "WOL-ROLE-VALENTI-HIST-HYPERINFLATION-1929-20250708",
    "WOL-ROLE-VALENTI-HIST-WWI-FINANCE-GOVERNMENT-20260202",
    "WOL-ROLE-VALENTI-HIST-CPI-NAME-20260202",
    "WOL-ROLE-VALENTI-HIST-VON-BRAUN-NASA-HEAD-20250919",
    "WOL-ROLE-VALENTI-HIST-VON-BRAUN-V1-20250919",
    "WOL-ROLE-VALENTI-HIST-CHERNOBYL-BLACK-SEA-20250919",
}
assert all(
    row["qualification_status"] == "QUALIFIED_ROLE_FAILURE_EVIDENCE"
    for row in role_evidence
)
assert all(
    row["evidence_scope"] == "PROFESSIONAL_ROLE_APPELLATION_ONLY_OUTSIDE_ACTIVE_IRAN_WAR_CORPUS"
    for row in role_evidence
)
assert all(row["incident_id"] not in behavior_incidents for row in role_evidence)
fake_historian = next(
    row for row in valenti_profile["role_failure_appellations"]
    if row["appellation_code"] == "FAKE_HISTORIAN"
)
assert fake_historian["incident_count"] == 9
assert set(fake_historian["basis_incident_ids"]) == {
    row["incident_id"] for row in role_evidence
}

source_provided_history = {
    row["title"]: row
    for row in valenti_lead["historian_role_review"]["source_provided_transcript_queue"]
}
assert source_provided_history["Manufactured Consent / American Government war-pattern episode"]["scoring_status"] == "SOURCE_RECOVERED_ADJUDICATED"
assert source_provided_history["The American Way to Crush the Soviets"]["scoring_status"] == "SOURCE_RECOVERED_ADJUDICATED"
assert source_provided_history["Manufactured Consent / American Government war-pattern episode"]["direct_video_id"] == "kYnALvZ2Nus"
assert source_provided_history["The American Way to Crush the Soviets"]["direct_video_id"] == "wxI-8Aclggw"
assert set(source_provided_history["Manufactured Consent / American Government war-pattern episode"]["qualifying_incident_ids"]) == {
    "WOL-ROLE-VALENTI-HIST-WWI-FINANCE-GOVERNMENT-20260202",
    "WOL-ROLE-VALENTI-HIST-CPI-NAME-20260202",
}
assert set(source_provided_history["The American Way to Crush the Soviets"]["qualifying_incident_ids"]) == {
    "WOL-ROLE-VALENTI-HIST-VON-BRAUN-NASA-HEAD-20250919",
    "WOL-ROLE-VALENTI-HIST-VON-BRAUN-V1-20250919",
    "WOL-ROLE-VALENTI-HIST-CHERNOBYL-BLACK-SEA-20250919",
}
zimmermann_control = historian_controls["VALENTI-HISTORY-CONTROL-ZIMMERMANN-20260202"]
assert zimmermann_control["adjudication_status"] == "HISTORICAL_CLAIM_SUPPORTED_NO_ROLE_FAILURE"
assert zimmermann_control["fake_historian_effect"] == "NONE"
nonfailures = {
    row["review_id"]: row
    for row in valenti_lead["historian_role_review"]["resolved_nonfailure_reviews"]
}
assert nonfailures["VALENTI-HISTORY-NONFAILURE-VIETNAM-EMBEDDED-20260711"]["disposition"].startswith("NOT_QUALIFIED")
assert nonfailures["VALENTI-HISTORY-NONFAILURE-SPUTNIK-STALIN-20250919"]["disposition"].startswith("NOT_QUALIFIED")
assert valenti_lead["review_completion"]["status"] == "PRIOR_CHECKPOINT_COMPLETE_TARGETED_REOPEN_ACTIVE"
assert valenti_lead["review_completion"]["documented_incident_count"] == 24
assert valenti_lead["review_completion"]["resolved_nonincident_count"] == 22
assert valenti_lead["review_completion"]["unresolved_excluded_count"] == 7
assert valenti_lead["review_completion"]["next_action"] == "CAPTURE_POSTCHECKPOINT_YOUTUBE_BODIES_AND_ATOMIZE_CLAIMS_BEFORE_WOL_SCORING"

news_grift_basis = set(valenti_profile["classification_basis_event_ids"])
assert len(news_grift_basis) == 18
assert news_grift_basis <= set(behavior_incidents)
assert all(
    "NEWS_GRIFT" in behavior_incidents[incident_id].get("behavior_findings", [])
    for incident_id in news_grift_basis
)
assert valenti_profile["grift_pattern_review"]["status"] == "INCIDENT_GATED_PATTERN_ESTABLISHED"
assert set(valenti_profile["grift_pattern_review"]["basis_incident_ids"]) == news_grift_basis
assert valenti_profile["grift_pattern_review"]["same_publication_linkage"]["incident_id"] == "WOL-BS-VALENTI-CANCELS-NUCLEAR-STRIKE-20260803"
assert "estimated Patreon income" in valenti_profile["grift_pattern_review"]["excluded_inputs"]

# Monetization/profile receipts alone cannot sustain the incident-gated adverse
# class. Removing NEWS_GRIFT from the scored basis incidents must invalidate
# the profile classification.
no_grift_incident_basis = copy.deepcopy(assembled)
for row in no_grift_incident_basis["source_behavior_incidents"]:
    if row["source_id"] == "WOL-SRC-VALENTI-VIDEOS":
        row["behavior_findings"] = [
            value for value in row.get("behavior_findings", [])
            if value != "NEWS_GRIFT"
        ]
try:
    wol.build_registry(canonical, no_grift_incident_basis, governance)
except ValueError as exc:
    assert "class NEWS_GRIFT is not supported" in str(exc)
else:
    raise AssertionError("Valenti NEWS_GRIFT survived after incident basis was removed")

nuke_jets = next(row for row in body_queue if row["research_item_id"] == "VALENTI-BODY-NUCLEAR-ARMED-JETS-2026")
assert nuke_jets["url"].endswith("b44N3cLIDrA")
assert nuke_jets["publication_date"] == "2026-07-23"
assert "nuclear warheads" in nuke_jets["project_owner_direct_review"]["observation"]
assert nuke_jets["project_owner_direct_review"]["review_status"] == "BODY_REVIEW_REPORTED_TRANSCRIPT_NOT_MACHINE_RECOVERED"

nuke_cancel = next(row for row in body_queue if row["research_item_id"] == "VALENTI-BODY-NUKE-CANCEL-20260803")
assert "nuclear-warhead use" in nuke_cancel["project_owner_direct_review"]["observation"]

allow_body = next(row for row in body_queue if row["research_item_id"] == "VALENTI-BODY-ALLOWS-MISSILES-20260727")
assert allow_body["url"].endswith("H0BfiwKhoVs")
assert "interceptor-triage" in allow_body["research_reason"]
assert "provoke anger" in allow_body["research_reason"]
assert "not care" in allow_body["project_owner_direct_review"]["observation"]
assert "Exact transcript wording/timestamps remain required" in allow_body["project_owner_direct_review"]["evidentiary_limit"]

# Project-owner body review resolves intended meaning for the nuclear items but
# does not masquerade as a machine-recovered transcript.
assert behavior_incidents["WOL-BS-VALENTI-NUCLEAR-ARMED-JETS-20260723"]["body_review_context"]["provenance"] == "PROJECT_OWNER_DIRECT_REVIEW"
assert behavior_incidents["WOL-BS-VALENTI-NUCLEAR-ARMED-JETS-20260723"]["body_review_context"]["transcript_status"] == "NOT_MACHINE_RECOVERED"
assert "nuclear-warhead use" in behavior_incidents["WOL-BS-VALENTI-CANCELS-NUCLEAR-STRIKE-20260803"]["body_review_context"]["observation"]

# Valenti now has a separate WOL-native source-behavior record. These findings
# score the publisher-authored presentation itself; they do not bypass the
# transcript gate for claims about what was said inside a video.
valenti_incident_ids = {
    "WOL-BS-VALENTI-OFFICIAL-SURRENDER-20260618",
    "WOL-BS-VALENTI-NEGOTIATING-TEAM-ASSASSINATION",
    "WOL-BS-VALENTI-KEY-WEST-FALSE-FLAG",
    "WOL-BS-VALENTI-MAR3-NUCLEAR-WAR-20260303",
    "WOL-BS-VALENTI-IRAN-WAR-CANCEL-2028-ELECTION",
    "WOL-BS-VALENTI-FULL-SCALE-GROUND-INVASION",
    "WOL-BS-VALENTI-CUBA-INVASION-IMMINENT",
    "WOL-BS-VALENTI-ONE-TRILLION-IRAN-SURRENDER",
    "WOL-BS-VALENTI-OMAN-NUCLEAR-STRIKE-PLAN",
    "WOL-BS-VALENTI-TRUMP-ASKED-NUKE-IRAN-20260421",
    "WOL-BS-VALENTI-TRUMP-TERMINATED-PEACE-DEAL-202606",
    "WOL-BS-VALENTI-ISRAEL-TERMINATED-IRAN-MOU-202606",
    "WOL-BS-VALENTI-UN-SPEECH-NUKING-IRAN-20260923",
    "WOL-BS-VALENTI-CHINA-NUCLEAR-WAR-20260922",
    "WOL-BS-VALENTI-E6B-IRAN-NUCLEAR-USE-202609",
    "WOL-BS-VALENTI-RUSSIAN-INVASION-POLAND-IMMINENT-20260703",
    "WOL-BS-VALENTI-SAUDI-NUCLEAR-WEAPONS-20260722",
    "WOL-BS-VALENTI-NUCLEAR-ARMED-JETS-20260723",
    "WOL-BS-VALENTI-RUSSIA-BOMBS-POLAND-20260730",
    "WOL-BS-VALENTI-CANCELS-NUCLEAR-STRIKE-20260803",
    "WOL-BS-VALENTI-US-RUNS-OUT-OF-AMMO-20260720",
    "WOL-BS-VALENTI-US-MILITARY-OUT-OF-AMMO-20260804",
    "WOL-BS-VALENTI-TRUMP-ADMITS-OUT-OF-AMMO-20260806",
    "WOL-BS-VALENTI-31M-SOLDIERS-20260917",
    "WOL-BS-VALENTI-TRUMP-THREATENS-NUKE-IRAN-20261228",
}
assert valenti_incident_ids <= set(behavior_incidents)
valenti_all_incident_ids = {
    incident_id
    for incident_id, incident in behavior_incidents.items()
    if incident["source_id"] == "WOL-SRC-VALENTI-VIDEOS"
}
ammo_chain = [
    behavior_incidents["WOL-BS-VALENTI-US-RUNS-OUT-OF-AMMO-20260720"],
    behavior_incidents["WOL-BS-VALENTI-US-MILITARY-OUT-OF-AMMO-20260804"],
    behavior_incidents["WOL-BS-VALENTI-TRUMP-ADMITS-OUT-OF-AMMO-20260806"],
]
assert [row["narrative_chain_sequence"] for row in ammo_chain] == [1, 2, 3]
assert {row["narrative_chain_id"] for row in ammo_chain} == {
    "VALENTI-CHAIN-US-MUNITIONS-DEPLETION-20260720-20260806"
}

assert valenti_all_incident_ids == valenti_incident_ids
assert len(valenti_all_incident_ids) == 25
for incident_id in valenti_incident_ids:
    incident = behavior_incidents[incident_id]
    assert incident["source_id"] == "WOL-SRC-VALENTI-VIDEOS"
    assert incident["evidentiary_support_review"]["status"] == "NO_SUPPORT_FOUND_AFTER_DOCUMENTED_SEARCH"
    assert incident["evidentiary_support_review"]["supporting_evidence_found"] is False
    assert incident["public_receipts"]
    assert all(receipt.get("url") or receipt.get("archive_url") for receipt in incident["public_receipts"])

valenti_awards = profiles["WOL-SRC-VALENTI-VIDEOS"]["source_awards"]
assert len(valenti_awards) == 1
valenti_award = valenti_awards[0]
assert valenti_award["award_code"] == "BULLSHITTER"
assert valenti_award["public_label"] == "Bullshitter"
assert valenti_award["qualification_scope"] == "CUMULATIVE"
assert valenti_award["qualification_start"] == "2026-03-03T00:00:00"
assert valenti_award["qualification_end"] == "2026-07-22T00:00:00"
assert valenti_award["qualifying_incident_count"] == 6
assert set(valenti_award["qualifying_incident_ids"]) == {
    "WOL-BS-VALENTI-MAR3-NUCLEAR-WAR-20260303",
    "WOL-BS-VALENTI-TRUMP-ASKED-NUKE-IRAN-20260421",
    "WOL-BS-VALENTI-OFFICIAL-SURRENDER-20260618",
    "WOL-BS-VALENTI-RUSSIAN-INVASION-POLAND-IMMINENT-20260703",
    "WOL-BS-VALENTI-US-RUNS-OUT-OF-AMMO-20260720",
    "WOL-BS-VALENTI-SAUDI-NUCLEAR-WEAPONS-20260722",
}
assert valenti_award["documented_incident_count"] == 25
assert set(valenti_award["documented_incident_ids"]) == valenti_all_incident_ids

# The Bullshitter award is independent from legacy direct_verdict / Hall class
# scoring. Valenti earns the award from WOL-native incidents while his
# direct_verdict remains unset and the other research leads remain unscored.
for source_id in (
    "WOL-SRC-VALENTI-VIDEOS",
    "WOL-SRC-ETHAN-LEVINS",
    "WOL-SRC-LIM-TEAN",
):
    assert profiles[source_id]["direct_verdict"] is None
ethan_legacy_incident_ids = {
    "WOL-BS-ETHAN-NETANYAHU-DEAD-20260318",
    "WOL-BS-ETHAN-19-TANKS-2006-PHOTO-20260327",
    "WOL-BS-ETHAN-SARA-RECYCLED-VIDEO-20260321",
    "WOL-BS-ETHAN-TWO-MISSILES-20260322",
    "WOL-BS-ETHAN-CIVILIAN-INFRASTRUCTURE-CEASEFIRE-20260327",
    "WOL-BS-ETHAN-ISRAEL-LOST-PUBLIC-SUPPORT-20260328",
}
assert ethan_legacy_incident_ids <= set(behavior_incidents)
for incident_id in ethan_legacy_incident_ids:
    incident = behavior_incidents[incident_id]
    assert incident["source_id"] == "WOL-SRC-ETHAN-LEVINS"
    assert incident["evidentiary_support_review"]["status"] == "NO_SUPPORT_FOUND_AFTER_DOCUMENTED_SEARCH"
    assert incident["evidentiary_support_review"]["supporting_evidence_found"] is False
    assert incident["public_receipts"]

ethan_all_incident_ids = {
    incident_id
    for incident_id, incident in behavior_incidents.items()
    if incident["source_id"] == "WOL-SRC-ETHAN-LEVINS"
}
assert len(ethan_all_incident_ids) == 36
assert all(behavior_incidents[incident_id]["public_receipts"] for incident_id in ethan_all_incident_ids)

ethan_award_incident_ids = {
    "WOL-BS-ETHAN-HOLY-SEPULCHRE-EASTER-CANCELED-20260318",
    "WOL-BS-ETHAN-NETANYAHU-DEAD-20260318",
    "WOL-BS-ETHAN-UKRAINE-OPERATORS-DEFEND-ISRAEL-20260318",
    "WOL-BS-ETHAN-WITKOFF-KUSHNER-ISRAELI-ASSETS-CONFIRMED-20260318",
    "WOL-BS-ETHAN-BENGVIR-17-MEETINGS-DEAD-20260319",
    "WOL-BS-ETHAN-US-IRAN-NEGOTIATIONS-NO-LONGER-20260227",
}

ethan_awards = profiles["WOL-SRC-ETHAN-LEVINS"]["source_awards"]
assert len(ethan_awards) == 1
ethan_award = ethan_awards[0]
assert ethan_award["award_code"] == "BULLSHITTER"
assert ethan_award["public_label"] == "Bullshitter"
assert ethan_award["qualification_scope"] == "CUMULATIVE"
assert ethan_award["qualification_start"] == "2026-02-27T00:00:00"
assert ethan_award["qualification_end"] == "2026-03-19T00:00:00"
assert ethan_award["qualifying_incident_count"] == 6
assert set(ethan_award["qualifying_incident_ids"]) == ethan_award_incident_ids
assert ethan_award["documented_incident_count"] == 36
assert set(ethan_award["documented_incident_ids"]) == ethan_all_incident_ids

sharaa = behavior_incidents["WOL-BS-ETHAN-SHARAA-ISIS-ELECTIONS-20260716"]
assert sharaa["source_information_event_id"] == "ETHAN-YOUTUBE-JOLANI-TO-SHARAA-20260716"
assert sharaa["evidentiary_support_review"]["status"] == "NO_SUPPORT_FOUND_AFTER_DOCUMENTED_SEARCH"
assert sharaa["evidentiary_support_review"]["supporting_evidence_found"] is False
assert "ANALYSIS_BRIDGE_FAILURE" in sharaa["role_failure_tags"]
assert "JOURNALISTIC_VERIFICATION_FAILURE" in sharaa["role_failure_tags"]
assert any(r["url"] == "https://www.youtube.com/watch?v=7CkVyqyVpsY" for r in sharaa["public_receipts"])
assert "counts once" in sharaa["downstream_note"]

negotiation_video = behavior_incidents["WOL-BS-ETHAN-US-IRAN-NEGOTIATIONS-NO-LONGER-20260227"]
assert negotiation_video["source_information_event_id"] == "ETHAN-YOUTUBE-US-IRAN-UNREALISTIC-TERMS-20260227"
assert negotiation_video["evidentiary_support_review"]["status"] == "NO_SUPPORT_FOUND_AFTER_DOCUMENTED_SEARCH"
assert negotiation_video["evidentiary_support_review"]["supporting_evidence_found"] is False
assert "ANALYSIS_BRIDGE_FAILURE" in negotiation_video["role_failure_tags"]
assert "JOURNALISTIC_VERIFICATION_FAILURE" in negotiation_video["role_failure_tags"]
assert "SENSATIONALIZED_PRESENTATION" in negotiation_video["role_failure_tags"]
assert any(r["url"] == "https://www.youtube.com/watch?v=5CbY5c8bq3E" for r in negotiation_video["public_receipts"])
assert any("defense.gov" in r["url"] for r in negotiation_video["public_receipts"])
assert "counts once" in negotiation_video["downstream_note"]

# One publication event is one award incident even when it contains multiple
# atomic propositions (e.g. March 22 causation + stockpile extrapolation).
assert behavior_incidents["WOL-BS-ETHAN-TWO-MISSILES-20260322"]["source_information_event_id"] == "ETHAN-MARCH22-TWO-MISSILES"
assert "count once" in behavior_incidents["WOL-BS-ETHAN-TWO-MISSILES-20260322"]["downstream_note"]
assert "counts once" in behavior_incidents["WOL-BS-ETHAN-CIVILIAN-INFRASTRUCTURE-CEASEFIRE-20260327"]["evidentiary_support_review"]["search_notes"]

# Tranche 2C established Lim's substrate/bridge decomposition before the
# later full pattern review. Do not freeze his award state here; tranche 2G owns
# the completed six-event award invariant.
assert profiles["WOL-SRC-LIM-TEAN"]["direct_verdict"] is None

hall_ids = {
    entry["source_id"]
    for view_name in ("all_time", "current_period")
    for entries in derived["hall_of_shame"][view_name].values()
    for entry in entries
}
assert not {
    "WOL-SRC-VALENTI-VIDEOS",
    "WOL-SRC-ETHAN-LEVINS",
    "WOL-SRC-LIM-TEAN",
    "WOL-SRC-ZACH-FOR-THE-PEOPLE-FB",
}.intersection(hall_ids)

assert derived["corpus_coverage"]["completion_claim"] == "NONE"

print(
    "web-of-lies social influence tranche2c: PASS "
    "substrate_bridge_decomposition=2 video_body_gate=4 valenti_bullshitter=1 ethan_bullshitter=1 lim_award_state_deferred=1"
)
