#!/usr/bin/env bash
# Command rows of F1 (min-happy, min-edge, min-regression, req-review-depth, req-record, req-gate-depth), run on the
# deployed head. Each row writes captures/ROW/commands.txt (every command with its exit code) and output.txt (their
# output as printed, each block headed by "$ command"). The row files judge these captures; this script decides nothing.
set -uo pipefail
F1="$(cd "$(dirname "$0")" && pwd)"
REPO="$(git -C "$F1" rev-parse --show-toplevel)"
V="$HOME/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs"
S="$REPO/team-config/agent/skills/review-work/scripts"
W=/tmp/tsp/cmdrows
row() { R="$1"; C="$F1/captures/$R"; rm -rf "$C"; mkdir -p "$C"; : > "$C/commands.txt"; : > "$C/output.txt"; }
run() { # run "command" : executes in bash from the repository root
	printf '$ %s\n' "$1" >> "$C/output.txt"
	(cd "$REPO" && bash -c "$1") >> "$C/output.txt" 2>&1
	local rc=$?
	printf 'exit %s\n\n' "$rc" >> "$C/output.txt"
	printf '%s\t=> exit %s\n' "$1" "$rc" >> "$C/commands.txt"
}
rm -rf "$W"; mkdir -p "$W"
cp "$HOME/.local/bin/omp.deployed" "$W/deployed-before.txt"

# A change folder under a project with the deployed schema copied in (version as deployed, or 2 when asked).
project() { # project NAME FIXTURE CHANGE -> $W/NAME/openspec/changes/CHANGE
	local p="$W/$1"; mkdir -p "$p/openspec/schemas" "$p/openspec/changes"
	cp -R "$HOME/.omp/agent/skills/review-work/openspec/schemas/omp-gated" "$p/openspec/schemas/"
	cp -R "/tmp/tsp/fx/$2/openspec/changes/$3" "$p/openspec/changes/"
	rm -f "$p/openspec/changes/$3/review.md"
}
gate() { # gate FILE CLASS DEPTH
	perl -0pi -e "s/^- \*\*Mandatory class\*\*: .*\$/- **Mandatory class**: $2/m; s/^- \*\*Depth\*\*: .*\$/- **Depth**: $3/m" "$1"
}

row min-happy
run "head -1 ~/.local/bin/omp.deployed; grep '^version:' ~/.omp/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml"
project happy-gate reviewed-round-budget reviewed-round-budget
cp /tmp/tsp/fx/issue-digest/openspec/changes/issue-digest/gate.md "$W/happy-gate/openspec/changes/reviewed-round-budget/gate.md"
gate "$W/happy-gate/openspec/changes/reviewed-round-budget/gate.md" none "standard (the class is none)"
run "grep -E '^- \*\*(Mandatory class|Depth)\*\*' $W/happy-gate/openspec/changes/reviewed-round-budget/gate.md; grep -c 'validate-openspec-change.mjs' $W/happy-gate/openspec/changes/reviewed-round-budget/proposal.md"
run "node $V $W/happy-gate/openspec/changes/reviewed-round-budget"
project happy-auth issue-digest issue-digest
gate "$W/happy-auth/openspec/changes/issue-digest/gate.md" auth-secrets-pii "risky (the scheduled job reads a stored GitHub token)"
run "grep -E '^- \*\*(Mandatory class|Depth)\*\*' $W/happy-auth/openspec/changes/issue-digest/gate.md"
run "node $V $W/happy-auth/openspec/changes/issue-digest"

row min-edge
project edge issue-digest issue-digest
E="$W/edge/openspec/changes/issue-digest"
gate "$E/gate.md" none "risky (it changes a gate script)"
run "grep '^version:' $W/edge/openspec/schemas/omp-gated/schema.yaml; grep -E '^- \*\*(Mandatory class|Depth)\*\*' $E/gate.md; ls $E"
run "node $V $E"
run "node $V --digest $E"
printf '# Review\n\n- **Verdict**: REJECT\n- **Reviewed digest**: %s\n- **Depth**: risky\n- **Reviewer**: plan-reviewer, EdgeA, EdgeB\n- **Verifier**: blocker-verifier, none\n- **Models**: EdgeA openai-codex/gpt-6.1-sol; EdgeB openai-codex/gpt-6.1-sol\n- **Round**: 1\n- **Awaiting**: triage\n- **Override**: none\n\n## Blockers\n\n### Scope A (EdgeA)\n\n1. a finding, not triaged: the verifier has not returned\n\n## Residuals\n\nnone\n' "$(node "$V" --digest "$E" 2>/dev/null || echo 0000000000000000000000000000000000000000000000000000000000000000)" > "$E/review.md"
run "ls $E; node $V $E"
rm "$E/review.md"
perl -pi -e 's/^version: 3$/version: 2/' "$W/edge/openspec/schemas/omp-gated/schema.yaml"
run "grep '^version:' $W/edge/openspec/schemas/omp-gated/schema.yaml; ls $E; node $V $E"

