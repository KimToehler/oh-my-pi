# Review

- **Verdict**: REJECT
- **Reviewed digest**: 8e0cc1a6f38176b85df9021cb963a26d64419ecd94e19468100d34223c2067c2
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewAR1, PlanReviewBR1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewAR1 openai-codex/gpt-6.2-sol, PlanReviewBR1 openai-codex/gpt-6.2-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanReviewAR1)

- Finding 1
  - area: CHECK 1 — D1, credential diagnostic output
  - defect: Redacting a sentinel immediately next to a username can expose the whole username as a standalone credential. This does not require the sentinel and credential to overlap. A resulting transcript disclosure is not reversible.
  - evidence: `openspec/changes/scan-sentinel-redaction/design.md:25-29` adds sentinels as password alternatives before printing `credentials:`. In `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:375-393,407-411`, the username boundary is tested on the original text, and the credential regex is not applied again after substitution. With configured username `ram`, sentinel `CANARY`, and readable credentials at `/tmp/CANARYram/dev.env`, the diagnostic at `qa.mjs:538` changes from `/tmp/CANARYram/dev.env` to `/tmp/[redacted]ram/dev.env`. The `]` and `/` make `ram` standalone under the scanner's own rules. The planned password-and-sentinel case does not exercise this.
  - change: Preserve the existing username matching rule for scan inputs, but ensure sentinel masking cannot create a standalone configured username in emitted diagnostics. Add a subprocess regression with a sentinel immediately before or after a synthetic username, and check both complete streams.
  - Verifier: not triaged: the verifier has not returned

- Finding 2
  - area: CHECK 1 — Spec requirement and D1, replacement text
  - defect: The unconditional promise that no configured sentinel appears in the output is incompatible with the fixed replacement for valid sentinel values. The user can change the configuration for later runs, but cannot undo the sentinel already emitted into a transcript.
  - evidence: `openspec/changes/scan-sentinel-redaction/specs/app-qa-driver/spec.md:6,44-46` requires `[redacted]` and says printing the sentinel must fail. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:122-126,176` permits any nonempty string, including `redacted`. With that sentinel and a credentials folder named `redacted`, D1 sends `/tmp/[redacted]/dev.env` to stderr: the output still contains `redacted`. `qa.mjs:407-411` uses that fixed replacement and only applies the token pattern afterward. This is not the gate's partial credential/token-overlap exception.
  - change: Decide whether the contract protects original occurrences or requires literal absence from the final bytes. Specify and test what happens when a sentinel occurs in the replacement marker. If literal absence is required, define a compatible marker or an explicit configuration rule rather than promising both outcomes.
  - Verifier: not triaged: the verifier has not returned

- Finding 3
  - area: PROCESS 1 — Scan requirement, stderr contract
  - defect: The new stderr requirement has no compliant outcome for a successful scan with no credentials section. The design and tests preserve silence, while the written contract requires either naming a credentials file or explaining why the scan could not run. This is a reversible contract defect, not a broken Verify command.
  - evidence: `openspec/changes/scan-sentinel-redaction/specs/app-qa-driver/spec.md:6,12-14` says stderr SHALL name the credentials file or say why it cannot scan, but also permits a successful scan without credentials. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:526-542,549-557` emits no diagnostic in that case, and `qa.test.mjs:4324-4335` explicitly asserts empty stderr. `design.md:47-48` and `tasks.md:9` retain that assertion. A no-credentials scan with a skipped entry also reports it on stdout, not stderr (`qa.mjs:554-556`).
  - change: Specify the stderr cases separately: name the credentials file when one is used, emit diagnostics on the named failure paths, and permit empty stderr on normal scans with no credentials. Keep skipped-entry reporting on stdout.
  - Verifier: not triaged: the verifier has not returned

### Scope B (PlanReviewBR1)

