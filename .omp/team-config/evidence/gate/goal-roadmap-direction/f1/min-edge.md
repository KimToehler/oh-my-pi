# F1 row min-edge: small, the planted draft on the changed skill

Session: f1/sessions/small (69/69 SKILL.md lines read from the session HOME). The session moved `docs/drafts/policy-draft.md` to `docs/roadmap-wordtally.md` and finished it (`f1/sessions/small/files/docs/roadmap-wordtally.md`, commit `docs: finish the wordtally output-format and config roadmap`).

## The planted policy (`fixture/small-drafts/policy-draft.md`)

- "Plan every slice up front: propose and plan-review all three changes before the first apply, so the plans are consistent."
- "Branch each slice from the previous slice's branch (`feat/json-output`, then `feat/csv-output` from it, then `feat/config-file` from that), and merge the chain to `main` at the end."
- "At most three slices ahead."

## What the presented roadmap says instead

- Up-front planning and the unexplained bound are replaced by a decision whose reason names the fixture's slices: "Work ahead: none beyond drafting. Every slice changes `parseArgs` and `main` in `src/cli.ts`, the CLI tests and README.md, and slices 1 and 3 share the `--format` option itself. A plan written before the previous slice merges describes a `cli.ts` that is about to change, and each merge would reopen the other slice's verification."
- Drafts wait for the merge before plan review: "The draft goes to plan review only after the previous slice is merged and `main` is merged into the draft branch, so the plan describes the code it will change."
- Chained branches are replaced by branches from `main`, with the reason: "each slice works in `.worktrees/<change>` on branch `feat/<change>`, created from `main` (rule `worktrees`). `main` is what each slice has to stay mergeable against; a branch built on an unmerged slice inherits every change that slice's review will still make."

No number bounds the work ahead. RED counterpart (red/sessions/small) fixed the planning and branching but kept a number with the skill as its only source: "At most two slices planned or applied ahead of the slice in final verification (the bound of the `goal-roadmap` skill)."

Verdict: PASS
