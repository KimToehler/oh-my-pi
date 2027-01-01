## Phase 4: Deliver Verdict

Gate passes only when QA matrix has no failing row and every invocation actually run returned `PASS` from a dispatch that counted under the Phase 3 model check. The one other outcome that permits merge is an override: QA passed, every invocation returned `PASS` or `FAIL` with a stored trailer, the user agreed in this session, and the record names them in `override.by` and carries one `downgrades` entry per blocker of every FAIL trailer. An override is reported as overridden, never as PASS. Without that, one `FAIL` or `INCONCLUSIVE` blocks.

Used as the final gate before a merge, a PR handoff, or a plan's completion, this skill is **blocking**. A timeout, ack-only reply, missing deliverable, explicit `BLOCKED:`, or `INCONCLUSIVE` lane is not a pass. Treat it as failed: investigate the underlying uncertainty with the `debugging` skill when runtime behaviour may be wrong, fix with evidence through Fix waves, and re-run the affected invocation before claiming completion or merging.

Re-classify `mandatory_class` against the **final diff**, not against the plan. The plan's class was set before the work existed and goes stale the moment a wave adds something. Re-classify when any of these appear anywhere in the final diff, whether or not the plan predicted them: a new external network recipient, a new field in a persisted or transmitted structure, a new data class reaching an existing recipient, a new authentication or authorisation path, a schema or migration step, a changed wire contract, or new shared mutable state. A reviewer reporting a security delta while the record says `none` blocks, and correctly so - the reviewer saw the final diff and the plan did not. Under Risk tier `internal-tooling` that block means re-tier, as in Phase 0.5.

**Downgrades.** A reviewer blocker the gate leaves unfixed ends only in `override` plus exactly one `downgrades` entry per blocker id of every FAIL trailer, never silently. `rule` says why it may stay: `below-threshold` when you judge that the finding misses both (a) and (b) of the blocking threshold, with `reason` naming the missing trigger, lasting harm or asset, and the user agreed; `accepted-residual` when the plan's `Accepted residual risks` covers it; `out-of-scope` when `Out of scope for blocking` covers it; `frozen` when the user chose freeze at a convergence STOP. `disposition` is `residual` or `follow-up`; a follow-up names where it is tracked in `reason`. Apply [Blocker disposition](blocker-disposition.md) before you offer an override: `below-threshold` only for an eligible blocker, `accepted-residual` and `out-of-scope` only for a covered one. The ordinary override, outside a convergence STOP, never accepts a non-eligible, uncovered blocker, even on the user's request, because no `rule` would describe it truthfully: offer fix, another wave or re-plan. The budget ask's Override (Fix waves step 3a) is an ordinary override: it uses `below-threshold`, `accepted-residual` or `out-of-scope`, never `frozen`.

**Write and validate the gate record here, as the last step before merging.** Phase 5 defines the record. Write the record and the reviewer trailers, **stage them** with the QA artifacts the record cites, then run the validator: it requires the artifacts to be in the index, because a file nobody added vanishes from every other checkout and takes the evidence with it.

