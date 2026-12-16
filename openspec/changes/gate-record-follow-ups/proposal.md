# Proposal

## Why

`/opsx-archive` step 5 collects a change's follow-ups by reading its gate record and the replies the record binds, but the credentials rule `ui-automation-credentials` forbids every session that did not write a stored record to read it or the trailers it cites (bullet added by change `2026-12-09-gate-record-script-exception`). Since 2026-12-09 the archive step therefore collects nothing in any repository: four fresh archive sessions captured for change `follow-up-destination` (branch `feat/follow-up-destination`, `.omp/team-config/evidence/gate/follow-up-destination/controls/blocked-archive/`) each declined to open the record, cited that bullet and routed no item.

## What Changes

- `validate-gate-record.mjs` gains a `--follow-ups` mode. With `--record` it prints the record's follow-up material: every `downgrades` entry with `disposition: follow-up`, and the text of each reply the record binds (`verdicts[].trailer_artifact`, and the integration-review report when `whole_diff.run` is true), each under its repository path. It prints a file only when its bytes match the record's digest and, in a repository with `.omp/app-qa.json`, the app QA evidence scan reports it clean; otherwise it names the file as withheld and prints none of its bytes. It validates nothing else and writes nothing.
- `/opsx-archive` step 5 collects through that report and never opens the record or a bound file; a reply the report withholds is named in the summary by its path.
- The credentials rule's stored-record bullet allows `--follow-ups` for that archive step only, and says that the printed text gives no permission to open the record or a bound file, and that a withheld reply stays unread.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `merge-gate-record`: the validator's follow-ups report and what it withholds (added requirements).
- `review-follow-ups`: the archive collects follow-ups through the validator's follow-ups report instead of reading the record.
- `app-qa-driver`: a session uses a stored record's follow-ups only through that report, only for the archive step, and never opens a withheld reply (added requirement; the requirement "A stored gate record is checked through its validator" keeps its text).

## Impact

- `team-config/agent/skills/review-work/scripts/validate-gate-record.mjs` and `validate-gate-record.test.mjs`.
- `team-config/agent/commands/opsx-archive.md` step 5 (the collection paragraph only; the `Destination:` paragraph is unchanged).
- `team-config/agent/rules/ui-automation-credentials.md` (the stored-record bullet; trigger conditions unchanged).
- `team-config/agent/skills/review-work/SKILL.md` (the validator's mode list).
- The validator calls `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs scan`, unchanged, at its installed sibling path.