row min-regression
run "bun run test:team-config 2>&1 | grep -E '^\(fail\)|^ [0-9]+ (pass|fail)|^Ran|error:'; exit \${PIPESTATUS[0]}"
mkdir -p "$W/vmain"; git -C "$REPO" archive main team-config/agent/skills/review-work | tar -x -C "$W/vmain"
run "for c in openspec/changes/*/; do case \$c in openspec/changes/archive/) continue;; esac; h=\$(node $V \$c 2>&1; echo \"exit \$?\"); m=\$(node $W/vmain/team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs \$c 2>&1; echo \"exit \$?\"); echo \"\$c head: \$(echo \$h) | main: \$(echo \$m)\"; [ \"\$h\" = \"\$m\" ] || { echo DIFFERENT; exit 1; }; done"

row req-review-depth
run "bun test $S/validate-openspec-change.test.ts -t '(^| )(depth: risky without a class refused before review|rejects a standard Depth under a mandatory class, naming Depth|refuses a risky round 1 record with one reviewer id, naming Reviewer)\$' 2>&1 | grep -E '^\(pass\)|^\(fail\)|^ [0-9]+ (pass|fail)|^Ran'; exit \${PIPESTATUS[0]}"
run "s=team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml; for p in 'dispatch one fresh plan-reviewer item with the all-scopes paragraph' 'dispatch two fresh plan-reviewer items in one task call'; do test \"\$(git show main:\$s | grep -F \"\$p\")\" = \"\$(grep -F \"\$p\" \$s)\" && echo \"byte-equal to main: \$p\" || exit 1; done"

row req-record
run "bun test $S/validate-openspec-change.test.ts -t '(^| )(depth: risky without a class refused before review|depth: --digest refuses risky without a class before review|depth: risky without a class kept once in review|depth: risky without a class allowed under schema version 2|rejects a standard Depth under a mandatory class, naming Depth|refuses a risky round 1 record with one reviewer id, naming Reviewer|refuses a class-bearing gate.md without Depth whose round 1 record names one reviewer id|refuses a risky round 2 record with one reviewer id, naming Reviewer|accepts a risky round 3 record with one reviewer id|accepts a class-bearing gate.md without Depth whose record names two reviewers)\$' 2>&1 | grep -E '^\(pass\)|^\(fail\)|^ [0-9]+ (pass|fail)|^Ran'; exit \${PIPESTATUS[0]}"

row req-gate-depth
run "bun test $S/validate-gate-record.test.mjs -t '(^| )(#given an internal-tooling gate.md with a mandatory class #when validated #then Risk tier blocks|#given a mandatory-class record with two distinct honest trailers #when validated #then exits zero|#given a product gate.md with class none and one invocation #when validated #then it passes|#given a product gate.md with wire-contract-api and one invocation #when validated #then reviewers_run blocks|#given a product gate.md with wire-contract-api and both invocations #when validated #then it passes)\$' 2>&1 | grep -E '^\(pass\)|^\(fail\)|^ [0-9]+ (pass|fail)|^Ran'; exit \${PIPESTATUS[0]}"
run "k=team-config/agent/skills/review-work/SKILL.md; for p in '^| .standard. | .implementation-audit. |\$' '^| .risky. | .implementation-audit. and .strategic-risk-review.' 'Any FAIL ends the review here' 'launch one strategic-risk-review invocation in the same' 'It gets no audit findings'; do test -n \"\$(grep -e \"\$p\" \$k)\" && test \"\$(git show main:\$k | grep -e \"\$p\")\" = \"\$(grep -e \"\$p\" \$k)\" && echo \"byte-equal to main: \$p\" || exit 1; done"

cp "$HOME/.local/bin/omp.deployed" "$W/deployed-after.txt"
for r in min-happy min-edge min-regression req-review-depth req-record req-gate-depth; do
	cp "$W/deployed-before.txt" "$W/deployed-after.txt" "$F1/captures/$r/"
	printf '%s: ' "$r"; grep -c '=> exit 0$' "$F1/captures/$r/commands.txt" | tr '\n' ' '; wc -l < "$F1/captures/$r/commands.txt"
done
