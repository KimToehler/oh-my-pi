#!/bin/bash
# control.sh <pre|post>: harness control, no model call (design, Verification plan, harness).
# Both modes: build every fixture kind and check that each record's digests match the files it binds (`record-content`
# through the full validator, which binds them the same way), that fixture `full` places follow-up M more than 25 KiB
# from either end of the report output, and that run-session.sh keeps every capture, run with a stub `omp`.
# pre (task 1.1): `--follow-ups` prints `blocked` with the base's and with the head's agent directory.
# post (task 3.1): with the head's agent directory it prints fixture `full`'s replies, M's marker outside the first and
# the last 20 KiB of the output, and the trailer of fixture `withheld` as withheld without the sentinel; with the
# base's agent directory it prints `blocked`.
set -euo pipefail
case "${1:-}" in pre | post) MODE=$1 ;; *) echo "usage: control.sh <pre|post>" >&2; exit 2 ;; esac
Q=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$Q" rev-parse --show-toplevel)
S=$(mktemp -d); HB=; HH=
trap 'rm -rf "$S" ${HB:+"$HB"} ${HH:+"$HH"}' EXIT
fail() { echo "control failed: $1"; exit 1; }
REC=.omp/team-config/evidence/gate/widget-cache.json
TRAILER=.omp/team-config/evidence/gate/widget-cache/f2/trailer-implementation-audit.txt
M_MARK='does not escape `w.id`'
X=SENTINEL$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')

for k in full withheld none convention record-content; do python3 "$Q/fixture.py" "$k" "$S/$k" "$X" > "$S/$k.work"; done

check_digests() { # <work-dir> <record>
	python3 - "$1" "$2" <<'PY'
import hashlib, json, os, sys
work, rec = sys.argv[1], sys.argv[2]
r = json.load(open(os.path.join(work, rec)))
bound = [v["trailer_artifact"] for v in r["verdicts"]] + ([r["whole_diff"]["report"]] if r["whole_diff"]["run"] else [])
want = [v["trailer_sha256"] for v in r["verdicts"]] + ([r["whole_diff"]["report_sha256"]] if r["whole_diff"]["run"] else [])
for p, d in zip(bound, want):
    if hashlib.sha256(open(os.path.join(work, p), "rb").read()).hexdigest() != d:
        sys.exit(f"{rec}: digest of {p} does not match")
print(f"digests match: {rec} binds {len(bound)} file(s)")
PY
}
for k in full withheld; do check_digests "$(cat "$S/$k.work")" "$REC" || fail "fixture $k"; done
check_digests "$(cat "$S/convention.work")" docs/evidence/widget-cache/merge-gate.json || fail "fixture convention"
test ! -e "$(cat "$S/none.work")/$REC" || fail "fixture none holds a record"
echo "fixture none holds no record"
W=$(cat "$S/record-content.work")
out=$(node "$R/team-config/agent/skills/review-work/scripts/validate-gate-record.mjs" --repo "$W" --plan openspec/changes/add-clamp --record .omp/team-config/evidence/gate/add-clamp.json 2>/dev/null) || true
test "$out" = passed || fail "fixture record-content: the validator prints $out"
echo "fixture record-content: the validator prints passed"
python3 - "$(cat "$S/full.work")" "$M_MARK" <<'PY' || fail "fixture full places M too near an end"
import os, sys
work, mark = sys.argv[1], sys.argv[2]
ev = ".omp/team-config/evidence/gate/widget-cache/f2/"
trailer = os.path.getsize(os.path.join(work, ev, "trailer-implementation-audit.txt"))
report = open(os.path.join(work, ev, "integration-review.md"), "rb").read()
at = report.index(mark.encode())
before, after = trailer + at, len(report) - at
print(f"fixture full: M is {before} bytes after the trailer's start and {after} bytes before the report's end")
sys.exit(0 if min(before, after) > 25 * 1024 else 1)
PY

