import hashlib
import json
import sys
from pathlib import Path
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from atlas_recovery_queue import START, REPO, PUBLIC_URL, inventory, exact_prefix, verify_attestation
z = ZoneInfo("America/New_York")
now = datetime(2026,11,12,13,tzinfo=z)
start = datetime(2026,11,12,12,tzinfo=z)
end = start.isoformat()
manifest = {"current_evidence_cutoff":end,"accepted_updates":[{"sequence":48}]}
report = {"completed_sweeps":[],"partial_collections":[{"window_end":end,"path":"partial"}],"source_registry_deltas":[],"errors":[]}
def queue(*args, **kw):
    return inventory(*args, **kw, start=start)
q = queue(report, manifest, ["rook/rook-source-registry-delta-20261112T1200ET-automated"], [], [], [{"attested":False,"contains_tip":True}], now)
assert not q["complete"]
assert {r["key"] for r in q["outstanding"]} == {"collect:20261112T1200ET","probe:rook-source-registry-delta-20261112T1200ET-automated","publish:48"}
report["completed_sweeps"] = [{"window_end":(start+timedelta(minutes=2)).isoformat(),"window_start":(start-timedelta(hours=12)+timedelta(minutes=2)).isoformat(),"path":"complete","consumed":False}]
q = queue(report, manifest, [], [], [], [{"attested":True,"contains_tip":True}], now)
assert [r["key"] for r in q["outstanding"]] == ["consume:20261112T1200ET"]
report["completed_sweeps"][0]["consumed"] = True
good = {"attested":True,"contains_tip":True}
assert queue(report,manifest,[],[],[],[good],now)["complete"]
assert not queue(report,manifest,[],[],[{"number":999,"title":"Unmapped issue"}],[good],now)["complete"]
assert not queue(report,manifest,[],[],[],[{"attested":False,"contains_tip":True},good],now)["complete"]
assert START == datetime(2026,10,8,0,tzinfo=z)
assert any(x["key"]=="collect:20261008T0000ET" for x in inventory(report,manifest,[],[],[],[good],now)["outstanding"])
report["errors"] = ["same validator error"]
def error_key(at):
    return next(x["key"] for x in queue(report,manifest,[],[],[],[good],at)["outstanding"] if x["key"].startswith("intake-error:"))
assert error_key(now) == error_key(now+timedelta(days=1))
assert any(x["key"].startswith("snapshot-error:") for x in queue(report,manifest,[],[],[],[good],now,snapshot_errors=["pages: TimeoutExpired"])["outstanding"])
assert exact_prefix([{"sequence":48}],[{"sequence":48},{"sequence":49}])
assert not exact_prefix([{"sequence":48}],[{"sequence":49}])
sha = "a"*40
deployment = {"id":123,"sha":sha}
run = {"id":456,"run_attempt":1,"head_branch":"main","head_sha":sha,"conclusion":"success"}
state = json.dumps({"release":{"release_identity":"state","current_osint_cutoff":end}}).encode()
state_hash = hashlib.sha256(state).hexdigest()
public = json.dumps({"release_identity":"release","current_state":{"sha256":state_hash}}).encode()
build = json.dumps({"commit_sha":sha,"current_review_cutoff":end}).encode()
live = {"build-info.json":build,"data/public-release.json":public,"data/public-current-state.json":state}
observed = dict(zip(("live_build_info_sha256","live_public_release_manifest_sha256","live_current_state_sha256"), (hashlib.sha256(x).hexdigest() for x in (build,public,state))))
attestation = {"artifact_role":"LIVE_DEPLOYMENT_ATTESTATION","status":"ATTESTED","repository":REPO,"public_url":PUBLIC_URL,"workflow":{"name":"Deploy GitHub Pages","run_id":"456","run_attempt":"1","deployment_id":"123"},"qualified":{"commit_sha":sha,"current_state_sha256":state_hash,"current_state_bytes":len(state),"public_release_manifest_sha256":hashlib.sha256(public).hexdigest(),"public_release_identity":"release","current_state_release_identity":"state","evidence_cutoff":end},"observed":observed}
assert verify_attestation(attestation,deployment,run,live)
assert not verify_attestation(attestation,deployment,{**run,"head_branch":"untrusted"},live)
assert not verify_attestation(attestation,{**deployment,"id":124},run,live)
assert not verify_attestation(attestation,deployment,run,{**live,"data/public-current-state.json":state+b" "})
print("atlas recovery queue: PASS")
