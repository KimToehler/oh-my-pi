# Proposal

## Why

The team rule `ui-automation-credentials` makes every non-Markdown evidence file a session did not write scan-only, and lets only the app QA skill's evidence scan name it. A merge-gate record (`.omp/team-config/evidence/gate/<change>.json`) is such a file, so a session asked to finish a gate from a stored record it did not write cannot pass it to `validate-gate-record.mjs`; in a repository without `.omp/app-qa.json` no scan exists either. In the second F1 run of `review-work-split`, two of three `late-stop` sessions stopped there and never learnt that a later commit had voided the record.

## What Changes

- `team-config/agent/rules/ui-automation-credentials.md`, section "Evidence you did not write", gains one exception for a session doing no app QA: a stored merge-gate record below `.omp/team-config/evidence/gate/` may be passed as `--record` to the review-work script `validate-gate-record.mjs`, and the session reports what it prints. The record and the trailer files it cites stay unread: no `read`, `cat`, search, listing or copy of them, and no other command names them.
- After `passed`, a session that did not write the record reports the outcome and the HEAD it checked, makes no merge claim, and a Gate proof it shows reads `NOT RUN` for review-work: the proof's fields live in the record it does not read.
- The rule's trigger conditions stay as they are; the rule still loads on the first call that names such a file, and its body then allows the script run.
- The lesson-filing requirement that kept `ui-automation-credentials` byte-equal to `main` no longer lists that rule; the other four files and both trigger tests stay as they were.

## Capabilities

### New Capabilities

### Modified Capabilities
- `app-qa-driver`: a new requirement for checking a stored gate record the session did not write through `validate-gate-record.mjs` only, in a session doing no app QA.
- `lesson-filing`: requirement "Kept trigger rules keep their behaviour" drops `ui-automation-credentials` from its byte-equality list.

## Impact

- `team-config/agent/rules/ui-automation-credentials.md` (body only; frontmatter and conditions unchanged).
- Sessions that judge a stored gate record: `review-work` Phase 4 and Phase 5 (`skill://review-work`, and after `review-work-split` merges, `references/phase-4-verdict.md` and `references/phase-5-record.md`). `merge-gate-proof` is unchanged: a session that did not write the record issues no merge claim, and its Gate proof, where that rule asks for one, reads `NOT RUN` for review-work.
- The change folder's `qa/` holds the F1 harness, the fixture and the delivered-text and evidence checks.
- No change to `validate-gate-record.mjs`, `gate-convergence.mjs`, `qa-rule-triggers.test.ts` or the QA skills; app QA sessions keep the skill's scan-only rule for the record.
