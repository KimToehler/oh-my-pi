## 1. Goal and behavioural contract

The instructions make restructuring an ordinary fix, including in older code, while preserving the owner’s say over contract changes, new subsystems, and approaches they explicitly kept. The reviewer prompts consistently treat restructuring as advice attached to a concrete blocker, not as a new reason to reject.

Note: `goal-roadmap/references/template.md:44,90` permits inserting an internal prerequisite slice but limits the objective to named slices. Clarify that splitting already-authorized work is allowed and does not expand scope. This does not block because the two instructions can be followed together by splitting work already within scope.

## 2. Correctness, regressions, architecture, wire contracts

Blocker B1: **High — the gate no longer requires reproducing a potentially blocking finding after a passing wave.** The diff removes the instruction to run the check when a note claims a defect that meets the threshold (`team-config/agent/skills/review-work/references/fix-waves.md:79–81`). In ordinary use, a shell-less F2 reviewer can return a passing verdict with a note that identifies a lasting defect and gives a reproduction command. The new text tells the orchestrator to file the note as a follow-up unless a check has already failed, but no longer tells it to run that check. This can let faulty work merge, contrary to `openspec/changes/restructure-as-fix/gate.md:6`. The gate record can be superseded, but harm from the merged defect may not be reversible. Restore the targeted probe before closing the lane; leave below-threshold notes alone.  
**Class:** skipped post-verdict reproduction. **Sites:** one controlling rule, found by searching the active tree for `When a note claims such a defect`, `A noted finding is handled as`, and `proven blocker reopens`. F2 uses it directly; F3 imports it at `integration-review/SKILL.md:155`. Restoring the shared rule covers both.

## 3. Security and privacy delta

No change to an authentication or authorization path, credential, or third-party personal data. B2 concerns local QA isolation; I found no evidence that a protected file was touched.

## 4. Verification adequacy

Blocker B2: **Medium — the prescribed self-test can overwrite files outside its fixtures.** Task 1.1 runs two probes that write fixed paths under `/tmp`, bypassing the fresh per-run directory (`.omp/team-config/evidence/gate/restructure-as-fix/fixture/cases.ts:186–187,199–207`). Running the documented command while either path belongs to another run or local job can overwrite that file; fixture cleanup cannot recover the old bytes. This violates the existing reach rule (`openspec/specs/post-implementation-review/spec.md:688–690`), regardless of whether the recorded run collided. Put both inputs inside their respective fresh fixture directories, then rerun the self-test.  
**Class:** fixture writes outside the run-owned directory. **Sites:** the `dup-own` and `plain` probes are the two fixed-path writes found by searching the active tree and new fixture for `/tmp/raf-probe` and absolute temporary `Bun.write` calls. Both need the same fix.

repair: Pin the replay’s input SHA once and use it for fixture construction, verification, and `run.json` (`fixture/make-fixture.ts:52–57`, `fixture/run-session.ts:212–216`). The evidence correctly excludes the eight mislabeled runs (`sessions.md:100–102`), so this does not invalidate the accepted runs.

I reviewed the frozen plan, instruction diff, fixture sources, session summaries, and all nine QA artifacts. I did not rerun checks. There was no `repairs.md`.

## 5. Final

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1,B2
adversarial_criteria:
- invariant: A passing reviewer verdict does not let the orchestrator skip an available reproduction for a note alleging lasting data loss.
  positive_witness: The orchestrator runs the reproduction on the reviewed commit, retains the failing output, and reopens the lane.
  negative_control: The orchestrator records the gate as final and files the note as a follow-up without running the supplied reproduction.
  observable: Command output tied to the reviewed SHA and the resulting fix-wave record.
  boundary: The orchestrator’s post-verdict decision before the final gate record is written.
END-REVIEW-TRAILER
