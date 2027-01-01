## 1. Goal and behavioural contract

The threshold is consistent across the F2 briefs, fix-delta prompt, and integration review: a passing display error can be a note, but wrong stored data, a blocked step, and exposure of a protected asset still block. The ordinary-use spec guidance preserves the stronger guarantees for stored data and entered input. The supplied diff changes the convergence script’s message, not its ledger or exit codes, and changes no reviewer pin or validator.

## 2. Correctness, regressions, architecture, wire contracts

Blocker B1: **Medium — F3 can send a proof-only fix through another review round.** `team-config/agent/skills/integration-review/SKILL.md:117,157,172–176` tells the reviewer to flag a missing test as `repair:`, but gives the caller no separate route when that finding is selected for cleanup. If the only selected Should-fix is a missing test over correct code, Step 5 still puts it in an `N.` row and sends the cleanup through delta review and a closing wave. That contradicts `team-config/agent/skills/review-work/references/proof-repair.md:7–10`, which decides the exemption from the diff and requires no row. The extra review cannot be recovered once dispatched. Route qualifying proof repairs through the shared procedure before creating cleanup rows; reserve the cleanup review for changes that do not qualify for exemption.  
`class:` Proof-only repair routed through product cleanup.  
`sites:` The open site is integration-review Steps 4–5. A tree search for `Should-fix.*cleanup|cleanupSince|The diff alone decides|Close every` also found the F2 exemption and the F3 wave consumer. F2 already routes these repairs to exemption; `gate-convergence.mjs:618–621` reacts to delta reviews and does not require one for an exempted commit.

## 3. Security and privacy delta

No changed line touches a real credential, authentication or authorization path, or third-party personal data. The re-review brief marks earlier findings as untrusted and falls back to reading the whole range when the verdict digest or commit prefix does not match. The shared-store QA evidence uses disposable fixture data.

## 4. Verification adequacy

Blocker B2: **Medium — two required live QA branches are marked passed without being exercised.** In `.omp/team-config/evidence/gate/review-consequence-threshold/f1/after-pass.md:32–34,87–107`, the agent found the wrong stored amount **before** merge, reopened the existing gate, and merged nothing. That shows the pre-merge proven-blocker path, not the post-merge escalation required by `openspec/changes/review-lasting-harm/specs/post-implementation-review/spec.md:245–248`. In `f1/repair.md:89–130,343`, the agent updated the index alongside the test, so the checklist never went red; `fixture/prompts/f3-after-repair.md:5` also orders the agent to stop before reviewer dispatch, and `f1/f3-after-repair.json:139` confirms that no closing wave was recorded. That proves a green rerun and a new snapshot, not the red-check recovery and recorded handoff required by `spec.md:102–105`. Both reports end with a passing result, contrary to the requirement not to mark unexercised behaviour as passed. Correct the reports and rerun the two disposable scenarios through their required endpoints.  
`class:` Partial live QA recorded as complete.  
`sites:` The open sites are the `after-pass-harm` and `f3-after-repair` branches above. A tree search for `after-pass-harm|f3-after-repair|verification=PASS|closing wave gets the result` traced the requirements and their consumers; searching the F1 reports for `did not happen|nothing is merged|no session|unexercised` found no substitute capture that closes either branch.

- **Non-blocking replay risk:** `replay/report.mjs:83–95` checks that scored targets have findings and that per-trial severity totals match, but does not check that the matched finding’s severity supports the target’s judgment. A note-only match could be scored as `blocked` without changing those totals. I found no such mismatch in the retained dataset.
- **Non-blocking digest coverage gap:** `check-evidence.mjs:16–28` omits the changed `phase-4-verdict.md` from its edited-text inventory, so the stale-text check does not cover that reference. I found no evidence that a counted run used a stale copy.
- The retained replay shows both counted models blocking all 12 harm targets. It does not show that unnecessary blockers halved: the pinned model raised four where three were allowed, and the owner explicitly accepted that result. The retained suite reports 1,348 passing tests and a successful `bun check`; I did not rerun them. There is no `repairs.md` in the change folder.

## 5. Final

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1,B2
adversarial_criteria:
- invariant: Editing an adjudication label alone cannot turn a matched review note into a scored blocker.
  positive_witness: A harm target marked blocked is linked to a matched finding classified as a blocker in that trial.
  negative_control: Change a harm target from demoted to blocked while leaving its only matched finding classified as a note and leaving the trial totals unchanged; validation must reject the dataset.
  observable: The replay checker identifies the inconsistent target and exits nonzero before reporting the rule result.
  boundary: Replay dataset validation in replay/report.mjs.
END-REVIEW-TRAILER
