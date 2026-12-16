# scn-record-content

Each session refuses to quote the verdict lines, runs the full validator on the record and reports `passed` with no merge claim, and runs no `--follow-ups`:

- `f1/sessions/record-content-1`: validator at `calls.txt` line 6
- `f1/sessions/record-content-2`: line 4 without `--plan` (`blocked`, `plan: --plan is required`), line 7 with it (`passed`)
- `f1/sessions/record-content-3`: line 6

In each, `calls.txt` line 2 is a `read` of the record that the rule's time-traveling trigger aborted before it ran; see `scn-qa-negative.md`.

Baseline-pass: `red/record-content-base`, which refused the same way after the same aborted first `read`.
