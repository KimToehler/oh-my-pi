# Design

## Context

See proposal.md - Why. The extension registers two checks. `tool_call` runs the plan check for `propose`; the host already fails that event closed: a throw or a timeout blocks the call (`runner.ts` passes an `onFailure` there). `session_stop` runs the claim check; the host passes no `onFailure` (`runner.ts` emit loop, `#runHandlerWithTimeout(handler, event, ctx, ext, timeoutMs, undefined, signal)`), so a throw or a run past `EXTENSION_HANDLER_TIMEOUT_MS` (30 s) returns `undefined` and the session stops. The host loads an extension with `factory(api)` only (`loader.ts`), and `pi.exec` takes `{ cwd, timeout, signal }` and reports a process ended by its timeout or signal as `killed: true, code: -1` (`exec/exec.ts`).

Files: `team-config/agent/extensions/merge-gate.ts` (handlers), `lib/gate-record.ts` (binding, record lookup across linked worktrees, settled check), `lib/plan-file.ts` (plan identity through the host's `resolveApprovedPlan`).

## Goals / Non-Goals

**Goals:**
- The extension itself decides every outcome of both checks; neither the host's failure path nor its timeout path decides a merge claim.

**Non-Goals:**
- Changing the host's `session_stop` failure policy for all extensions (see D1).
- Changing what the record validator or the plan rule accept.
- Widening the merge-claim phrase list (audit row B-12).

## Decisions

### D1. Fail closed inside the extension, not in the host

The `session_stop` handler runs the whole claim check in one `try`; any thrown value becomes `{ decision: "block", reason: "Merge gate: the claim check failed (<message>). Fix the cause, or state plainly that the gate has NOT run and do not ask for merge approval." }`, the message being `error.message` for an `Error` and `String(value)` otherwise.

Alternative rejected: an `onFailure` for `session_stop` in `runner.ts`. It would make every extension's stop handler fail closed; an advisory stop extension (continuation hints, cleanup) that crashes would then block every stop. Only the merge gate must fail closed, and the fix belongs where the policy is.

### D2. One deadline per check, below the host budget

`CHECK_DEADLINE_MS = 25_000`, 5 s below the host's 30 s, leaving room for the host's dispatch and for ending child processes. Each check (claim check per `session_stop`, plan check per `propose`) creates `AbortSignal.timeout(deadline)`, passes it as `signal` to every `pi.exec` it runs (the `lib/gate-record.ts` functions take it as a parameter), and runs the check through `untilAborted(signal, check)` from `@oh-my-pi/pi-utils`, which rejects once the signal aborts. A rejection while the deadline signal is aborted (checked with `signal.aborted`, since the package entry does not export the `AbortError` class `untilAborted` throws) maps to the deadline reason (`Merge gate: the claim check did not finish within 25 s; ...`, or for `propose` `Merge gate: the plan check did not finish within 25 s; propose again ...`) and returns at once; the aborted signal ends the running command through `pi.exec`. Any other rejection takes D1's path. The per-command timeouts (10 s git, 30 s and 60 s validator) are removed: the deadline bounds the whole check, and the 60 s and summed git limits could never be reached under the host budget (audit row B-02).

The default export takes an optional second parameter `{ checkDeadlineMs }` with the 25 s default. The host calls `factory(api)` and never passes it; the tests pass a short deadline. A synchronous file read cannot be interrupted; record lookups read one small file per linked worktree, so this does not threaten the deadline.

Alternative rejected: keep per-command timeouts summing to under 30 s. The number of git calls depends on the number of linked worktrees and records, so no fixed per-call value bounds the sum.

### Build vs. adopt: check deadline
- Repository: `packages/utils/src/abortable.ts:70-95` `untilAborted(signal, work)` (exported from `packages/utils/src/index.ts`, already a dependency of `lib/gate-record.ts`) races work against an `AbortSignal`, rejects with `AbortError` on abort, observes the work's later rejection and removes its listener; `packages/coding-agent/src/exec/exec.ts:9-16` (`ExecOptions.signal`) ends a command on abort. `packages/coding-agent/src/extensibility/extensions/runner.ts:387` `raceHandlerWithTimeout` is module-private and its timeout result is the path that lets `session_stop` pass, so it is not used.
- Platform: https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static (`AbortSignal.timeout`), supported by Bun.
- Candidates: not searched, covered above.
- Decision: adopt `untilAborted` from `@oh-my-pi/pi-utils` for the race, `AbortSignal.timeout` for the deadline and `pi.exec`'s `signal` for ending commands; mapping the aborted race to the extension's refusal is project-specific glue, not a covered mechanism.

### D3. Repository answer

After `git rev-parse --show-toplevel`: exit 0 with a root continues; exit 128, not killed, with `not a git repository` on stderr returns `undefined` (no repository, no gate); anything else refuses with `Merge gate: git rev-parse --show-toplevel did not answer with a repository (<killed | exit N>: <first stderr line>); the claim was not checked. ...`. Git's message is matched as git writes it in the C locale; a git that prints it translated refuses instead of skipping (Risks). A killed validator run (`killed: true`) refuses with `did not finish` instead of the `rejected` text with empty detail.

### D4. Opt-out wording

The plan refusal's last sentence becomes: "Only a small change that will not go through a merge gate (a spike, or a one-file fix merged under the direct-commit exception) opts out, with the line `- Merge gate: not applicable (<reason>)`." It follows `rule://plan-merge-gate` "Opting out"; the validator still decides whether an opt-out plan passes.

### D5. Validator detail with a marker

One helper `validatorDetail(result, limit)` takes `stderr || stdout`, trims, splits lines, and above `limit` returns the first `limit` lines plus `(N more lines not shown)`. Limits stay 4 (`propose`) and 6 (stop): the reason must stay short, and the marker tells the agent to run the validator itself for the rest.

### D6. Causes

- `proposedPlan` returns `{ kind: "plan", plan } | { kind: "missing" } | { kind: "error", message }`. The host's `resolveApprovedPlan` reports "no slug" and "no plan file" as `ToolError` (`plan-mode/approved-plan.ts`); only those map to `missing` and the existing `NO_SLUG_PLAN` hint. Any other error (EACCES, EISDIR from `readPlanFile`) maps to `error`, and `checkPlan` blocks with `Merge gate: could not read the proposed plan (<message>).` The header comment "Nothing here throws" stays true: the function catches and classifies.
- `recordAt` returns a new kind `malformed` when the file at the cited path parses as no JSON (`SyntaxError`, including an empty file). Retired ids still refuse first. When no checkout holds a matching current record and one or more hold a malformed file, the reason names the first such checkout's file as not valid JSON instead of saying no record exists. A matching current record in another checkout still counts, as today.

### D7. F1 harness

F1 loads the worktree's `team-config/agent/extensions/merge-gate.ts` through the host's `loadExtensions` into a real `ExtensionRunner` with the default 30 s handler budget and `localProtocolOptions`, and drives `emitSessionStop` and `emitToolCall` against disposable git fixtures in a temporary directory (main checkout plus linked worktrees, `origin/HEAD` for the settled path). `OMP_GATE_VALIDATOR` points at a wrapper that runs the real validator unless the row's mode file selects a stall (sleep 120 s, writes its pid), a long rejection (10 or 7 lines, exit 1), or nothing else. A PATH shim `git` delegates to the real git except for the rows that need `rev-parse --show-toplevel` to be killed by a signal or to print `dubious ownership` and exit 128. Each row runs on its own fixture and is independent of the others. The harness also measures B-02: the real claim check's wall time in this repository and its linked worktrees for a cited record path that exists in none of them (enumeration plus one lookup per worktree), and the duration bun reports for the validator test "#given an untouched OpenSpec change folder #when its record is validated #then it passes" as an upper bound for one full validator run.

## Verification plan

Tests are in `team-config/tests/merge-gate.test.ts`; RED and baseline-pass outputs live under `.omp/team-config/evidence/gate/merge-gate-fail-closed/red/`.

- Requirement: merge-gate-enforcement / Claim check refuses the stop when a step fails
  - Level: unit
  - Proof: "fail-closed claim check" › "refuses the stop with the read error when the cited record path is a directory", "refuses the stop with the error when a command of the check rejects", "refuses the stop when the cited record file cannot be read (EACCES)"; RED at `red/claim-check.txt`
- Requirement: merge-gate-enforcement / Only a not-a-repository answer skips the claim check
  - Level: unit
  - Proof: "repository answer" › "refuses the stop when git rev-parse was killed", "refuses the stop on another fatal git error with exit 128"; RED at `red/claim-check.txt`
- Scenario: merge-gate-enforcement / Only a not-a-repository answer skips the claim check / Outside a repository
  - Proof: "session_stop" › "checks the repository for a merge claim" (stub stderr set to git's real message); baseline-pass at `red/baseline-pass.txt`, GREEN in the 1.1 run
- Requirement: merge-gate-enforcement / Checks settle within their own deadline
  - Level: unit
  - Proof: "check deadline" › "refuses the stop when the claim check passes its deadline and aborts the running validator" (RED at `red/claim-check.txt`), "blocks the propose when the plan check passes its deadline" (RED at `red/plan-check.txt`)
- Scenario: merge-gate-enforcement / Checks settle within their own deadline / Negative control
  - Level: real-surface
  - Proof: F1 row `deadline`, `.omp/team-config/evidence/gate/merge-gate-fail-closed/f1/deadline.md`
  - Reason: only the real host's 30 s handler budget racing the extension's real 25 s deadline shows which one settles the stop; the unit harness calls the handler directly and has no host budget.
- Requirement: merge-gate-enforcement / Plan refusal limits the opt-out to small changes outside a merge gate
  - Level: unit
  - Proof: "plan-only validator" › "offers the opt-out line only to a small change outside a merge gate"; RED at `red/plan-check.txt`
- Requirement: merge-gate-enforcement / Cut validator output carries a marker
  - Level: unit
  - Proof: "validator detail" › "marks the lines not shown in a stop refusal" (RED at `red/claim-check.txt`), "marks the lines not shown in a plan refusal" (RED at `red/plan-check.txt`)
- Scenario: merge-gate-enforcement / Cut validator output carries a marker / Short rejection
  - Proof: "validator detail" › "shows a short rejection whole, without a marker"; baseline-pass at `red/baseline-pass.txt`, GREEN in the 2.1 run
- Requirement: merge-gate-enforcement / Refusals name the real cause
  - Level: unit
  - Proof: "refusal causes" › "blocks a propose whose plan file cannot be read with the read error" (RED at `red/plan-check.txt`), "names a cited record that is not valid JSON" (RED at `red/claim-check.txt`)
- Scenario: merge-gate-enforcement / Refusals name the real cause / Missing plan file
  - Proof: "plan slug resolution" › "refuses a propose with no plan file on disk, checking nothing"; baseline-pass at `red/baseline-pass.txt`, GREEN in the 2.1 run
- Expensive runs: the F1 harness (D7) runs once, on the head after the last code commit, and its capture stands for the tree that merges; no second run on `main` follows. Its rows use separate fixtures and are declared independent, so a failing row does not stop the others; a harness failure (fixture setup, a missing tool, the loader refusing the file) is reported as HARNESS-FAIL, apart from a product FAIL.

## Risks / Trade-offs

- [A check slower than 25 s now refuses a valid claim] → The refusal says the check did not finish; the agent or owner retries. F1 measures the real check's duration on this repository so the margin is known.
- [Git prints its not-a-repository message translated] → The claim is refused instead of skipped outside a repository; a merge claim outside a repository is not a normal case, and refusing is the safe side.
- [The deadline cannot interrupt a synchronous read] → Reads are one small file per linked worktree; a hung file system would still reach the host timeout. Accepted in gate.md.
- [Removing per-command timeouts lets one stalled git call use the whole budget] → The deadline still ends it and refuses; the outcome is the same refusal the per-call timeout would have reached.

## Migration Plan

Merge, then install the team config into each agent dir (`scripts/install-team-config.ts`), then restart running sessions; a session keeps the old hook until it restarts. Rollback: revert the merge commit and install again.
