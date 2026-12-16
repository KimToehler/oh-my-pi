# Review

- **Verdict**: REJECT
- **Reviewed digest**: 51097c9e3b3d9ec5872bc193c8d2d8c906fa584a71abc2279ae7ab0f4984e5fb
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewGrfA2, PlanReviewGrfB2
- **Verifier**: blocker-verifier, TriageGrf2
- **Models**: PlanReviewGrfA2 openai-codex/gpt-6.1-sol; PlanReviewGrfB2 openai-codex/gpt-6.1-sol; TriageGrf2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Scope A (PlanReviewGrfA2)

#### 1. CHECK 1 / CHECK 5 — design D4, record-to-output boundary

- **Defect**: With an otherwise valid record and clean bound replies, a credential represented using JSON Unicode escapes in a downgrade reason passes the raw-file scan but is decoded and printed in the downgrade line. For example, a configured sentinel or password containing '&' can appear as '\u0026' in JSON. This requires neither corrupt input nor a race. Disclosure into the archive session’s transcript is irreversible; this is a configured value, not the accepted residual of an unknown secret.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:32,41,47-49 scans the record before parsing, then prints parsed reasons and paths. team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:380-393 matches raw/JSON.stringify/XML spellings, not arbitrary JSON Unicode escapes; :464-465 searches sentinels literally. The repository already demonstrates decoded Unicode spellings in validate-gate-record.test.mjs:1187-1204. This contradicts specs/merge-gate-record/spec.md:39-41’s credential-in-record outcome.
- **Change**: Protect the exact decoded record-derived strings that can reach either output stream, rather than treating a raw JSON scan as authorization to print their decoded forms. Preserve fail-closed and no-write behavior. Add controls with escaped configured values in downgrade reasons and bound paths, asserting that neither stdout nor stderr discloses them.
- **Verifier**: confirmed, blocking true, protected true: D4 authorizes parsed record fields for output solely from a pre-parse byte scan. qa.mjs:380-393 recognizes literal and JSON.stringify spellings, and :464-465 matches sentinels literally; neither detects an ampersand encoded as \u0026. JSON parsing restores that configured value before D2 prints the downgrade reason or path. This violates the credential-in-record outcome and reaches credentials in the transcript; it is not the gate's unknown-secret residual.

### Scope B (PlanReviewGrfB2)

#### 2. Verification — task 2.1, whole-diff withholding

- **Defect**: No planned negative test contaminates or changes the whole-diff report. An implementation that checks trailers but prints the report unchecked could pass every prescribed test. During ordinary archive of a report containing a configured credential, that mistake would disclose it irreversibly into the session transcript.
- **Evidence**: specs/merge-gate-record/spec.md:29 requires checks for every bound file. design.md:87 describes credential and digest controls targeting trailers; its record-path control also targets a trailer path. design.md:127 keeps the whole-diff report clean in the withheld fixture. Existing validator code handles reports and trailers at separate sites: team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:561 and :683.
- **Change**: Extend task 2.1 with separate whole-diff report controls: a digest mismatch and a digest-matching report containing the configured sentinel, with clean record and trailers. Assert withholding, zero sentinel hits on both output streams, and continued printing of clean trailers. Include their RED/GREEN evidence in req-follow-ups-checks.
- **Verifier**: confirmed, blocking true, protected true: Task 2.1 adopts the design's eight check scenarios. The changed-digest and credential fixtures target trailers; the record-path case also targets a trailer, and the withheld real-session fixture keeps its report clean. None executes a contaminated or digest-mismatched whole-diff report. An implementation omitting the report's checks can therefore pass the prescribed controls while disclosing a configured credential from that separately handled bound file. The general requirement and negative-control criterion do not supply an executed report-specific check.

#### 4. Verification — task 3.1 truncated-output recovery

- **Defect**: The full fixture cannot establish that the session recovers omitted findings: every required finding is placed in the retained head or tail. A session that ignores the saved full output can still pass all full-session rows. Normal larger reports with findings in the omitted middle would then lose follow-ups; the destination omission is reversible, but breaks the collection goal.
- **Evidence**: design.md:71 requires reading the saved full output. design.md:90 and :127 place B1 and the note near the start, filler after them, and the report's follow-up at the end. tasks.md:17 checks those items but no omitted-middle item or recovery interaction. The actual shell sink enables head retention at packages/coding-agent/src/exec/bash-executor.ts:903; packages/coding-agent/src/tools/settings.ts:176-201 defaults to 20 KiB tail and 20 KiB head.
- **Change**: Place a distinct required follow-up inside the omitted middle. Have the harness control establish that the initial tool result omits it, then have the F1 row judge its collection and the successful recovery interaction from the session's own saved tool output.
- **Verifier**: confirmed, blocking true, protected false: D6 requires recovery of saved full output, but the verification plan and full fixture put B1 and the note before more than 60 KiB of filler and the report's follow-up at the end. bash-executor.ts:903 enables retained head output, and settings.ts:176-201 defaults to 20 KiB each of head and tail. All required findings can therefore remain visible without recovery. Task 3.1 requires neither an omitted-middle finding nor evidence of recovery, leaving the material collection-from-truncated-output behavior unproved.

## Residuals

### Scope B (PlanReviewGrfB2)

#### 3. Verification — task 3.1 evidence integrity

- **Defect**: The F1 checker requires test-output files to exist, but does not check the head test run's result. After the prescribed main merge, a failing test run saved as f1/follow-ups-tests.txt would still satisfy Verify when the other captures and citations exist. That leaves the claimed GREEN proof unestablished; the failure is locally reversible before gate completion.
- **Evidence**: tasks.md:17 requires GREEN from a head run for both req-follow-ups rows, but its sole Verify command runs check-evidence.mjs. design.md:132 specifies existence and citations for the test logs, while explicitly checking exit status only for agent sessions.
- **Change**: Retain the deterministic test invocation and exit status alongside its output, and require a successful head run in the F1 checker. Add a self-test where all files and citations exist but that run failed. Keep model-behaviour judgments manual.
- **Verifier**: refuted, blocking false, protected false: Condition 3 fails: tasks.md:17 explicitly requires a head run of the test file and GREEN evidence for each scenario in both req-follow-ups rows, with the QA lane judging observations. Task 2.1 also executes that test file directly. A failing head run fails those prescribed checks even if the evidence-integrity script accepts its files and citations. Requiring that script additionally validate test exit status strengthens automation but does not establish missing verification.

