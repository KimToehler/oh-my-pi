# Delivered instruction text against main's instruction-writing rule

Rule: `team-config/agent/rules/instruction-writing.md` and spec `openspec/specs/team-instruction-text/spec.md` (merged into this branch with `main` at b2832d896b, an ancestor of the reviewed head).
Texts: the diff `b2832d896b...b6464ff22a` of `plan-reviewer.md`, `blocker-verifier.md`, the `omp-gated` `schema.yaml` and `templates/review.md`, `references/openspec-planning.md` and `references/phase-2-briefs.md`.

## Mechanical checks (command output)

- `git diff -U0 <base>...HEAD -- <texts> | grep '^+' | grep -cE 'MUST|NEVER|ALWAYS|CRITICAL|IMPORTANT|non-negotiable|always'`: 0. The change adds no all-caps obligation and no emphasis word.
- Removed: `At most 5` (plan-reviewer `notes` description) and `Up to 5` (its output section). These are the note caps that the S6 audit's finding A-02, quoted in the rule, names as read literally.
- Numbers added: `3.`, `4.` and `4:`. These only refer to review_scope item 3, verifier condition 4 and audit section 4. None is a quota.
- `bun test team-config/tests/obligations.test.ts`: 7 pass, 0 fail (`fix-4.1-verify.txt`). The ledger has no row to add.

## Reading against the rule

- Goal and reason are given with each new obligation:
  - D1/D3 say why a proof-mechanics defect is a note: apply repairs it under a record, and F2 judges the repair.
  - The cost sentence names the trade-off: a note reaches the implementer, while a blocker costs a round.
  - The apply instruction says why another plan edit stops the run: it makes the review stale.
- Order is spelled out only in the apply repair steps. There the order is the point: the failing run has to exist before the record cites it, and `--reviewed` checks the record against that.
- The only reason not stated in the same section is in the apply instruction: "Write checker scripts ... outside the change folder". Its reason, that the review binds the folder's bytes, is given in `openspec-planning.md`. This is a note, not a defect. design.md D6 quotes the text verbatim, so changing it would mean a plan edit.

Result: PASS
