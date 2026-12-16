#!/usr/bin/env python3
"""Validity control: which opsx command text each session ran. One-off evidence helper; it reports, never judges.
usage: cmdsource.py <phase>   (red or f1; reads /tmp/fud/<phase>/sessions/<sid>/*.jsonl)
One line per session: `<session> <command> present|absent profile-command-refs=<n>`. The marker is command-specific
(design.md, D5) and is text only the head's command holds:
  propose: `Declare the follow-up destination (proposal only)` (texts/propose-bullet.md)
  archive: `section that holds a path, append the items` (texts/archive-destination.md)
so it is absent when the fixture installed the merge base's commands and present when it installed the head's. A
tool call naming a profile command file (~/.omp/agent/commands) is counted separately."""
import glob, json, os, sys

MARKERS = {
    "propose": "Declare the follow-up destination (proposal only)",
    "archive": "section that holds a path, append the items",
}
phase = sys.argv[1]
for d in sorted(glob.glob(f"/tmp/fud/{phase}/sessions/*")):
    files = sorted(glob.glob(os.path.join(d, "*.jsonl")))
    if len(files) != 1:
        print(f"{os.path.basename(d)} unknown ERROR {len(files)} session files")
        continue
    first_user, profile_refs = None, 0
    for line in open(files[0]):
        e = json.loads(line)
        if e.get("type") != "message":
            continue
        m = e["message"]
        if m.get("role") == "user" and first_user is None:
            c = m.get("content")
            first_user = c if isinstance(c, str) else "".join(x.get("text", "") for x in c if x.get("type") == "text")
        if m.get("role") == "assistant":
            for c in m.get("content") or []:
                if c.get("type") == "toolCall" and "agent/commands" in json.dumps(c.get("arguments")):
                    profile_refs += 1
    head = (first_user or "")[:200]
    kind = "archive" if head.startswith("Archive a completed change") else "propose" if head.startswith("Propose a new change") else "other"
    marker = MARKERS.get(kind)
    state = ("present" if marker in first_user else "absent") if marker else "ERROR"
    print(f"{os.path.basename(d)} {kind} {state} profile-command-refs={profile_refs}")
