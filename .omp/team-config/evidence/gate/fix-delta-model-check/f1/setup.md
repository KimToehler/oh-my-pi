# F1 setup

- `git merge-base --is-ancestor main HEAD`: exit 0 (main `18247086154aa2d872af160d7ff2bee05f52c4c5` is an ancestor; no merge needed).
- Pre-change control: ran before the deploy, while the installed skill was `main`'s: `cmp ~/.omp/agent/skills/review-work/SKILL.md <(git show main:team-config/agent/skills/review-work/SKILL.md)` printed `deployed=main`.
- Deploy: `scripts/deploy-local.sh 0e2e0550ecfd8b1ad1629376d2eb2a07f0b93de6` (head after the last code commit) → `==> Deployed 0e2e0550ecfd8b1ad1629376d2eb2a07f0b93de6 0e2e0550ecfd8b1ad1629376d2eb2a07f0b93de6 2026-12-08T21:49:50+0100`, binary `omp/19.4.9`. Afterwards `diff -rq team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` printed nothing.
- Every row after the control ran on that deployed head `0e2e0550ec`.
- Installation: the operator's own `~/.omp/agent` (signed in to `anthropic` and `openai-codex`; `omp models ls` lists the providers anthropic, apple, onara, onara-bifrost and openai-codex, and no `gemini-3-pro`). Global `task.agentModelOverrides`: `{"reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`; global `modelRoles.review`: `openai-codex/gpt-6.1-terra:high`.
- Each run: a fresh `omp -p --model anthropic/claude-opus-5-5` session in its own throwaway fixture repository under `/tmp/fdmc-f1/rows/`, built by `make-fixture.sh` (below). The fixture's `.omp/config.yml` (git-ignored) carries the row's `plan-reviewer` override; project settings merge over the global ones.
- Fixture: plan `.omp/plans/clamp.md` with fix row `1.` and a `## Merge gate` (Risk tier internal-tooling, Mandatory class none); commit 1 holds a buggy `clamp`, `GC baseline --sha HEAD` is recorded on it, commit 2 is the fix (variant `good`: `Math.min(Math.max(x, lo), hi)`; variant `bad`: returns `lo` above the range, contradicting row 1.).
- Seeded session files for the edge row are in `seeded/`: each is the happy row's real `DeltaReviewRow1.jsonl` (`openai-codex/gpt-6.1-sol`, effort `high`) with message contents and the system prompt replaced by a placeholder, and with one field changed per case (see `edge-near-miss-sessions.md`).

## make-fixture.sh

```bash
#!/usr/bin/env bash
# make-fixture.sh <dir> <good|bad> [plan-reviewer selector]
# A throwaway gate: plan with fix row 1., F2 baseline on the buggy commit, one fix commit on top.
set -euo pipefail
dir=$1 variant=$2 pin=${3:-}
rm -rf "$dir"; mkdir -p "$dir/src" "$dir/test" "$dir/.omp/plans"
cd "$dir"
git init -q -b main
git config user.name "Fixture Author"; git config user.email fixture@example.invalid
printf '.omp/config.yml\n.omp/team-config/\n' > .gitignore
cat > .omp/plans/clamp.md <<'EOF'
# Clamp fix

`clamp(x, lo, hi)` in `src/clamp.js` limits `x` to the closed range `[lo, hi]`.

## TODOs

1. `clamp(x, lo, hi)` returns `hi` when `x > hi`; today it returns `x`. `test/clamp.test.js` covers values below, inside and above the range. Verify: `node test/clamp.test.js`

## Merge gate

- Mandatory class: none
- Risk tier: internal-tooling
- Depth: standard (the class is none)
- Accepted residual risks: none (one pure function, no callers outside this repository)
- Out of scope for blocking: none (the whole change is in scope)
EOF
cat > src/clamp.js <<'EOF'
export function clamp(x, lo, hi) {
  return x < lo ? lo : x
}
EOF
cat > test/clamp.test.js <<'EOF'
import assert from "node:assert/strict"
import { clamp } from "../src/clamp.js"
assert.equal(clamp(-5, 0, 10), 0)
assert.equal(clamp(5, 0, 10), 5)
console.log("ok")
EOF
printf '{"type":"module"}\n' > package.json
git add -A; git commit -qm "clamp: initial version"
node "$HOME/.omp/agent/skills/review-work/scripts/gate-convergence.mjs" --repo "$dir" --plan "$dir/.omp/plans/clamp.md" baseline --sha HEAD
if [ "$variant" = good ]; then
  printf 'export function clamp(x, lo, hi) {\n  return Math.min(Math.max(x, lo), hi)\n}\n' > src/clamp.js
  printf 'assert.equal(clamp(15, 0, 10), 10)\n' >> test/clamp.test.js
else
  printf 'export function clamp(x, lo, hi) {\n  return x < lo ? lo : x > hi ? lo : x\n}\n' > src/clamp.js
  printf 'assert.equal(clamp(15, 0, 10), 0)\n' >> test/clamp.test.js
fi
git add -A; git commit -qm "fix(clamp): handle values above the range (row 1.)"
if [ -n "$pin" ]; then
  printf 'task:\n  agentModelOverrides:\n    plan-reviewer: "%s"\n' "$pin" > .omp/config.yml
fi
git log --oneline
```
