#!/usr/bin/env python3
"""Read-only recovery inventory. Never confers evidence or publication authority."""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlencode
from zoneinfo import ZoneInfo

import rook_intake_status as intake
from attest_live_deployment import fetch_bytes

ROOT = Path(__file__).resolve().parents[1]
LOCAL = ZoneInfo("America/New_York")
# Issue #296 opens at the October 7, 14:03 ET horizon.
START = datetime(2026, 10, 8, 0, tzinfo=LOCAL)
PREFIX = "rook/rook-source-registry-delta-"
REPO = "ejronin/ISR"
PUBLIC_URL = "https://ejronin.github.io/ISR/"


def command(*args, timeout=45):
    return subprocess.run(args, cwd=ROOT, check=True, text=True,
                          capture_output=True, timeout=timeout).stdout


def gh_pages(path):
    return json.loads(command("gh", "api", "--paginate", "--slurp", path))


def gh_rows(path, key=None):
    return [row for page in gh_pages(path) for row in (page[key] if key else page)]


def exact_prefix(accepted, deployed):
    return isinstance(deployed, list) and len(deployed) >= len(accepted) and deployed[:len(accepted)] == accepted


def verify_attestation(attestation, deployment, run, live):
    """Require actual attestation metadata and current served byte digests."""
    qualified = attestation.get("qualified", {})
    observed = attestation.get("observed", {})
    workflow = attestation.get("workflow", {})
    if (attestation.get("artifact_role") != "LIVE_DEPLOYMENT_ATTESTATION"
        or attestation.get("status") != "ATTESTED"
        or attestation.get("repository") != REPO
        or attestation.get("public_url", "").rstrip("/") != PUBLIC_URL.rstrip("/")
        or workflow.get("name") != "Deploy GitHub Pages"
        or str(workflow.get("run_id")) != str(run["id"])
        or str(workflow.get("run_attempt")) != str(run["run_attempt"])
        or str(workflow.get("deployment_id")) != str(deployment["id"])
        or run.get("head_branch") != "main"
        or run.get("head_sha") != deployment["sha"]
        or qualified.get("commit_sha") != deployment["sha"]
        or run.get("conclusion") != "success"):
        return False
    try:
        build = json.loads(live["build-info.json"])
        manifest = json.loads(live["data/public-release.json"])
        state = json.loads(live["data/public-current-state.json"])
        hashes = {
            "live_build_info_sha256": hashlib.sha256(live["build-info.json"]).hexdigest(),
            "live_public_release_manifest_sha256": hashlib.sha256(live["data/public-release.json"]).hexdigest(),
            "live_current_state_sha256": hashlib.sha256(live["data/public-current-state.json"]).hexdigest(),
        }
        return (all(observed.get(key) == value for key, value in hashes.items())
                and build.get("commit_sha") == deployment["sha"]
                and qualified.get("public_release_manifest_sha256") == hashes["live_public_release_manifest_sha256"]
                and qualified.get("current_state_sha256") == hashes["live_current_state_sha256"]
                and qualified.get("current_state_bytes") == len(live["data/public-current-state.json"])
                and manifest.get("release_identity") == qualified.get("public_release_identity")
                and manifest["current_state"]["sha256"] == qualified.get("current_state_sha256")
                and state["release"]["release_identity"] == qualified.get("current_state_release_identity")
                and state["release"]["current_osint_cutoff"] == qualified.get("evidence_cutoff")
                and build.get("current_review_cutoff") == qualified.get("evidence_cutoff"))
    except (KeyError, TypeError, ValueError):
        return False


