# Proposal

## Why

Every merged change adds follow-ups, but nothing works them off. Two repositories that use this workflow hold about 350 and 430 open ones, and in the first of them about three times as many were added as removed in the last 60 days. `/opsx-archive` records every reviewer note, whatever its weight, and an item leaves the list only when a later change happens to touch the same code.

The team also lacks a light path for small fixes. The plan rule names a "direct-commit exception" that no document defines, and the next step up is the full gate with a plan, QA rows and a bound record. That gate costs more than most follow-ups are worth and produces new ones.

## What Changes

- **New skill `follow-up-fixes`.** It works off a repository's follow-ups, usually from a scheduler with nobody there to answer. One run:
  - finishes the open work of an earlier run first;
  - takes one small group of items that concern the same place, defects before missing tests and cleanup, and leaves out files that another open worktree works on;
  - checks each item against today's code and closes an obsolete one, or one not worth its cost, with the reason;
  - fixes the rest, and starts each behaviour fix with a test that fails without it;
  - merges what the policy allows, hands the rest to the owner, and reports briefly.
- **Triage mode.** The first run in a repository only sorts the items into close, fix and ask the owner. It closes nothing before the owner has seen the list.
- **A policy per repository, `maintenance-policy.md`.** The skill is the same everywhere; the policy holds what differs: where the register is, its format and how an item is closed, what may merge without the owner, the protected surfaces, and where a merge happens and whether it is pushed. It refers to `dependency-policy.md` for checks and worktree commands instead of repeating them. A run never edits the policy. Without one, the skill only reports.
- **Room for the audit in the policy.** The format also has a place for a repository's audit topics and its known exceptions, code that looks wrong but is meant that way, each with its reason. The later audit skill reads both. The fixer already uses the exceptions: it closes an item that reports one of them.
- **A state file beside the policy, `maintenance-state.md`.** The run keeps it: items put off, with the reason and the condition for looking again, and open questions to the owner. The next run checks those conditions and asks no question twice. An item stays in the register until it is closed; the state file only points to it.
- **The register keeps its form.** A list in a roadmap and a table with IDs and statuses both work. Accepted residual risks are not open work; a run looks at one only when its reopening trigger is met.
- **The light path is defined once**, in the rule `plan-merge-gate`, for the skill and for ordinary small tasks:

  | Change | Needs before the merge |
  |---|---|
  | missing test, dead code, comment, rename without a behaviour change | green checks |
  | bug fix that restores specified behaviour | green checks, a test seen failing without the fix, one independent review |
  | anything in a mandatory class (credentials and personal data, schema and migration, wire contract, concurrency), or a surface the policy protects | the existing gate; an unattended run prepares it and the owner decides |
  | changed or new behaviour | an OpenSpec change, as today |

  A group takes the strictest row any of its items needs. A bug fix names the requirement it restores; without one it counts as changed behaviour. The light path needs no `gate.md` and no gate record.
- **Stricter intake in `/opsx-archive`.** It records a finding only when the finding names a concrete consequence: wrong behaviour, a risk, or a defect that a missing test would let through. Downgraded blockers and accepted risks are always kept. The archive summary lists every finding it did not record, so nothing disappears unseen.
- **The four taken follow-ups** are proof gaps. Three are in the same archive step, and the sessions that prove the new intake also cover them. The fourth is a missing test of the claim check in `merge-gate.ts`, whose test file this change edits anyway.

## Outside this change

- The skill that audits a whole codebase, and the setup in each repository; see "Later steps".
- Changes to the full gate, its depth rule or its record format.

## Later steps

In this order, each planned on its own:

1. **First repository**: write its policy with the owner's merge permission, run the triage, then switch on the scheduled run.
2. **Further repositories**: the same steps, each with its own merge decision by the owner. Until then the skill only reports there.
3. **Audit skill `codebase-audit`**, a change of its own in this repository, once the first register shrinks. One run takes one topic, such as the database schema, time and units, or error handling. It counts the variants of a pattern and looks at the outliers, a second agent tries to refute each finding, and at most ten findings reach the register. It changes no code. The fix for a kind of defect that can return includes a test that stops it from returning.

## Capabilities

### New Capabilities

- `follow-up-fixes`: how a run selects, checks, fixes, merges and closes follow-ups, what the repository's maintenance policy decides, and what a run does without one.
- `light-merge-path`: which small changes may merge without the merge gate, and what each kind needs instead.

### Modified Capabilities

- `review-follow-ups`: the archive records only findings that name a concrete consequence and lists the ones it leaves out.
- `merge-gate-enforcement`: the text that refuses a plan offers the opt-out for the light path instead of the undefined "direct-commit exception".

## Impact

- **Team text**: new `team-config/agent/skills/follow-up-fixes/SKILL.md`; `team-config/agent/commands/opsx-archive.md` step 5; `team-config/agent/rules/plan-merge-gate.md`, section "Opting out"; `team-config/agent/skills/openspec/SKILL.md`, which routes small changes; `team-config/README.md`, for the skill and the OpenSpec bump procedure.
- **Code**: the refusal text in `team-config/agent/extensions/merge-gate.ts` and its test. The design has to settle how a session reports a light merge truthfully without the claim check asking for a gate record.
- **Repositories**: the stricter intake applies wherever `/opsx-archive` runs, as soon as the team config is installed. The fixer changes nothing in a repository without a policy.
- **Risk**: a run that merges alone can merge a wrong fix. The protected surfaces, the independent review and the rule that a doubtful group goes to the owner limit that.

## Follow-ups taken

- `team-config/README.md`: - `/opsx-archive` step 5 has no runtime proof that it collects a finding in an area `gate.md` names under `Out of scope for blocking`. F1 also never ran a proposal naming several documents that all have the section, or a repaired trailer, so those branches can misroute unnoticed. `team-config/agent/commands/opsx-archive.md:168`. Source: `follow-up-routing` `.omp/team-config/evidence/gate/follow-up-routing/f2/trailer-implementation-audit.txt`, N1
- `team-config/README.md`: - No capture shows that routing leaves the following sections byte-for-byte unchanged when `## Follow-ups` is not the last section of the destination, so an append under the next heading, or damage to it when a taken bullet is removed, would go unnoticed. `team-config/agent/commands/opsx-archive.md:174`. Source: `follow-up-routing` `.omp/team-config/evidence/gate/follow-up-routing/f2/trailer-implementation-audit.txt`, note 1
- `team-config/README.md`: - No archive capture combines a declared follow-up destination with a `## Follow-ups taken` entry naming another document, so an archive that also routes the removal to the destination, or deletes a newly appended item while removing the taken one, would go unnoticed; the archive fixtures hold no taken entries (`.omp/team-config/evidence/gate/follow-up-destination/tools/fixture.py:146`). `team-config/agent/commands/opsx-archive.md:176`. Source: `follow-up-destination` `.omp/team-config/evidence/gate/follow-up-destination/f2/trailer-implementation-audit-wave2.txt`, N1
- `team-config/README.md`: - No test covers a claim whose cited path holds invalid JSON in one linked worktree and a matching current record in another, so a change that lets the malformed copy refuse the claim (or hides it when no current record matches) would go unnoticed; the precedence is correct today. `team-config/agent/extensions/merge-gate.ts:349`. Source: `merge-gate-fail-closed` `.omp/team-config/evidence/gate/merge-gate-fail-closed/f2/trailer-implementation-audit-wave2.txt`, note 1

## Follow-ups destination

`team-config/README.md`
