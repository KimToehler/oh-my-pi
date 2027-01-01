---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 record validated by validate-gate-record.mjs. Use before calling work done, before a PR handoff or merge, or when the user asks to review completed work; also when a goal session of planned and reviewed changes starts or resumes, for references/standing-answers.md."
---

Validator: `$SKILL_DIR/scripts/validate-gate-record.mjs`, where `SKILL_DIR=~/.omp/agent/skills/review-work`. Always pass `--repo <repo root>` (Phase 0.6 `--plan-only`, Phase 2-3 `--trailer`, Phase 5 full run, `/opsx-archive` step 5 `--follow-ups`).

Convergence: `$SKILL_DIR/scripts/gate-convergence.mjs` (see Fix waves).

# Review Work - Gate Review Orchestrator

One reviewer at `standard` depth, two at `risky`, never an implicit panel. A single reviewer holding full context catches what a fan-out of narrow reviewers misses between seams. `risky` adds a second invocation with a different brief over the same inputs (Phase 0.5). Every invocation dispatches the named omp agent `auditor`; `oracle` is no gate reviewer, and a generic worker never is.

| Lane | Depth | Who runs it | Question it answers |
|------|-------|-------------|---------------------|
| Manual QA | `standard`, `risky` | You, orchestrator, on real surface | Does it actually work? |
| `implementation-audit` | `standard`, `risky` | One `auditor` invocation | Is implementation correct, safe, complete, and adequately verified? Its section 2 also reads the whole diff for seams, consistency, duplication and simplification. |
| `strategic-risk-review` | `risky` only | One `auditor` invocation, in the same batch | Does the whole diff hold, and which high-consequence risk did a line-level reading miss? |

Review completed implementation work through manual QA you run yourself plus the reviewer invocations the change's depth requires - see Phase 0.5. Review passes only when QA matrix has no failing row AND every invocation you ran returns `PASS`; the only other outcome that permits merge is the user-authorized override in Phase 4.

---

## Phase map

Each phase and section lives in one reference file below this skill's directory. Read the whole file before acting in its phase. A bare section or step name inside the skill (for example "Fix waves step 3a") names the file this map gives for that section.

| File | Holds | Read |
|---|---|---|
| `references/phase-0-context-and-depth.md` | Phase 0, Phase 0.5, Phase 0.6 | before Phase 0 |
| `references/change-verification.md` | Change verification | when Phase 0.5, a plan or a schema instruction names it |
| `references/phase-1-qa.md` | Phase 1 | before Phase 1 |
| `references/phase-2-briefs.md` | Phase 2 with both briefs, Phase 2.5 | before dispatch |
| `references/phase-3-collect.md` | Phase 3 | before dispatch (its model check resolves the pin first) and when a reviewer returns |
| `references/phase-4-verdict.md` | Phase 4 with the final report template | after the last verdict, and before judging a stored record or saying whether a change may merge |
| `references/blocker-disposition.md` | Blocker disposition | when a blocker needs a disposition |
| `references/proof-repair.md` | Proof repair | before you add or mend a test, QA script, fixture or evidence record, also without a plan and after a PASS, and before you run one that the work added or changed |
| `references/fix-waves.md` | Fix waves | F2: before Phase 1, for step 1; after each wave's verdicts |
| `references/standing-answers.md` | Standing answers in a goal run | in a goal run: when it starts or resumes, also after a compaction, because from inside a stuck run looks like progress; and on a budget ask or an F2 STOP |
| `references/phase-5-record.md` | Phase 5, Enforcement | after the last verdict, and before judging a stored record or saying whether a change may merge |
| `references/openspec-planning.md` | OpenSpec planning pitfalls | before creating or editing any artifact of an OpenSpec change, writing tasks.md, or a plan review |

## Stop rules

Each line quotes the condition of the sentence that governs it; that heading's text stays authoritative.

- "Any FAIL ends the review here": a failing QA row stops the review before any dispatch (`Phase 1`).
- Dispatch is "`task` with one item: `agent: "auditor"`", and "Send the brief below verbatim" (`Phase 2`).
- "A dispatch counts only when it ran on that model, and at that effort when the pin names one" (`Phase 3`).
- "Timeout, ack-only reply, empty result, missing deliverable, or explicit `BLOCKED:` is never `PASS`" (`Phase 3`, `Phase 4`).
- "A commit touching reviewed code after the review still invalidates everything" (`Phase 4`).
- "The depth is never lowered" (`Phase 0.5`).
- "An excluded blocker is never accepted, frozen or overridden at any path, even on the user's request" (`Blocker disposition`).
- "The owner can answer the two budget asks in advance", and a STOP with an `OWNER:` line is never answered that way (`Standing answers in a goal run`).
- The merge-gate extension "binds every merge/completion claim" to a validated record: "either the gate passes, or say plainly that it has not" (`Phase 5`, `Enforcement`).