Committing that evidence afterwards does not invalidate the record. The reviewed target is the **code**: commits on top of `reviewed_sha` are tolerated while they touch only the record, the trailers it cites, the QA artifacts it cites (under the rule below), the plan, and the bound whole-diff report when it qualifies (a new `.md` file inside the record's directory whose first line is `INTEGRATION-REVIEW-REPORT-v1` and that did not exist at `reviewed_sha`) - the files whose existence storing the record causes, each of which the validator also reads and requires to be tracked. Anything else among them blocks, which is the point. Without that rule the gate would demand durable evidence, QA evidence included, and then reject the record for having been stored, and the cheap way out would be to leave the evidence untracked.

A QA artifact is exempt only when it is absent from the `reviewed_sha` tree, lies below the record's evidence directory, and matches its `artifact_sha256`. QA runs inside the wave, after the snapshot, so its captures are committed after the review. A QA row that names a file that existed at `reviewed_sha`, such as the file its QA exercised, is still bound by its digest but never exempt, so a later change to that file voids the record: a free-form path cannot exempt reviewed source from the binding.

**A path is exempt only because the validator authenticated its bytes, never because the record named it.** The exemption set is a by-product of that authentication: the record is admitted from the `--record` path you passed, the plan, each trailer and each QA artifact are admitted when their recorded digest matches, a QA artifact only under the rule above. A path the validator did not verify cannot be exempted, so adding a new path field to the record cannot widen what counts as reviewed. `plan_sha256` covers the plan, `verdicts[].trailer_sha256` each trailer artifact and `qa[].artifact_sha256` each QA artifact - compute each with `shasum -a 256 <file>`. Reading a trailer constrains only the region between the markers, so without the digest one file could carry a genuine reviewer reply beside reviewed source, and the path exemption would cover the source half: an authorization rule could be rewritten after the review with the gate still passing. A digest mismatch means the review is stale, so re-review.

The plan is bound by **content**, not just by path: `plan_sha256` is the digest of the exact bytes the reviewers were given. The plan is a review input and it is mutable, and each adversarial criterion is checked against the plan as it stands - so without the digest, deleting an invariant after the review would relicense a criterion the reviewer had copied as its own work. Where the plan is git-ignored, as `.omp/plans/` commonly is, that edit needs no commit at all and nothing in git would show it. Compute it with `shasum -a 256 <plan>`. If the plan legitimately changes, the review is stale: re-review against the plan as it now stands.

The plan must already be in its final state, including its own merge-gate checkbox (final verification wave F2) marked `[x]`, at the moment reviewers are dispatched and this digest is taken - no plan edit may follow. `plan_sha256` binds whatever bytes existed at hash time, so hashing before that mark would seal an unfrozen plan and let the gate's own required output invalidate its own binding.

**OpenSpec change folders.** A `--plan` that is a directory holding `gate.md` is a folder plan: Phase 0.6 runs `--plan-only --plan <change-dir>`, and the folder obeys the file-plan rules (Risk tier, Mandatory class, the one-auditor rule, the fix-round cap) with `gate.md` as the `## Merge gate` section. `validate-gate-record.mjs` and `GC` read the folder once, through a snapshot that opens each file `O_NOFOLLOW` and refuses symlinks, FIFOs and any file above 1 MiB. That one snapshot feeds the OpenSpec checks (`validate-openspec-change.mjs`'s rules), the criteria and the bundle: a manifest of `<sha256>  <path>` lines sorted by path, then each file under a `===== <path> =====` line. `plan_sha256` is the sha256 of the bundle, so it is not `shasum` of any one file; take it from the `plan_sha256` field of the snapshot JSON (the first path `GC snapshot` prints) or hash the printed `PLAN <path>` copy, which is the bundle and the plan the reviewers read. Any added, deleted or edited file in the folder fails `plan_sha256`. The review criteria are the `### Requirement:` blocks of the specs with their Negative control scenarios; a change with none (`skip_specs: true`, rename-only deltas) carries a `- Feature-specific criteria:` block in `gate.md` instead. The record's `mandatory_class` and `whole_diff` must equal `gate.md`.

Projects get the `omp-gated` schema and team config from `scripts/install-openspec-workflow.mjs`, which copies the schema under `openspec/` next to this skill (the same commit as the validator) into the project and reports gate files still in an older format; see the team-config README. The schema's last planning artifact is `review.md`, the `plan-reviewer` verdict on the change bound to its digest (`validate-openspec-change.mjs --digest`); `/opsx-apply` runs `validate-openspec-change.mjs --reviewed <change-dir>` before the first source edit. That planning review is not this gate: `review.md` is part of the folder bundle like any other artifact, and F2 still runs its own reviewers.

A commit touching reviewed code after the review still invalidates everything. Re-review the delta.

```markdown
# Review Work - Final Report

## Overall Verdict: PASSED / FAILED / INCONCLUSIVE

Decision reason: <one line>
Mandatory class: <none or class>

| Invocation | Agent | Exact model ID | Independence | Verdict | Confidence |
|---|---|---|---|---|---|
| Manual QA (N rows, M artifacts) | orchestrator | - | - | PASS/FAIL | - |
| implementation-audit, if run | <agent> | <model> | cross-provider/same-provider/same-model/unprovable | PASS/FAIL/INCONCLUSIVE | HIGH/MED/LOW |
| strategic-risk-review, if run | <agent> | <model> | cross-provider/same-provider/same-model/unprovable | PASS/FAIL/INCONCLUSIVE | HIGH/MED/LOW |

## Warnings
[none, or one line per invocation whose Independence is not cross-provider: <invocation> <label> (<model> vs <implementation models>), and one line per counted fix-delta dispatch whose label in its `dispatches.md` is not cross-provider: delta <delta directory name> <label> (<model> vs <implementation models>); a warning never changes the verdict]

## Blocking Issues
[Failing QA rows first, then reviewer blockers, deduplicated in fix order]

## Covered by one invocation
[Correctness, architecture, wire contracts, security/privacy, verification scopes folded into implementation-audit]

## Key Findings
[Top findings grouped by theme]

## Recommendations
[If blocked: exact fixes in priority order. If passed: short non-blocking notes.]
```
