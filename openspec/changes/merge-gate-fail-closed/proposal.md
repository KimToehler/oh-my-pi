# Proposal

## Why

The merge-gate extension (`team-config/agent/extensions/merge-gate.ts`) is the last layer that refuses a merge or completion claim without a passing review-work record, yet several of its failure paths let the claim through unchecked or tell the agent the wrong thing. The instruction audit (`openspec/changes/instruction-audit/audit/B-agents-extensions.md`, rows B-01 to B-05 and B-11) found them; `instruction-audit/gate.md` routes them to a follow-up change with tests, and the owner asked for this change with B-02's time budget included.

The host gives a `session_stop` handler no failure fallback: when the handler throws, or runs past the host's 30 s extension budget (`runner.ts` `EXTENSION_HANDLER_TIMEOUT_MS`), the runner logs the error and the session stops as if no handler had objected. So every unhandled error and every slow check in the claim check is a silent pass.

## What Changes

- The claim check (session stop) refuses the stop with the cause when any of its steps throws, for example an unreadable record path (EACCES, EISDIR) or a command that cannot be started (B-01).
- Only git's own "not a git repository" answer lets a claim through unchecked; a `git rev-parse` that was killed or failed in another way refuses the stop (B-03). A validator run that was killed refuses with "did not finish" instead of "rejected" with empty detail.
- Both checks, the claim check at session stop and the plan check at `propose`, get their own deadline below the host's handler budget. Past it they refuse or block with a reason the extension writes and end the commands still running; the per-command timeouts that the host budget made unreachable go away (B-02).
- The plan-refusal text offers the opt-out line only to a small change that will not go through a merge gate, as `rule://plan-merge-gate` "Opting out" allows (B-04).
- Validator output cut to the first lines carries a marker with the number of lines not shown (B-05).
- Refusals name the real cause: a proposed plan that exists but cannot be read blocks with the read error instead of the "write the plan to local://<slug>-plan.md" hint, and a cited record file that is not valid JSON is named as such instead of "no record exists" (B-11).

No record format, validator rule or plan rule changes: what passes the validator still passes, and what it rejects is still rejected.

## Capabilities

### New Capabilities

- `merge-gate-enforcement`: how the merge-gate extension's two checks (merge claim at session stop, plan at `propose`) behave when a step fails, stalls or reads bad input: they refuse or block with the real cause and never let a claim or plan through unchecked.

### Modified Capabilities

None. `merge-gate-record` keeps its requirements; its stop-hook requirement on retired record ids is unchanged and checked as a regression in F1.

## Impact

- Code: `team-config/agent/extensions/merge-gate.ts`, `team-config/agent/extensions/lib/gate-record.ts`, `team-config/agent/extensions/lib/plan-file.ts`.
- Tests: `team-config/tests/merge-gate.test.ts` (new cases; the existing refusal-text assertions keep their prefixes).
- Deploy: installed agent dirs (`~/.omp/agent`, `~/.omp/profiles/*/agent`) get the change through `scripts/install-team-config.ts`; running sessions keep the old hook until they restart (`team-config/README.md` step 2 of the cutover list).
- Not touched: the host runner (`packages/coding-agent`), the record validator `validate-gate-record.mjs`, the merge-claim phrase list (B-12).