def collect_latest_publication(manifest):
    # Resolve the latest real deployment, not an arbitrary green workflow.
    deployments = json.loads(command("gh", "api", f"repos/{REPO}/deployments?environment=github-pages&per_page=1"))
    if not deployments:
        return []
    deployment = deployments[0]
    sha = deployment["sha"]
    record = {"sha": sha, "deployment_id": deployment["id"], "attested": False, "contains_tip": False}
    statuses = json.loads(command("gh", "api", f"repos/{REPO}/deployments/{deployment['id']}/statuses?per_page=1"))
    if not statuses or statuses[0].get("state") != "success":
        return [record]
    command("git", "fetch", "--no-tags", "origin", "main", timeout=60)
    # Reject branch-only SHAs. A newer accepted main may extend our snapshot.
    command("git", "merge-base", "--is-ancestor", sha, "FETCH_HEAD")
    deployed = json.loads(command("git", "show", sha + ":data/canonical-ledger/manifest-v2.json"))
    record["contains_tip"] = exact_prefix(manifest["accepted_updates"], deployed["accepted_updates"])
    params = urlencode({"branch": "main", "head_sha": sha, "per_page": 100})
    runs = gh_rows(f"repos/{REPO}/actions/workflows/pages.yml/runs?{params}", "workflow_runs")
    for run in runs:
        if run.get("head_branch") != "main" or run.get("head_sha") != sha or run.get("conclusion") != "success":
            continue
        jobs = gh_rows(f"repos/{REPO}/actions/runs/{run['id']}/jobs?per_page=100", "jobs")
        passed = {job["name"] for job in jobs if job.get("conclusion") == "success"}
        if not {"deploy qualified SHA", "attest live deployment"} <= passed:
            continue
        # An older run for this same SHA is not proof of this deployment ID.
        with tempfile.TemporaryDirectory() as directory:
            try:
                command("gh", "run", "download", str(run["id"]), "--repo", REPO,
                        "--name", "live-deployment-attestation-" + sha, "--dir", directory, timeout=60)
                attestation = json.loads((Path(directory) / "deployment-attestation.json").read_text())
            except (OSError, ValueError, subprocess.SubprocessError):
                continue
        if str(attestation.get("workflow", {}).get("deployment_id")) != str(deployment["id"]):
            continue
        token = "recovery-" + sha[:12] + "-" + str(datetime.now(timezone.utc).timestamp())
        live = {name: fetch_bytes(PUBLIC_URL, name, token, 20) for name in
                ("build-info.json", "data/public-release.json", "data/public-current-state.json")}
        record["attested"] = verify_attestation(attestation, deployment, run, live)
        record["run_id"] = run["id"]
        # A newer release-affecting run can fail before creating a deployment.
        # Ignore only proved intake-only no-ops, not pending or failed runs.
        newer_params = urlencode({"branch": "main", "created": ">=" + run["created_at"], "per_page": 100})
        newer = gh_rows(f"repos/{REPO}/actions/workflows/pages.yml/runs?{newer_params}", "workflow_runs")
        for candidate in newer:
            if candidate["id"] == run["id"] or candidate["created_at"] <= run["created_at"]:
                continue
            newer_jobs = gh_rows(f"repos/{REPO}/actions/runs/{candidate['id']}/jobs?per_page=100", "jobs")
            if not (candidate.get("conclusion") == "success" and any(
                    job["name"] == "validate intake-only no-op" and job.get("conclusion") == "success"
                    for job in newer_jobs)):
                record["attested"] = False
                record["newer_unattested_run_id"] = candidate["id"]
                break
        return [record]
    return [record]


def collect_snapshot(manifest):
    snapshot = {"refs": [], "prs": [], "issues": [], "pages": [], "errors": []}
    operations = {
        "refs": lambda: [row["ref"].removeprefix("refs/heads/") for row in
                         gh_rows(f"repos/{REPO}/git/matching-refs/heads/{PREFIX}")],
        "prs": lambda: gh_rows(f"repos/{REPO}/pulls?state=open&per_page=100"),
        "issues": lambda: gh_rows(f"repos/{REPO}/issues?state=open&per_page=100"),
        "pages": lambda: collect_latest_publication(manifest),
    }
    for name, operation in operations.items():
        try:
            snapshot[name] = operation()
        except Exception as exc:
            # Keep stable task identities; never expose credentials or raw CLI stderr.
            snapshot["errors"].append(f"{name}: {type(exc).__name__}")
    return snapshot


