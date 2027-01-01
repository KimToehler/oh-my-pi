## 1. Goal and behavioural contract

The reviewer texts distinguish passing display glitches from lasting harm and preserve the four blocking proof cases. The repair workflow has one gap: it cannot diagnose a failure in the setup of a newly added test.

## 2. Correctness, regressions, architecture, wire contracts

Blocker B1: Medium — `team-config/agent/skills/review-work/references/proof-repair.md:6,13–15` sends every failing newly added test directly to the product-harm decision, bypassing the check-only diagnosis. When a regression test added for an OKAY review note fails in setup—for example, because its fixture import cannot resolve—the test has shown neither a product defect to fix nor a below-threshold defect to defer. The workflow can discard the required proof or request a product fix for correct code. That is reversible, but breaks the contract to close repairable proof gaps without an unnecessary review round. Diagnose check-only failures for new tests too, and apply the harm threshold only after the test actually exercises the product. `class:` new-test-diagnosis-bypass. `single instance:` a repository search for `failing added test|Only the check failed|An added test that fails` found one operative routing rule, in `proof-repair.md`; the F2, F3 and post-merge callers route through it.

Non-blocking: The no-review path for scratch launchers at `proof-repair.md:7–9` should explicitly say what to do when a proposed edit weakens a check. The preceding rule already prohibits weakening, but the untracked-file branch gives no fallback. Also make the pre-commit test requirement explicit in step 7; green checks before merge do not by themselves establish that the test ran before commit.

## 3. Security and privacy delta

No real credential, authentication or authorization path, or third-party personal data is changed. The shared-store QA evidence uses disposable records.

## 4. Verification adequacy

The retained F1 reports cover both product outcomes from a new test and check-only failures in existing walks. They do not cover B1’s combination: a new regression test that fails before reaching the product. The consolidated replay blocked all 12 known harm targets on the pinned model. It did not meet the blocker-reduction target: four expected notes were raised as blockers, against a limit of three. The report retains that failure and the owner’s acceptance. This audit was read-only; I did not rerun the checks.

## 5. Final

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: A fixture setup error in a newly added regression test cannot be used to classify product behaviour or discharge the missing-test note.
  positive_witness: The first run fails on a fixture import before reaching the component. The session corrects the import, reruns the same assertion, and records the passing test without a product fix.
  negative_control: The session closes the note as below threshold or opens a product fix row based solely on the fixture import error.
  observable: Ordered test output showing the setup failure and the subsequent assertion run, plus the test diff and ledger entries.
  boundary: Proof-repair diagnosis after an OKAY fix delta and before the next gate snapshot.
END-REVIEW-TRAILER