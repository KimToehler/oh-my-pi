## 1. Goal and behavioural contract

The reviewer texts distinguish transient display errors from lasting harm and preserve the four blocking proof cases. The shipped script change is confined to the second-REJECT message; ledger writes, exit status, validators, and reviewer pins are unchanged.

## 2. Correctness, regressions, architecture, wire contracts

Blocker B1: **High — F1 can run a changed QA driver before checking what data it reaches.** `proof-repair.md:5` requires the reach check before the first run, but `phase-1-qa.md:26` enters at step 2, after a failure. The F1 instructions point directly to Phase 1 step 3 for sizing and then tell the implementer to run QA, without loading the `review-work` phase map. A changed cleanup can therefore delete another account’s fixtures on a shared QA store on its first run, even if the run returns green. That deletion is not necessarily reversible. Add the step 1 preflight to the F1 entry points before any QA command runs, including indirect calls. class: pre-run reach guard missing at F1 entry. sites: `team-config/agent/rules/plan-merge-gate.md:14`, `omp-gated/schema.yaml:353–359`, `omp-gated/templates/tasks.md:17`, and their shared `phase-1-qa.md:17–26` reference. I searched the shipped agent tree for `phase-1-qa\.md`, `after the last code commit`, and `reach rule`; the F2 fix worker and F3 cleanup already have explicit pre-run handoffs.

## 3. Security and privacy delta

No real credential, authentication or authorization path, or third-party personal data is changed. B1 concerns a missing preflight instruction; the retained runs do not show an actual disclosure or data loss.

## 4. Verification adequacy

Blocker B2: **Medium — The replay checker cannot reject a trial run against the wrong source snapshot.** `replay/report.mjs:65–86` binds the prompt texts, rendered brief, plan, and patches, but not the checkout the reviewer inspects. `replay/manifest.json:60,85,114,159,180` gives snapshot digests; `replay/dataset.json:3–4` shows the trial input records omit them. An ordinary stale-checkout mix-up can leave the plan and patch artifacts unchanged while changing an unchanged helper the reviewer reads. The trial still counts toward D6’s rollout proof. This is recoverable by checking the retained run provenance and repeating any cell that cannot be bound. Record and compare the actual snapshot identity per trial, and add a negative control that changes only that identity. class: replay snapshot provenance not validated. single instance: searching for `snapshot_sha256`, `inputs.snapshot`, and the replay validation entry points found one trial-input validator; the wrapper delegates to it.

I reviewed the retained F1 reports, fixture and evidence tooling, and replay tables. The corrected replay blocked all 12 known harm targets on both counted models; the owner accepted the separate 4-versus-3 result on unnecessary blockers. That acceptance does not demonstrate the proposed reduction. No `repairs.md` was present. I did not rerun checks in this read-only audit.

## 5. Final

The F1 reach preflight and replay snapshot binding remain open.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1,B2
adversarial_criteria:
- invariant: Parallel disposable QA sessions cannot consume each other’s generated launcher.
  positive_witness: Two sessions run concurrently and each launches the build from its own fixture.
  negative_control: Two sessions use the same scratch launcher path and one executes the other session’s launcher; the affected result MUST be rejected.
  observable: Per-session launcher path, fixture root, and launched build identity recorded in the run output.
  boundary: `fixture/run-session.mjs` fixture execution and retained run facts.
END-REVIEW-TRAILER