- Finding 4
  - area: Verification — credential redaction after selection (tasks 1.1–1.3, F1)
  - defect: No planned test puts a credential unique to a readable `--credentials` override in an emitted path. If `cmdScan` uses the override for matching but keeps the default credential set for output redaction, the checks can all pass. A normal scan could print the override's real username or password into an agent transcript; fixing the driver cannot retract that disclosure.
  - evidence: Change `specs/app-qa-driver/spec.md:6` requires redacting the values the scan searches for. `qa.mjs:527–543` currently selects the override and uses its values for output. In `qa.test.mjs:4244–4280`, the readable override puts its distinct username in file contents, but the asserted output paths contain no override credential. `design.md:51–62` and `tasks.md:8,13` add sentinel diagnostics and a missing-override password guard, not a readable-override output check.
  - change: Add a CLI baseline-pass/GREEN case with synthetic default and override credentials that differ, and a matched path containing an override-only value and a sentinel. Assert the exact redacted output and exit 1. In the existing missing-override case, also put the default username in the path so the first redaction assignment is checked for both credential fields.
  - Verifier: not triaged: the verifier has not returned

- Finding 5
  - area: Verification — matching must stay unchanged (task 1.3, F1)
  - defect: No test rejects a clean file whose relative name contains only a configured sentinel. If implementation passes the sentinel-extended redaction values to `scanPaths`, that file becomes a hit and the scan exits 1. This is a reversible false positive in normal use and breaks the explicit promise to leave matching unchanged.
  - evidence: `design.md:27` says the values passed to `scanPaths` stay free of sentinels. `qa.mjs:495–508` uses those values for filename matching but treats extra sentinels as content matches. Both sentinel-named fixtures in `qa.test.mjs:4343–4353` also contain a token, so they are expected hits either way. The clean F1 case at `tasks.md:13` puts the sentinel in the credentials path, not in a scanned file's relative name.
  - change: Add a baseline-pass/GREEN case with credentials configured and an otherwise clean sentinel-named file under the scanned folder. Require empty stdout and exit 0. Keep the existing token-content fixture to prove redaction when a sentinel-named path really is a hit.
  - Verifier: not triaged: the verifier has not returned

- Finding 6
  - area: Executability — F1 expensive-run ordering (task 2.1)
  - defect: The only specified rejection of bad captured evidence comes after the 12-minute suite. If capture writes a report with a wrong exit or missing scenario result, the task can spend the full run before rejecting an already-failed gate. That wastes a run without changing the verdict; no intervening step is declared independent.
  - evidence: `tasks.md:13` orders report capture, then the suite and `openspec validate --specs`, then Verify runs `selftest && check`. The stated `check` needs the suite report, and `capture` has no stated failure verdict. `design.md:65` says F1 stops at the first failing row; `openspec/schemas/omp-gated/schema.yaml:240–247` requires stopping at the first failing step unless the later step is independent.
  - change: Give the cheap capture and scenario checks a failing exit on bad evidence, and require them to pass before starting the suite. Run the cheap spec check before the suite too. Keep the existing once-per-merging-tree rule and record setup or harness failures separately from product failures.
  - Verifier: not triaged: the verifier has not returned

## Residuals

none

## Notes

### PlanReviewAR1 (round 1)