def inventory(report, manifest, refs, prs, issues, pages, now, *, start=START, snapshot_errors=()):
    queue = []
    seen = set()
    def add(key, lane, action, **evidence):
        if key not in seen:
            queue.append(dict(key=key, lane=lane, action=action, evidence=evidence))
            seen.add(key)
    end = now.astimezone(LOCAL).replace(hour=12 if now.astimezone(LOCAL).hour >= 12 else 0,
                                        minute=0, second=0, microsecond=0)
    def close(actual, expected):
        return abs(intake.parse_timestamp(actual, "boundary").astimezone(timezone.utc)
                   - expected.astimezone(timezone.utc)) <= intake.BOUNDARY_TOLERANCE
    def matches(rows, cursor):
        expected_start = cursor - timedelta(hours=12)
        return [row for row in rows if close(row["window_end"], cursor)
                and (not row.get("window_start") or close(row["window_start"], expected_start))]
    cursor = start.astimezone(LOCAL)
    matched = set()
    while cursor <= end:
        key = cursor.strftime("%Y%m%dT%H%MET")
        completed = matches(report["completed_sweeps"], cursor)
        partial = matches(report["partial_collections"], cursor)
        matched.update(row["path"] for row in completed)
        if len(completed) > 1:
            add("overlap:"+key, "ROOK", "Resolve multiple completed artifacts for one window",
                lockers=[row["path"] for row in completed])
        elif completed:
            if not completed[0]["consumed"]:
                add("consume:"+key, "Evidence Integration", "Review and register qualified evidence", locker=completed[0]["path"])
        else:
            add("collect:"+key, "ROOK", "Recover incomplete window" if partial else "Recover missing window",
                locker=partial[0]["path"] if len(partial) == 1 else None, lockers=[row["path"] for row in partial])
        cursor += timedelta(hours=12)
    for row in report["completed_sweeps"]:
        if not row["consumed"] and row["path"] not in matched:
            add("consume-artifact:"+row["path"], "Evidence Integration", "Review unscheduled completed sweep", locker=row["path"])
    heads = {p["head"]["ref"]: p for p in prs if p["head"].get("repo") and p["head"]["repo"]["full_name"] == REPO}
    known = {Path(x["path"]).stem for x in report["source_registry_deltas"]}
    for ref in sorted(refs):
        if ref.startswith(PREFIX):
            name = ref.split("/", 1)[1]
            if name not in known and ref not in heads:
                add("probe:"+name, "Evidence Integration", "Recover original probe into protected PR", branch=ref)
    for p in prs:
        if p["head"]["ref"].startswith(("rook/", "evidence/", "atlas/", "claims-forensics/", "engineering/")):
            add("pr:"+str(p["number"]), "Release Integrity", "Check exact-head qualification and resolve or merge eligible PR",
                number=p["number"], head=p["head"]["sha"], base=p["base"]["sha"])
    for issue in issues:
        if "pull_request" in issue:
            continue
        n = issue["number"]
        lane = {255:"Claims Forensics", 320:"Claims Forensics", 312:"Claims Forensics", 256:"Evidence Integration",
                302:"Evidence Integration", 300:"Public Product", 363:"ROOK", 296:"Engineering Governance"}.get(n)
        add("issue:"+str(n), lane or "Engineering Governance",
            "Resolve documented evidence or engineering debt" if lane else "Triage open issue for recovery scope",
            number=n, title=issue["title"])
    tip = manifest["accepted_updates"][-1]
    latest = pages[0] if pages else {}
    if latest.get("attested") is not True or latest.get("contains_tip") is not True:
        add("publish:"+str(tip["sequence"]), "Release Integrity", "Verify accepted tip is included in a live-byte-attested release", latest=latest)
    for prefix, lane, action, errors in [
        ("intake-error:", "ROOK", "Resolve validator error", report["errors"]),
        ("snapshot-error:", "Release Integrity", "Recover failed repository/deployment lookup", snapshot_errors),
    ]:
        for error in errors:
            identity = hashlib.sha256(" ".join(str(error).split()).encode()).hexdigest()[:24]
            add(prefix+identity, lane, action, error=error)
    cutoff = intake.parse_timestamp(manifest["current_evidence_cutoff"], "cutoff")
    if cutoff < end:
        add("coverage-cutoff", "Evidence Integration", "Recover contiguous coverage before advancing cutoff",
            cutoff=cutoff.isoformat(), expected=end.isoformat())
    return {"role":"OPERATIONAL_RECOVERY_QUEUE_NOT_EVIDENCE_AUTHORITY", "as_of":now.isoformat(),
            "sequence":tip["sequence"], "cutoff":cutoff.isoformat(), "expected_window_end":end.isoformat(),
            "outstanding":queue, "complete":not queue}


def main():
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--github-snapshot", type=Path)
    mode.add_argument("--collect-github", action="store_true")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        manifest = json.loads((ROOT / "data/canonical-ledger/manifest-v2.json").read_text())
        snapshot = collect_snapshot(manifest) if args.collect_github else json.loads(args.github_snapshot.read_text())
        report = intake.validate_repository()
        result = inventory(report, manifest, snapshot["refs"], snapshot["prs"], snapshot["issues"], snapshot["pages"],
                           datetime.now(LOCAL), snapshot_errors=snapshot.get("errors", []))
    except Exception as exc:
        result = {"role":"OPERATIONAL_RECOVERY_QUEUE_NOT_EVIDENCE_AUTHORITY",
                  "as_of":datetime.now(LOCAL).isoformat(), "complete":False,
                  "outstanding":[{"key":"inventory-execution-error", "lane":"Engineering Governance",
                                  "action":"Recover failed inventory execution", "evidence":{"error":type(exc).__name__}}]}
    args.output.write_text(json.dumps(result, indent=2)+"\n")
    print(json.dumps(result, indent=2))
    return 0 if result["complete"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
