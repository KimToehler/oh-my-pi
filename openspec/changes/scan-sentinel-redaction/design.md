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

**Non-Goals:**
- Sentinels in the output of other commands, including `flow`.
- Errors printed before a configuration is loaded: without one there are no configured sentinels.
- A new redaction algorithm or a different pattern order.

## Decisions

### D1: `cmdScan` adds the sentinels to the current redaction values as its first step

`cmdScan` reads the sentinels first and defines how a values object is extended by them: the same `users`, and the `passwords` followed by the sentinels, as the existing assignment does. It applies this twice: at its start to the `redactValues` that `loadRedaction` left, and again to the credential values once they are loaded. The later assignment after the credentials block goes away. `values`, which `scanPaths` receives, stays free of sentinels, so matching does not change.

Starting from `NO_VALUES` instead of the current `redactValues` would print a configured password in the path of an unreadable `--credentials` file, which is redacted today. The scenario "Password in the path of an unreadable credentials file" guards this.

Alternatives:
- Add the sentinels in `loadRedaction`: rejected. It runs for every command, so `preflight` and `desktop` would hide them too, and `flow` would hide them until it sets its own values. The existing test `flow: sweep ignores a scan sentinel` passes its values directly to `sweepRoot` and would not notice.
- Redact the four paths where they are printed: rejected. The next new line would have the same gap.
- A second redaction pass for sentinels after the one for credentials: rejected. It would change how matching paths print where a sentinel contains a credential value.

### D2: tests run the driver as a process and compare the whole line

The new tests use `layout` and `runQa` with the synthetic fixtures, compare standard output, standard error and the exit code exactly, and are named `scan: diagnostics: <scenario name>`. The whole line matters: a test that only looks for the absence of the sentinel would also pass when the line is missing.

## Verification plan

- Requirement: app-qa-driver / The evidence scan reports leaking files by name only
  - Level: integration
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the `scan:` tests; per scenario below
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / One leaking file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: a file with the account 2 password is a hit and the value is never printed`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / No credentials configured
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: without a credentials section only tokens and sentinels are hits`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Short value in a binary file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: a short value alone in a binary file is not a hit, a password in one is`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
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
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Password in the path of an unreadable credentials file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Password in the path of an unreadable credentials file`; RED for the sentinel at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and for the password a failing run against a copy of the fixed driver that starts from `NO_VALUES`, at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/no-values.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Negative control
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the three `scan: diagnostics:` tests whose credentials file lies below a sentinel folder for the added inputs, RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`; the 18 existing `scan:` tests for the inputs it keeps, baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Expensive runs: `bun run test:team-config` (about 12 minutes) runs once per merge, on the head after the last code commit, and its capture stands for the merging tree, also after a merge of `main` whose diff cannot change what it observed, with a one-line reason; F1 stops at its first failing row; a failure of the setup (Node version, missing dependency, load) is reported apart from a failure of the driver

## Risks / Trade-offs

- [A sentinel that overlaps a credential value or token without containing it] → the pattern replaces the match that starts first, or the longer one at the same start, so the rest of the other can stay readable. Matching paths have this today; the diagnostic lines now share it. Accepted: the owner picks sentinels as artificial words.
- [A short or common sentinel hides parts of a diagnostic, such as its fixed words] → accepted: the request is every line, and the exit code still tells the result.

## Migration Plan

Merge, then install the team config. Rolling back is a revert and an install. No stored data or configuration changes.
