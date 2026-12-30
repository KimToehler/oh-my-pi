# Design

## Context

See proposal.md for the motivation. In `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs`:

- Every line goes through `say` or `complain`, which call `redact(line, redactValues)`. `redactValues` is module state.
- `main` loads the configuration, then `loadRedaction` sets `redactValues` to the values of the configured credentials file when it is readable. `scan` is never routed to the VM lane (`laneRoutes`), so nothing prints between `loadRedaction` and `cmdScan`.
- `cmdScan` prints its usage line, `cannot read credentials file`, `no configured credential value`, `credentials:` and `--credentials needs a credentials section` before it adds the sentinels. The lines after that (`cannot read <target>`, matches, not-scanned entries) already hide them.

A run on 2026-12-30 with a synthetic configuration showed the sentinel literally in all four lines that hold a path. It also showed that a configured password in the path of an unreadable `--credentials` file is redacted today, because `loadRedaction` ran first. That must survive.

## Goals / Non-Goals

**Goals:**
- One place in `cmdScan` decides that sentinels are redacted, before its first output.
- Everything the scan redacts today stays redacted.

**Non-Goals:**
- Sentinels in the output of other commands, including `flow`.
- Errors printed before a configuration is loaded: without one there are no configured sentinels.
- A second redaction algorithm or a different order of the alternatives.

## Decisions

### D1: the redaction values get their own list of sentinels, set as the first step of `cmdScan`

The values object that `credentialPattern` and `redact` take gets an optional third list, `sentinels`, empty by default. Sentinels match anywhere, as passwords do, in the same forms and in the same longest-first alternation. In addition a username counts as standing alone when its neighbour is a sentinel. The check is part of the pattern and reads the original line, so one pass is enough and the replacement text is never matched again.

Without this a folder `<sentinel><username>` would print as `[redacted]<username>`: as a sentinel's replacement ends in a bracket, a username that was part of a longer word would become readable on its own. Joining the sentinels to `passwords`, as the code does today for matching paths, has this gap.

`cmdScan` reads the sentinels first and sets them twice on `redactValues`: at its start on the values that `loadRedaction` left, and again on the credential values once they are loaded. The later assignment after the credentials block goes away. `values`, which `scanPaths` receives, has no `sentinels`, so matching does not change, and no other command sets the list, so their patterns stay the same.

A scratch copy with this change passed the existing `scan:` tests and the `flow:` sweep and credentials tests (35 of 35) on 2026-12-30.

Starting from `NO_VALUES` instead of the current `redactValues` would print a configured password in the path of an unreadable `--credentials` file, which is redacted today. The scenario "Credentials in the path of an unreadable credentials file" guards this.

Alternatives:
- Add the sentinels in `loadRedaction`: rejected. It runs for every command, so `preflight` and `desktop` would hide them too, and `flow` would hide them until it sets its own values. The existing test `flow: sweep ignores a scan sentinel` passes its values directly to `sweepRoot` and would not notice.
- Redact the four paths where they are printed: rejected. The next new line would have the same gap.
- A second redaction pass: rejected. It would match inside the replacement text, for example with the sentinel `redacted`, and would change how matching paths print where a sentinel contains a credential value.
- Refuse a configuration whose sentinel is part of `[redacted]`: rejected. The marker appears whatever was replaced, so it tells nothing about the text, and a refusal would break configurations that are valid today.

### D2: tests run the driver as a process and compare the whole line

The new tests use `layout` and `runQa` with the synthetic fixtures, compare standard output, standard error and the exit code exactly, and are named after their scenario: `scan: diagnostics: ` for the eight that fail today, `scan: kept: ` for the three that guard present behaviour. Each guard except the one for paths that are not scanned has a broken copy of the driver that it must reject (task 1.2). The whole line matters: a test that only looks for the absence of the sentinel would also pass when the line is missing.

## Verification plan

- Requirement: app-qa-driver / The evidence scan reports leaking files by name only
  - Level: integration
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the `scan:` tests; per scenario below
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / One leaking file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: a file with the account 2 password is a hit and the value is never printed`; it uses the other account, which the driver treats alike because it searches one list of all accounts' values; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / No credentials configured
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: without a credentials section only tokens and sentinels are hits`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Short value in a binary file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: a short value alone in a binary file is not a hit, a password in one is`; it uses account 1's password, which the driver treats like account 2's; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Credentials file below a sentinel folder
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Credentials file below a sentinel folder`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Unreadable credentials file below a sentinel folder
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Unreadable credentials file below a sentinel folder`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Credentials file without a configured value below a sentinel folder
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Credentials file without a configured value below a sentinel folder`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Configuration without a credentials section below a sentinel folder
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Configuration without a credentials section below a sentinel folder`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Usage line
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Usage line`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Credentials in the path of an unreadable credentials file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Credentials in the path of an unreadable credentials file`; RED for the sentinel at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and for the credentials a failing run against the broken copy `no-values` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Username beside a sentinel
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Username beside a sentinel`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and a failing run against the broken copy `sentinels-as-passwords` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Sentinel that is part of the replacement
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Sentinel that is part of the replacement`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Credential of another credentials file in a matching path
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: kept: Credential of another credentials file in a matching path`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, GREEN on the head, and a failing run against the broken copy `default-values` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Sentinel only in a file's name
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: kept: Sentinel only in a file's name`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, GREEN on the head, and a failing run against the broken copy `match-sentinels` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Sentinel in a path that is not scanned
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: kept: Sentinel in a path that is not scanned`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Negative control
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the three `scan: diagnostics:` tests whose credentials file lies below a sentinel folder for the added inputs, RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`; the 18 existing `scan:` tests for the inputs it keeps, baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Expensive runs: `bun run test:team-config` (about 12 minutes) runs once per merge, on the head after the last code commit, and its capture stands for the merging tree, also after a merge of `main` whose diff cannot change what it observed, with a one-line reason; F1 checks its cheap rows and the specs first and starts the suite only when they pass; a failure of the setup (Node version, missing dependency, load) is reported apart from a failure of the driver

## Risks / Trade-offs

- [A sentinel that overlaps a credential value or token without containing it] → the pattern replaces the match that starts first, or the longer one at the same start, so the rest of the other can stay readable. Matching paths have this today; the diagnostic lines now share it. Accepted: the owner picks sentinels as artificial words.
- [A short or common sentinel hides parts of a diagnostic, such as its fixed words] → accepted: the request is every line, and the exit code still tells the result.

## Migration Plan

Merge, then install the team config. Rolling back is a revert and an install. No stored data or configuration changes.
