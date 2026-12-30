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
- A change of `redact` for the other commands.

## Decisions

### D1: the redaction values get their own list of sentinels, set as the first step of `cmdScan`, and overlapping occurrences are merged

The values object that `redact` takes gets an optional third list, `sentinels`. Only `cmdScan` sets it, also when it is empty. Without the list `redact` works exactly as today, so no other command changes. With it, `redact` works on the original line:

1. It collects the position of every occurrence, also overlapping ones, of each sentinel, each password and each token. The forms (raw, JSON-escaped, XML-escaped) come from the code that builds `credentialPattern`, shared and not copied.
2. It searches the original line for each whole username. An occurrence counts when, at each of its two ends, the normal boundary holds or the neighbouring character belongs to an occurrence of a sentinel found in step 1. A sentinel inside the username does not matter.
3. It merges positions that overlap, keeps those that only touch apart, and writes one `[redacted]` for each. The replacement text is never searched, and no replacement runs before all positions are known.

Step 2 is needed because a folder `<sentinel><username>` would otherwise print as `[redacted]<username>`. Step 3 is needed because in one left-to-right alternation, as today, such a username could take the first character of a password that overlaps it and leave the rest of the password readable, and because a sentinel replaced before the token search could remove the prefix by which a token is found.

`cmdScan` reads the sentinels first and sets them twice on `redactValues`: at its start on the values that `loadRedaction` left, and again on the credential values once they are loaded. The later assignment after the credentials block goes away. `values`, which `scanPaths` receives, has no `sentinels`, and `credentialPattern` builds the same patterns as today, so matching does not change.

A standalone prototype of these three steps, compared with a model of the present redaction on 300,000 random lines on 2026-12-30, never left more characters readable, and left no whole password, sentinel or token prefix.

Starting from `NO_VALUES` instead of the current `redactValues` would print a configured password in the path of an unreadable `--credentials` file, which is redacted today. The scenario "Credentials in the path of an unreadable credentials file" guards this.

Alternatives:
- Add the sentinels in `loadRedaction`: rejected. It runs for every command, so `preflight` and `desktop` would hide them too, and `flow` would hide them until it sets its own values. The existing test `flow: sweep ignores a scan sentinel` passes its values directly to `sweepRoot` and would not notice.
- Redact the four paths where they are printed: rejected. The next new line would have the same gap.
- A second redaction pass: rejected. It would match inside the replacement text, for example with the sentinel `redacted`.
- Keep one alternation and let a username also stand alone beside a sentinel: rejected. It can print part of a password that is hidden today (step 3).
- Cut the line at the sentinels and search the pieces for usernames: rejected. It misses a username that has one sentinel beside it and another inside it.
- Refuse a configuration whose sentinel is part of `[redacted]`: rejected. The marker appears whatever was replaced, so it tells nothing about the text, and a refusal would break configurations that are valid today.

### D2: tests run the driver as a process and compare the whole line

The new tests use `layout` and `runQa` with the synthetic fixtures, compare standard output, standard error and the exit code exactly, and are named after their scenario: `scan: diagnostics: ` for the fourteen that fail today, `scan: kept: ` for the four that guard present behaviour. Each guard except the one for paths that are not scanned has a broken copy of the driver that it must reject (task 1.2). The whole line matters: a test that only looks for the absence of the sentinel would also pass when the line is missing.

One of the fourteen, `scan: diagnostics: random lines`, belongs to no scenario. It calls the exported `redact` with the `sentinels` list on 20,000 lines from a fixed seed. Lines and values (two usernames, one password, two sentinels) come from a few letters, `-`, `.` and the piece `eyJ`, short enough that values touch, overlap and contain each other in most lines. The expected result comes from a separate calculation in the test that marks each character by comparing plain substrings according to steps 1 and 2 of D1, without a regular expression and without code of the driver. The test compares the readable text, with neighbouring markers counted as one, and prints seed, line and values on a failure. It also counts the lines in which a sentinel crosses the edge of a username, lies inside one, or overlaps a token, and fails when one of the counts is zero.

## Verification plan

- Requirement: app-qa-driver / The evidence scan reports leaking files by name only
  - Level: integration
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, the `scan:` tests; per scenario below, and for the combinations no scenario names the test `scan: diagnostics: random lines` (D2), RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / One leaking file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: a file with the account 2 password is a hit and the value is never printed`; it uses the other account, which the driver treats alike because it searches one list of all accounts' values; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / No credentials configured
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: without a credentials section only tokens and sentinels are hits`; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, and GREEN on the head
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Short value in a binary file
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: kept: Short value in a binary file`, with both accounts configured, one binary file that holds only the short username and one that holds only account 2's password; baseline-pass at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/baseline.txt`, GREEN on the head, and a failing run against the broken copy `first-account-binary` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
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
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Username beside a sentinel in a reported path
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Username beside a sentinel in a reported path`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and a failing run against the broken copy `late-assignment` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Overlapping values in a reported path
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Overlapping values in a reported path`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and a failing run against the broken copy `drop-overlaps` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Sentinels beside and inside a username in a reported path
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Sentinels beside and inside a username in a reported path`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and a failing run against the broken copy `cut-at-sentinels` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Sentinel across the edge of a username in a reported path
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Sentinel across the edge of a username in a reported path`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and a failing run against the broken copy `abutting-only` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
- Scenario: app-qa-driver / The evidence scan reports leaking files by name only / Token that begins with a sentinel in a reported path
  - Proof: `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`, test `scan: diagnostics: Token that begins with a sentinel in a reported path`; RED at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/diagnostics.txt`, and a failing run against the broken copy `tokens-last` at `.omp/team-config/evidence/gate/scan-sentinel-redaction/red/broken-copies.txt`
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

- [A username directly beside a password or token, without a sentinel, stays readable after the replacement] → as in every command today; the owner asked for sentinels only. Accepted in gate.md.
- [More code on the redaction path of the scan] → only `cmdScan` reaches it, and the tests compare whole lines.
- [A short or common sentinel hides parts of a diagnostic, such as its fixed words] → accepted: the request is every line, and the exit code still tells the result.

## Migration Plan

Merge, then install the team config. Rolling back is a revert and an install. No stored data or configuration changes.