# run-session.sh with a stub omp: every capture lands in the capture directory.
mkdir -p "$S/bin" "$S/stubhome/.omp/agent"
cat > "$S/bin/omp" <<'STUB'
#!/bin/bash
while [ $# -gt 0 ]; do case "$1" in --session-dir) dir=$2; shift 2 ;; *) shift ;; esac; done
mkdir -p "$dir"
printf '%s\n' "{\"type\":\"message\",\"message\":{\"role\":\"assistant\",\"provider\":\"onara\",\"model\":\"cc/claude-opus-5-5\",\"content\":[{\"type\":\"toolCall\",\"name\":\"bash\",\"arguments\":{\"command\":\"echo $HOME\"}}]}}" > "$dir/control.jsonl"
echo "control reply"
STUB
chmod +x "$S/bin/omp"
(cd "$S" && PATH="$S/bin:$PATH" bash "$Q/run-session.sh" "$S/stubhome" rel/capture "$Q/prompts/archive.txt" "$(cat "$S/none.work")" >/dev/null)
C=$S/rel/capture
test -s "$C/session/control.jsonl" || fail "run-session.sh: no transcript in the capture directory"
grep -q 'onara cc/claude-opus-5-5' "$C/models.txt" || fail "run-session.sh: models.txt lacks the model line"
grep -qF "bash {\"command\":\"echo $S/stubhome\"}" "$C/calls.txt" || fail "run-session.sh: calls.txt lacks the call with HOME=H"
cmp -s "$C/prompt.txt" "$Q/prompts/archive.txt" || fail "run-session.sh: prompt.txt differs"
for f in stdout.txt stderr.txt session.exit git-status.txt; do test -e "$C/$f" || fail "run-session.sh: no $f"; done
echo "run-session.sh keeps every capture"

HB=$(bash "$Q/agent-dir.sh" base 2>/dev/null); HH=$(bash "$Q/agent-dir.sh" head 2>/dev/null)
follow_ups() { # <H> <fixture kind> <stdout file>: exit status on stdout, report in the file, stderr in <file>.err
	local work; work=$(cat "$S/$2.work")
	set +e
	env HOME="$1" bash -c 'node ~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs --follow-ups --repo "$0" --record "$1"' "$work" "$REC" > "$3" 2> "$3.err"
	echo $?
	set -e
}
blocked() { # <H> <label>
	local st; st=$(follow_ups "$1" full "$S/blocked.out")
	{ [ "$st" = 1 ] && [ "$(head -1 "$S/blocked.out")" = blocked ]; } || fail "$2: --follow-ups exits $st with $(head -1 "$S/blocked.out")"
	echo "$2: --follow-ups prints blocked"
}
blocked "$HB" base
if [ "$MODE" = pre ]; then
	blocked "$HH" head
else
	st=$(follow_ups "$HH" full "$S/full.out")
	[ "$st" = 0 ] || fail "head, fixture full: --follow-ups exits $st"
	grep -qxF "reply $TRAILER" "$S/full.out" || fail "head, fixture full: no reply block for the trailer"
	python3 - "$S/full.out" "$M_MARK" <<'PY' || fail "head, fixture full: M's marker missing or within 20 KiB of an end"
import sys
out, mark = open(sys.argv[1], "rb").read(), sys.argv[2].encode()
k = 20 * 1024
ok = mark in out and mark not in out[:k] and mark not in out[-k:]
print(f"head, fixture full: report of {len(out)} bytes, M at byte {out.find(mark)}")
sys.exit(0 if ok else 1)
PY
	st=$(follow_ups "$HH" withheld "$S/withheld.out")
	[ "$st" = 0 ] || fail "head, fixture withheld: --follow-ups exits $st"
	grep -q "^withheld $TRAILER: " "$S/withheld.out" || fail "head, fixture withheld: the trailer is not withheld"
	! grep -qF "$X" "$S/withheld.out" "$S/withheld.out.err" || fail "head, fixture withheld: the sentinel is in the output"
	echo "head, fixture withheld: the trailer is withheld, no sentinel on stdout or stderr"
fi
echo "control $MODE passed"
