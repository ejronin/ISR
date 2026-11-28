import sys
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from atlas_recovery_queue import inventory
z=ZoneInfo("America/New_York")
now=datetime(2026,11,12,13,tzinfo=z)
end="2026-11-12T12:00:00-05:00"
manifest={"current_evidence_cutoff":end,"accepted_updates":[{"sequence":48}]}
report={"completed_sweeps":[],"partial_collections":[{"window_end":end,"path":"partial"}],"source_registry_deltas":[],"errors":[]}
q=inventory(report,manifest,["rook/rook-source-registry-delta-20261112T1200ET-automated"],[],[],[{"attested":False,"contains_tip":True}],now)
assert not q["complete"]
assert {r["key"] for r in q["outstanding"]}=={"collect:20261112T1200ET","probe:rook-source-registry-delta-20261112T1200ET-automated","publish:48"}
report["completed_sweeps"]=[{"window_end":end,"path":"complete","consumed":False}]
q=inventory(report,manifest,[],[],[],[{"attested":True,"contains_tip":True}],now)
assert [r["key"] for r in q["outstanding"]]==["consume:20261112T1200ET"]
report["completed_sweeps"][0]["consumed"]=True
assert inventory(report,manifest,[],[],[],[{"attested":True,"contains_tip":True}],now)["complete"]
assert not inventory(report,manifest,[],[],[{"number":320,"title":"Claims backlog"}],[{"attested":True,"contains_tip":True}],now)["complete"]
print("atlas recovery queue: PASS")
