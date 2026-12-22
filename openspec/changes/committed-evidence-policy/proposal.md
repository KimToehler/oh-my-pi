# Proposal

## Why

On 2026-12-22, 53,475 raw evidence files (1,057 MB) were removed from the trees of the three repositories that use the gate (this one, onara and weaver), because no gate record bound them and no report needed them. Nothing stops them from coming back: every file below `evidence/gate/` is addable, no check looks at size or type, and the gate instructions tell sessions to keep complete captures. In this public repository, 171 of the removed files also held session captures with private source or personal instructions.

## What Changes

- Committed gate evidence follows one policy: listed file types only, at most 128 KiB per text file, 512 KiB per image, 200 files and 4 MiB per evidence directory, and no omp session transcript under any name.
- A new check applies the policy to one evidence directory. `gate-convergence.mjs snapshot` runs it before a wave can dispatch a reviewer, and `validate-gate-record.mjs` runs it before a record passes. **BREAKING** for a gate that is open when this is installed: a change whose evidence directory breaks the policy is refused until the files are removed.
- `.gitignore` and the block the team-config README gives to projects become an allow list of those file types below `evidence/gate/`.
- Raw captures get a local, git-ignored place in the main checkout, `.omp/team-config/evidence/raw/<slug>/`, which removing the worktree does not delete. A command creates and prints it, and refuses where git would track it.
- The gate instructions and the `evidence-discipline` rule say what a committed report holds (command, exit code, the output lines that decide the verdict) and where the raw output goes.

Not in this change: git history, evidence that is already on a default branch, and the `.gitignore` files of onara and weaver, which are edited in those repositories after the merge.

## Capabilities

### New Capabilities
- `committed-evidence`: which evidence files a change may commit, how the gate enforces it, and where raw captures stay.

### Modified Capabilities
- `gate-workspace-layout`: the ignore policy below `evidence/gate/` admits listed file types only, and `evidence/raw/` is always ignored.

## Impact

- `team-config/agent/skills/review-work/scripts/`: new `evidence-policy.mjs` with its test; `gate-layout.mjs`, `gate-convergence.mjs`, `validate-gate-record.mjs` and their tests.
- `team-config/agent/skills/review-work/references/`: `phase-1-qa.md`, `fix-waves.md`, `phase-5-record.md`, `change-verification.md`; `team-config/agent/rules/evidence-discipline.md`.
- `.gitignore`, `team-config/README.md`, a new test in `team-config/tests/`.
- Record schema, trailers and ledger events are unchanged. A record already merged into a default branch is settled and is not checked again.

## Follow-ups destination

none (this change is no slice of a plan or roadmap, and no document it names has a `## Follow-ups` section)
