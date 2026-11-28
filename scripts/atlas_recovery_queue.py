#!/usr/bin/env python3
"""Read-only recovery inventory. Never confers evidence or publication authority."""
import argparse
import json
import subprocess
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
import rook_intake_status as intake

ROOT = Path(__file__).resolve().parents[1]
LOCAL = ZoneInfo("America/New_York")
START = datetime(2026, 11, 12, 12, tzinfo=LOCAL)
PREFIX = "rook/rook-source-registry-delta-"

def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, check=True, text=True, capture_output=True).stdout

def inventory(report, manifest, refs, prs, issues, pages, now):
    queue = []
    def add(key, lane, action, **evidence):
        queue.append(dict(key=key, lane=lane, action=action, evidence=evidence))
    end = now.astimezone(LOCAL)
    end = end.replace(hour=12 if end.hour >= 12 else 0, minute=0, second=0, microsecond=0)
    complete = {intake.parse_timestamp(x["window_end"], "end").astimezone(LOCAL): x for x in report["completed_sweeps"]}
    partial = {intake.parse_timestamp(x["window_end"], "end").astimezone(LOCAL): x for x in report["partial_collections"]}
    cursor = START
    while cursor <= end:
        key = cursor.strftime("%Y%m%dT%H%MET")
        row = complete.get(cursor)
        if row:
            if not row["consumed"]:
                add("consume:"+key, "Evidence Integration", "Review and register qualified evidence", locker=row["path"])
        else:
            add("collect:"+key, "ROOK", "Recover incomplete window" if cursor in partial else "Recover missing window", locker=partial.get(cursor, {}).get("path"))
        cursor += timedelta(hours=12)
    heads = {p["head"]["ref"]: p for p in prs if p["head"].get("repo") and p["head"]["repo"]["full_name"] == "ejronin/ISR"}
    known = {Path(x["path"]).stem for x in report["source_registry_deltas"]}
    for ref in sorted(refs):
        if not ref.startswith(PREFIX):
            continue
        name = ref.split("/",1)[1]
        if name in known:
            continue
        if ref not in heads:
            add("probe:"+name, "Evidence Integration", "Recover original probe into protected PR", branch=ref)
    for p in prs:
        if p["head"]["ref"].startswith(("rook/", "evidence/", "atlas/", "claims-forensics/", "engineering/")):
            add("pr:"+str(p["number"]), "Release Integrity", "Check exact-head qualification and resolve or merge eligible PR", number=p["number"], head=p["head"]["sha"], base=p["base"]["sha"])
    for issue in issues:
        if "pull_request" in issue:
            continue
        n = issue["number"]
        lane = {255:"Claims Forensics", 320:"Claims Forensics", 312:"Claims Forensics", 256:"Evidence Integration", 302:"Evidence Integration", 300:"Public Product", 363:"ROOK", 296:"Engineering Governance"}.get(n)
        if lane:
            add("issue:"+str(n), lane, "Resolve documented evidence or engineering debt", number=n, title=issue["title"])
    tip = manifest["accepted_updates"][-1]
    # Workflow success alone is insufficient: require actual attestation job.
    attested = [r for r in pages if r.get("attested") is True]
    if not attested or not any(r.get("contains_tip") is True for r in attested):
        add("publish:"+str(tip["sequence"]), "Release Integrity", "Verify accepted tip is included in a live-byte-attested release")
    for error in report["errors"]:
        add("intake-error:"+str(len(queue)), "ROOK", "Resolve validator error", error=error)
    cutoff = intake.parse_timestamp(manifest["current_evidence_cutoff"], "cutoff")
    if cutoff < end:
        add("coverage-cutoff", "Evidence Integration", "Recover contiguous coverage before advancing cutoff", cutoff=cutoff.isoformat(), expected=end.isoformat())
    return {"role":"OPERATIONAL_RECOVERY_QUEUE_NOT_EVIDENCE_AUTHORITY","as_of":now.isoformat(),"sequence":tip["sequence"],"cutoff":cutoff.isoformat(),"expected_window_end":end.isoformat(),"outstanding":queue,"complete":not queue}

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--github-snapshot", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    args=p.parse_args()
    s=json.loads(args.github_snapshot.read_text())
    report=intake.validate_repository()
    manifest=json.loads((ROOT/"data/canonical-ledger/manifest-v2.json").read_text())
    result=inventory(report,manifest,s["refs"],s["prs"],s["issues"],s["pages"],datetime.now(LOCAL))
    args.output.write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps(result,indent=2))
    return 0 if result["complete"] else 1

if __name__=="__main__":
    raise SystemExit(main())
