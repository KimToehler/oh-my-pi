# merge-gate-enforcement Specification

## Purpose

Defines how the merge-gate extension's two checks, the merge claim at session stop and the plan at `propose`, behave when one of their steps fails, stalls or reads bad input: they refuse or block with the real cause and never let a claim or a plan through unchecked.

## Requirements

### Requirement: Claim check refuses the stop when a step fails
When a reply makes a merge or completion claim and any step of the claim check throws (a record path that cannot be read, a command that cannot be started, any other error), the stop SHALL be refused. The reason SHALL carry the error's message and tell the agent to fix the cause or state plainly that the gate has NOT run.

#### Scenario: Record path is a directory
- **WHEN** the claim's Gate proof cites `.omp/team-config/evidence/gate/demo.json` and that path is a directory in a linked worktree
- **THEN** the stop is refused and the reason carries the read error (EISDIR)

#### Scenario: A command of the check cannot be started
- **WHEN** a command the claim check runs fails to start and the extension API rejects the call with an error
- **THEN** the stop is refused and the reason carries that error's message

#### Scenario: Negative control
- **WHEN** the cited record path is unreadable (EACCES) in a linked worktree and the claim names a full reviewed SHA
- **THEN** letting the session stop MUST fail: the stop is refused, because an error in the check is not a passing record

### Requirement: Only a not-a-repository answer skips the claim check
The claim check SHALL be skipped only when `git rev-parse --show-toplevel` exits 128, not killed, with git's `not a git repository` message on stderr. Any other outcome that yields no repository root (killed, another exit status, exit 128 for another fatal error) SHALL refuse the stop with a reason naming the command and its outcome.

#### Scenario: Outside a repository
- **WHEN** a reply makes a merge claim in a directory where `git rev-parse --show-toplevel` exits 128 with `fatal: not a git repository (or any of the parent directories): .git`
- **THEN** the stop is allowed, as before this change

#### Scenario: Another fatal git error
- **WHEN** `git rev-parse --show-toplevel` exits 128 with `fatal: detected dubious ownership in repository`
- **THEN** the stop is refused and the reason carries git's message

#### Scenario: Killed rev-parse
- **WHEN** `git rev-parse --show-toplevel` is killed before it answers
- **THEN** the stop is refused and the reason says the command did not finish

#### Scenario: Negative control
- **WHEN** `git rev-parse --show-toplevel` ends with exit status -1 and `killed` true, as the host reports a process its timeout or signal ended
- **THEN** treating the directory as no repository MUST fail: the stop is refused

### Requirement: Checks settle within their own deadline
The claim check and the plan check SHALL each finish within a deadline shorter than the host's extension handler budget (25 s against 30 s). Past the deadline the check SHALL end the commands it still runs and refuse the stop, or block the `propose`, with a reason saying the check did not finish in time.

#### Scenario: Validator stalls at session stop
- **WHEN** the record validator started by the claim check has not exited by the deadline
- **THEN** the stop is refused before the host's handler budget ends, the reason says the claim check did not finish in time, and the validator process is ended

#### Scenario: Validator stalls at propose
- **WHEN** the `--plan-only` validator started for a `propose` has not exited by the deadline
- **THEN** the `propose` is blocked with a reason saying the plan check did not finish in time, not with the host's generic timeout message

#### Scenario: Negative control
- **WHEN** the record validator for a merge claim never exits and the host's 30 s handler budget runs out first
- **THEN** a session that stops through the host's timeout path MUST fail: the extension's refusal arrives before the host budget ends

### Requirement: Plan refusal limits the opt-out to small changes outside a merge gate
When the plan check refuses a plan, the reason SHALL offer the opt-out line `- Merge gate: not applicable (<reason>)` only for a small change that will not go through a merge gate, naming a spike or a one-file fix merged under the direct-commit exception, as the plan rule's opting-out section allows.

#### Scenario: Refused plan
- **WHEN** the `--plan-only` validator rejects a proposed plan
- **THEN** the reason carries the validator's detail, points to the plan rule, and offers the opt-out line only to a small change that will not go through a merge gate (a spike, or a one-file fix merged under the direct-commit exception)

#### Scenario: Negative control
- **WHEN** the plan check refuses a plan for a multi-file feature and its reason tells the agent that any work which will not go through a merge gate may add the opt-out line, without limiting it to small changes
- **THEN** that refusal text MUST fail: it offers the opt-out as a route past any refused plan

### Requirement: Cut validator output carries a marker
When a refusal shows the record validator's output and that output has more lines than the refusal shows (4 at `propose`, 6 at session stop), the reason SHALL end the shown lines with a marker giving the number of lines not shown.

#### Scenario: Long rejection at session stop
- **WHEN** the record validator rejects a claimed record with 10 lines of output
- **THEN** the reason shows the first 6 lines followed by `(4 more lines not shown)`

#### Scenario: Long rejection at propose
- **WHEN** the `--plan-only` validator rejects a plan with 7 lines of output
- **THEN** the reason shows the first 4 lines followed by `(3 more lines not shown)`

#### Scenario: Short rejection
- **WHEN** the validator's output fits the shown lines
- **THEN** the reason shows every line and no marker

#### Scenario: Negative control
- **WHEN** the validator prints 10 lines and the reason shows only the first 6 with nothing after them
- **THEN** that reason MUST fail: the agent cannot tell that rejected rules were left out

### Requirement: Refusals name the real cause
A refusal SHALL name the cause the check met. A proposed plan whose slug file exists but cannot be read SHALL block with the read error, not with the hint to write the plan to `local://<slug>-plan.md`. A cited record file that is not valid JSON SHALL be named as unreadable, not reported as a record that does not exist.

#### Scenario: Unreadable plan file
- **WHEN** `propose x` runs and `local://x-plan.md` is a directory
- **THEN** the `propose` is blocked and the reason carries the read error instead of the write-the-plan hint

#### Scenario: Missing plan file
- **WHEN** `propose x` runs and no `local://x-plan.md` exists
- **THEN** the `propose` is blocked with the hint to write the plan to `local://<slug>-plan.md`, as before this change

#### Scenario: Record is not valid JSON
- **WHEN** the claim's Gate proof cites a record path whose file in a linked worktree holds text that is not valid JSON, and no checkout holds a matching current record
- **THEN** the stop is refused and the reason names that file as not valid JSON

#### Scenario: Negative control
- **WHEN** the cited record file holds truncated JSON and the refusal says no record with that reviewed SHA exists in the repository
- **THEN** that refusal MUST fail: it sends the agent to re-run review-work instead of repairing the record
