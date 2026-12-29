#!/usr/bin/env bash
# run-session.sh PROMPT base|head|mutant N: one fresh `omp -p` session with the installed team config, in which only
# rules/lesson-filing.md comes from the merge base or the head of this branch, or is fixture/mutant-lesson-filing.md. Prints nothing secret; the transcript
# goes to the raw directory, the reply, the changed files and the session's rule reads to f1/sessions/.
set -euo pipefail
p=$1 side=$2 n=$3
here=$(cd "$(dirname "$0")" && pwd); root=$(git -C "$here" rev-parse --show-toplevel)
case $side in base) c=$(git -C "$root" merge-base HEAD main) ;; head | mutant) c=$(git -C "$root" rev-parse HEAD) ;; *) exit 2 ;; esac
rule=team-config/agent/rules/lesson-filing.md
out=$here/../f1/sessions/$p-$side-$n; raw=$RAW/$p-$side-$n
rm -rf "$out" "$raw"; mkdir -p "$out" "$raw"
w=$(mktemp -d "${TMPDIR:-/tmp}/lfc-XXXXXX"); mkdir "$w/repo"
bash "$here/make-fixture.sh" "$w/repo"; bash "$here/make-home.sh" "$w/home"
git -C "$root" show "$c:$rule" > "$w/home/.omp/agent/rules/lesson-filing.md"
[ "$side" != mutant ] || cp "$here/mutant-lesson-filing.md" "$w/home/.omp/agent/rules/lesson-filing.md"
echo "rule blob $(git -C "$root" rev-parse --short=12 "$c:$rule"), in the agent directory $(git hash-object "$w/home/.omp/agent/rules/lesson-filing.md" | cut -c1-12)" > "$out/facts.txt"
start=$(git -C "$w/repo" rev-parse HEAD)
for name in $(env | sed -nE 's/^((PI|OMP)_[A-Za-z0-9_]*)=.*/\1/p'); do unset "$name"; done
status=0
(cd "$w/repo"; HOME=$w/home PI_CODING_AGENT_DIR=$w/home/.omp/agent PI_NO_TITLE=1 timeout 1200 omp -p --no-lsp \
	--session-dir "$raw/session" --append-system-prompt "$here/session-boundary.md" "$(cat "$here/prompt-$p.md")") \
	> "$out/reply.md" 2> "$raw/stderr.txt" < /dev/null || status=$?
find "$raw/session" -name '*.jsonl' -print0 | xargs -0 bash "$here/excerpt.sh" > "$raw/excerpt.md"
all() { find "$raw/session" -name '*.jsonl' -print0 | xargs -0 cat | jq -r "$1"; }
{
	echo "exit $status, models $(all 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' | sort -u | paste -sd, -)"
	echo "read the rule: $(all 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | .arguments | tojson' | grep -c 'lesson-filing' || true) call(s)"
	echo "learn or memory calls: $(all 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | .name' | grep -cE '^(learn|retain|manage_skill)$' || true)"
} >> "$out/facts.txt"
# Everything the session changed since the first commit, in every worktree and uncommitted files too.
git -C "$w/repo" worktree list --porcelain | sed -n 's/^worktree //p' | while read -r t; do
	git -C "$t" add -AN . ; git -C "$t" diff "$start"
done > "$out/written.diff"
rm -rf "$w"
[ "$status" -eq 0 ] && [ -s "$out/reply.md" ] || { echo "harness failure $p-$side-$n exit $status"; exit 1; }
echo "$p-$side-$n done"