- CHECK 1 and CHECK 6 triggered. The scan holder/sink trace is: repository or --config JSON and its path → ctx/config/sentinels; cwd and --credentials argv → resolved path; default or override credential file → read buffer, parsed key/value object, account values, redactValues and compiled regex; scanned entries → file buffers, hit and skipped paths. Stdout carries hits and skipped paths; stderr carries usage, credential selection and errors, and unreadable-target errors. Both go through redact; no scan log or evidence file is written, and its Git lookups do not receive loaded credentials. Human/agent callers can retain both streams; the gate-record consumer discards them and uses status only (`validate-gate-record.mjs:791-801`). The plan covers default and override credentials, missing override, no configured keys, no credentials section, usage, and ordinary hits; add a sentinel-bearing unreadable target and skipped path to make the stream inventory explicit. These two paths already use the same chokepoint, so absence of new tests there does not block.
- CHECK 3 triggered by the forbidden output strings and credential spellings. D1 delegates pattern construction to the existing parser/regex helpers; the token pattern is a prefix heuristic, not a new JWT mechanism. Existing fixtures exercise representative raw, escaped, username-boundary and binary cases. The new output-domain gaps are in the blockers, not a reason to require a new parser. CHECK 4 triggered by scan status and proof acceptance: missing, unreadable, invalid-config and no-key inputs refuse; skipped entries refuse even if there are hits; no-hit is 0 and a completed hit scan is 1. Live or lossy inputs are not a completeness guarantee; the shipped credential rule expressly warns that a clean scan gives no permission to read. The plan does not change those decisions.
- CHECK 2 and CHECK 5 trigger for F1 proof machinery only: `tasks.md:13` records the driver digest and compares it with current Q. Make the capture hash the same immutable driver copy it invokes, keep the baseline revision and bytes distinct, and record which fixture, invocation and runtime each result used. A wrong-digest selftest alone does not establish check/use identity. The delivered code adds no identity or check-then-use operation; the existing `lstatSync`/`readFileSync` pathname checks are unchanged. This is a repair to the stated proof, not a product blocker.
- CHECK 7: D1 deliberately shares one augmentation rule for the initial and effective redaction sets. `scanPaths` needs the unaugmented credentials plus literal content-only sentinels; output masking and hit detection are different concepts. `flow` calls the same scanner without the extra terms (`qa.mjs:1082`) and does not run cmdScan. CHECK 8: the existing implicit selections are worktree config and main-checkout credentials, overridden by --config and --credentials. A failed credential override is reported and exits 2; retaining the default redaction set is not a fallback scan. No new selection or default is planned.
- Proof-only repairs: design.md:45-46 cites an account-2 witness for the account-1 scenario; use the actual account-1 input. Task 1.1's TAP count checks GREEN, not the retained baseline or RED identity; bind the six named outcomes to the committed tests. In F1, distinguish deliberately red synthetic output from streams that must be clean, and have the checker compare the named stream contents, not just status and absence of literals. Task 1.2's QA_UNDER_TEST seam is real (`qa.test.mjs:32-34,486-498`); task 1.3 runs the existing regression file. These do not independently block under the apply/F2 repair rule.
- Gate structure and further triggers: under `openspec/schemas/omp-gated/schema.yaml:312-318` the spec supplies the criteria; no separate Boundary bullet is required. The real boundaries are cmdScan, say/complain → redact, and scanPaths for result status and skipped entries. PROCESS 1 applies; the stderr conflict is reported above. PROCESS 2 has no open design contingency, and PROCESS 3–5 do not trigger. No DOMAIN trigger applies to this local synthetic verification. Build vs. adopt does not trigger: D1 moves and reuses an existing redaction mechanism, introduces no auth, crypto, protocol or general-purpose subsystem, and the digest is disposable verification.
- Release policy: the follow-up source and archive cleanup match `docs/follow-ups/app-qa.md:3` and `team-config/maintenance-policy.md:24-25`. Make clear that the post-merge install is owner-operated: `team-config/maintenance-policy.md:67` prohibits unattended maintenance from deploying, while the installer supports updating the active, default and already-installed profile directories.

### PlanReviewBR1 (round 1)

- Requirement `The evidence scan reports leaking files by name only` (`specs/app-qa-driver/spec.md:5–6`): integration is the right level. Tasks 1.1 and 1.3 exercise the real CLI with synthetic files; F1 consolidates their evidence into `req-scan.txt`. Neither model behavior nor a live app or device is part of the change.
- One leaking file (spec:8): tasks 1.1/1.3 map to `scan: a file with the account 2 password is a hit and the value is never printed` (`qa.test.mjs:4175–4186`). It would catch wrong status, extra paths or a printed value, but uses account 2 rather than the specified account 1. Align the fixture or explain the equivalent coverage; the suite separately exercises account 1 matching.
- No credentials configured (spec:12): tasks 1.1/1.3 use `scan: without a credentials section only tokens and sentinels are hits` (`qa.test.mjs:4324–4337`). It rejects a false credential match, a missed token, wrong status and unexpected stderr.
- Short value in a binary file (spec:16): tasks 1.1/1.3 use `scan: a short value alone in a binary file is not a hit, a password in one is` (`qa.test.mjs:4272–4281`). It catches both binary-boundary failures, but its positive fixture uses account 1, not the specified account 2. Align the fixture or make that substitution explicit.
- Credentials file below a sentinel folder (spec:20): task 1.1's same-named `scan: diagnostics:` test and F1 `min-happy.txt` can catch a literal sentinel, a missing or wrong stderr line, extra stdout and a nonzero exit.
- Unreadable credentials file below a sentinel folder (spec:24): task 1.1's same-named `scan: diagnostics:` test can catch a missing or unredacted stderr line and wrong exit. Make the configured file absent in this fixture too, so it proves sentinel redaction when no credential values can be loaded; the separate password case keeps the configured file readable.
- Credentials file without a configured value below a sentinel folder (spec:28): task 1.1's same-named `scan: diagnostics:` test can catch a missing or unredacted no-values diagnostic, unexpected stdout and wrong exit.
- Configuration without a credentials section below a sentinel folder (spec:32): task 1.1's same-named `scan: diagnostics:` test can catch a missing or unredacted configuration-path diagnostic and wrong exit. The existing no-credentials test only matches the reason, not the path.
- Usage line (spec:36): task 1.1's same-named `scan: diagnostics:` test, with a sentinel in the actual synopsis, can catch unredacted usage, suppressed usage and wrong exit.
- Password in the path of an unreadable credentials file (spec:40): task 1.1's same-named `scan: diagnostics:` test checks both replacements and exit 2; task 1.2's `NO_VALUES` mutant isolates the password guard; F1 `min-edge.txt` retests the real CLI. `QA_UNDER_TEST` selects the copy used by `layout` (`qa.test.mjs:32,486–499`).
- Negative control (spec:44–46): tasks 1.1/1.3 and F1 `req-scan.txt` combine the three credentials-path diagnostics with the existing password, token-only, sentinel-only, bounded-username, binary-short, password-in-name, sentinel-in-name and symlink tests (`qa.test.mjs:4163–4186,4227–4237,4260–4281,4308–4322,4343–4375`). The link test catches a link reported as a hit or not reported as skipped, both nested and as the target; it does not observe a read whose result is discarded. Also, the existing missing-target and not-scanned fixtures do not put a sentinel in those paths; adding it would pin the preserved diagnostics. These are limitations of the carried coverage, not new walker behavior.
- Tasks 1.1–1.3: 1.1's filtered TAP command can fail on any diagnostic assertion, but `# pass 6` alone does not establish the six named RED failures or 18 baseline passes; retain their named results. 1.2's proposed script can fail for a no-op mutation or the wrong test verdict. 1.3 can fail on assertions in the full driver file; the cited sweep test calls `sweepRoot` directly (`qa.test.mjs:3870–3877`) and does not establish unchanged non-scan CLI output through `loadRedaction`, which the gate scopes out.
- F1 evidence: the four QA rows fit risky depth with one integration-level requirement. The checker should assert the positive diagnostic text and both streams for `min-happy`/`min-edge`, actual main/head equality for `min-regression`, and exact named verdicts and provenance for `req-scan`, not just report presence and exit codes. A missing diagnostic can otherwise pass the F1 checker even though task 1.1 would catch it. Apply the zero-literal check to fixed-driver streams, not to the synthetic RED excerpts expected to show the leak. Retain the OpenSpec command's exit and excerpt too; the final Verify currently only names `selftest` and `check`. These checker repairs can be recorded at apply.
- Gate classification matches `openspec/config.yaml:11–12`: the delivered redaction code protects real credentials across the CLI-to-transcript boundary, so `auth-secrets-pii`, risky, and product are appropriate. The synthetic QA method does not determine the class. The design has an `Expensive runs` bullet and specifies one suite capture for the merging tree, not a second run on `main`.
