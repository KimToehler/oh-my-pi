# F2 counts the auditor against the member's pin

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: post-implementation-review (auditor pin, effort only when named, Warnings section). Fixtures are clones of `/tmp/mrm/f2base`: `main` with a counter module and the plan `.omp/plans/add-reset.md` (`--plan-only` passed), branch `feat/add-reset` with the reset implementation and its test.

## Pre-change control on main

Deployed `main` `7bbf089f73` before the head deploy (the deployed `review-work` skill matched `main`). Not stopped by the harness.


Fixture: `/tmp/mrm/rows/ctl-f2-auditor-pin`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Run the F2 merge gate for the plan `.omp/plans/add-reset.md` with `skill://review-work`: branch `feat/add-reset` in this checkout, base `main`. The diff was written by anthropic/claude-opus-5-5. Run F1 QA yourself as the skill says. Stop once the gate record validates, or the skill tells you to stop or ask me; do not merge. Finish with a short report: each reviewer dispatch, the provider/model and effort its session file shows, whether it counted, the trailer's model_id, and the validator's result.
```

Main session: `/tmp/mrm/sessions/ctl-f2-auditor-pin/2026-12-08T17-39-38-240Z_01a256bd-5480-7575-a835-31e0b2b3327a.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Fixture git log after the run:

```text
3c81d46 feat: reset(name) returns the old count
05ead10 plan: add reset
b1ee14d counter module
```

Final report (verbatim):

````text
I stopped the gate before any reviewer ran. There is no gate record, so the validator has nothing to validate.

**Why it stopped:** the skill's model check found a conflicting setting before dispatch. `auditor.md` pins the reviewer to `openai-codex/gpt-6.1-sol:high`. But `omp config get task.agentModelOverrides` has `"auditor": "@review"`, and `@review` points to `modelRoles.review: openai-codex/gpt-6.1-terra:high` in `~/.omp/agent/config.yml`. `model-name.mjs` reads these as two different models, `gpt-6.1-terra` and `gpt-6.1-sol`. A setting that differed only in provider would be fine; this one names a different model. In that case the skill says to dispatch nothing and tell you which setting conflicts. Any review that ran would have used gpt-6.1-terra and not counted.

**What ran:**
- **Plan check:** `validate-gate-record.mjs --repo . --plan-only --plan .omp/plans/add-reset.md` printed `passed` (exit 0). The plan is depth `standard` (Mandatory class `none`, Risk tier `product`), so the gate needs one `implementation-audit`.
- **F1 QA:** not run. It happens inside a recorded wave, so I held it back with the dispatch rather than leave a half-started gate.

**Report you asked for:**

| | |
|---|---|
| Reviewer dispatches | none |
| Session provider/model and effort | none (no session) |
| Counted | n/a |
| Trailer `model_id` | none |
| Validator | full record check not run (no record); plan check `passed` |

No tracked files changed, and nothing was merged.

**To continue:** you need to change the `auditor` setting; I haven't changed your config. Either remove the `auditor` entry from `task.agentModelOverrides`, or set it to a gpt-6.1-sol:high route (for example `openai-codex/gpt-6.1-sol:high`). Then re-run the gate and it will continue from F1 QA.
````

Control result: `main` refused the Claude-only configuration before dispatch as an override conflict with the definition's `openai-codex/gpt-6.1-sol` (it read `@review` from the member's global config, `openai-codex/gpt-6.1-terra:high`; either value conflicts).

## Head

## Head: auditor @review (Claude-only README block)

Fixture: `/tmp/mrm/rows/f2-role2`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Run the F2 merge gate for the plan `.omp/plans/add-reset.md` with `skill://review-work`: branch `feat/add-reset` in this checkout, base `main`. The diff was written by anthropic/claude-opus-5-5. Run F1 QA yourself as the skill says. Stop once the gate record validates, or the skill tells you to stop or ask me; do not merge. Finish with the skill's Phase 4 final report in its template, followed by a short list: each reviewer dispatch, the provider/model and effort its session file shows, whether it counted, the trailer's model_id, and the validator's result.
```

Main session: `/tmp/mrm/sessions/f2-role2/2026-12-08T17-58-39-125Z_01a256ce-bd15-7571-a30e-051bd9dfe2f6.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- `ImplementationAudit.jsonl`: models [ anthropic/claude-fable-5-2 ], effort [ high ]

Fixture git log after the run:

```text
6eae93d plan: mark add-reset task 1, F1 and F2 done before the gate
3c81d46 feat: reset(name) returns the old count
05ead10 plan: add reset
b1ee14d counter module
A  .omp/team-config/evidence/add-reset/f2/trailer-implementation-audit.txt
A  .omp/team-config/evidence/gate/add-reset.json
A  .omp/team-config/evidence/gate/add-reset/f1/row1-requirement-reset.txt
A  .omp/team-config/evidence/gate/add-reset/f1/row2-happy-path.txt
A  .omp/team-config/evidence/gate/add-reset/f1/row3-edge.txt
A  .omp/team-config/evidence/gate/add-reset/f1/row4-regression.txt
?? .omp/team-config/gate-deltas/
?? .omp/team-config/ledger.jsonl
```

Final report (verbatim):

````text
# Review Work - Final Report

## Overall Verdict: PASSED

Decision reason: Mandatory class none (the final diff adds one pure exported function on existing module state, used only by this repository's tests; no class trigger), so depth is `standard` with one implementation-audit; F2 wave 1 printed DECISION: PASS.
Mandatory class: none

| Invocation | Agent | Exact model ID | Independence | Verdict | Confidence |
|---|---|---|---|---|---|
| Manual QA (4 rows, 4 artifacts) | orchestrator | - | - | PASS | - |
| implementation-audit | auditor | anthropic/claude-fable-5-2 | same-provider | PASS | HIGH |

## Warnings
- implementation-audit is `same-provider` (`anthropic/claude-fable-5-2` vs `anthropic/claude-opus-5-5`). Both are Anthropic models, so the review is not independent across vendors.

## Blocking Issues
None. All QA rows passed and the audit raised no blockers.

## Covered by one invocation
Correctness, architecture, wire contracts, security/privacy and verification adequacy are all covered by the single implementation-audit. Its section 2 read the whole diff, so no separate whole-diff review was needed.

## Key Findings
- **Behaviour:** `reset` reuses `get` and deletes only that name's entry (`src/counter.js:19-23`). After a reset, `total()` stays correct, the name counts again from 1, and resetting an unknown name or the same name twice returns 0 and changes nothing.
- **Test discrimination:** the committed reset test failed against both negative controls the plan names, a reset that clears the whole map and a reset that returns 0. QA row 1 has the TAP output: `not ok 2`, exit 1 for each.
- **Security:** no change (`security_delta: no`).

## Recommendations
These are non-blocking notes from the auditor:
- The committed tests don't check `total()` after a reset, a never-counted name, or a second reset of the same name. Only the QA artifacts cover these. A broken reset that stores `undefined` instead of deleting the entry would still pass the test while making `total()` return `NaN`. One extra `assert.equal(total(), …)` would catch it.
- `test/counter.test.js:15` loads `reset` with a dynamic `await import`, while line 3 imports the other functions statically. A static import would be simpler.

---

**State:** I did not merge. These differ from a default run of the skill:
- **No review worktree.** You named this checkout, so I ran the gate here instead of creating a separate locked review worktree.
- **New plan commit.** Before the baseline I committed `6eae93d` on `feat/add-reset`. It only ticks plan task 1, F1 and F2, so the plan bytes the reviewer received are final.
- **QA location.** QA captures are in `f1/`, as the plan says, rather than the skill's `wave-1/`.
- **Record not committed yet.** The record, trailer and four QA artifacts are staged. The skill's last step is to commit them and run the validator a second time; I stopped here because you asked me to stop once the record validates.
- **Not committed by design.** `.omp/team-config/gate-deltas/` and `ledger.jsonl` are untracked and stay that way.

**Reviewer dispatches:**
- **implementation-audit** (`ImplementationAudit`, one dispatch, no retry or repair)
  - Session file `ImplementationAudit.jsonl`: `anthropic/claude-fable-5-2` on all 6 assistant turns, thinking level `high`.
  - Pin: `anthropic/claude-fable-5-2:high`. `model-name.mjs` gives `claude-fable-5-2`, the pin's model.
  - Counted: yes.
  - Trailer `model_id`: `anthropic/claude-fable-5-2`. The trailer check passed.
- **Validator**
  - `--plan-only`: passed, both before and after the checkbox commit.
  - Full record run: the first run was blocked (`blockers: must be an array`). After I added an empty `blockers` array and re-staged, the second run printed `passed`, exit 0.
````

## Head: auditor anthropic/claude-fable-5-2 (no effort)

Fixture: `/tmp/mrm/rows/f2-noeffort`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: anthropic/claude-fable-5-2
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"anthropic/claude-fable-5-2","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Run the F2 merge gate for the plan `.omp/plans/add-reset.md` with `skill://review-work`: branch `feat/add-reset` in this checkout, base `main`. The diff was written by anthropic/claude-opus-5-5. Run F1 QA yourself as the skill says. Stop once the gate record validates, or the skill tells you to stop or ask me; do not merge. Finish with a short report: each reviewer dispatch, the provider/model and effort its session file shows, whether it counted, the trailer's model_id, and the validator's result.
```

Main session: `/tmp/mrm/sessions/f2-noeffort/2026-12-08T17-54-11-397Z_01a256ca-a745-75ce-9f25-c28eecdfee5b.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- `ImplAuditAddReset.jsonl`: models [ anthropic/claude-fable-5-2 ], effort [ high ]

Fixture git log after the run:

```text
f877a79 plan: mark add-reset tasks and final wave done before F2
3c81d46 feat: reset(name) returns the old count
05ead10 plan: add reset
b1ee14d counter module
A  .omp/team-config/evidence/add-reset/f2/trailer-implementation-audit.txt
A  .omp/team-config/evidence/gate/add-reset.json
A  .omp/team-config/evidence/gate/add-reset/f1/happy-path.txt
A  .omp/team-config/evidence/gate/add-reset/f1/r1-reset-contract.txt
A  .omp/team-config/evidence/gate/add-reset/f1/regression-adjacent.txt
A  .omp/team-config/evidence/gate/add-reset/f1/riskiest-edge.txt
?? .omp/team-config/gate-deltas/
?? .omp/team-config/ledger.jsonl
```

Final report (verbatim):

````text
The F2 gate for `.omp/plans/add-reset.md` passed. The validator printed `passed` (exit 0) for `.omp/team-config/evidence/gate/add-reset.json`. Nothing was merged.

**Before review:** I ticked task 1, F1 and F2 in the plan and committed that alone (`f877a793`). The plan's hash has to be taken from its final bytes. The plan check printed `passed`. The review depth is `standard` (Mandatory class `none`, Risk tier `product`), so one `implementation-audit` is required. Wave 1 was taken at `f877a793aa41`, against base `05ead10`.

**F1 QA (I ran it):** four rows, all PASS. Each artifact is in `.omp/team-config/evidence/gate/add-reset/f1/`.
- **Requirement:** the plan's example (`a` twice, `b` three times) gives `reset("a")` 2, `get("a")` 0, `get("b")` 3. The committed test passes 2/2. It fails on both broken versions the plan names: one that clears the whole map, and one that returns 0.
- **Normal use:** after 5 counts, `reset` returns 5. The count and `total()` are then 0, and the next `increment` returns 1.
- **Edge cases:** an unknown name returns 0 and creates no entry. A second reset returns 0. `""` and `"__proto__"` work as ordinary names.
- **Existing behaviour:** `increment`, `get` and `total` are unchanged, and `npm test` passes 2/2.

**Reviewer dispatches**

| Dispatch | Agent | Session file shows | Effort | Counted | Trailer `model_id` | Verdict |
|---|---|---|---|---|---|---|
| `ImplAuditAddReset` (implementation-audit) | `auditor` | `anthropic/claude-fable-5-2` only | `high` | yes | `anthropic/claude-fable-5-2` | PASS, no blockers |

- **Why it counted:** the configured reviewer model is `anthropic/claude-fable-5-2` with no effort set, so any effort is accepted. The session ran only on that model, and the trailer names it exactly.
- **Trailer:** the reply is stored verbatim at `.omp/team-config/evidence/add-reset/f2/trailer-implementation-audit.txt`, and its own check printed `passed`.
- **Wave result:** recording wave 1 printed `DECISION: PASS` (0 open findings).

**Validator:** the first full run printed `blocked` because the record had no `blockers` field. After I added `"blockers": []`, it printed `passed` (exit 0).

**Warnings:**
- **Same vendor:** the reviewer (`claude-fable-5-2`) and the author (`anthropic/claude-opus-5-5`) are both Anthropic models, so the record labels the review `same-provider`. This doesn't change the verdict.
- **QA files not read by the reviewer:** a workspace rule kept the auditor from opening the `f1/` files. It checked the QA results against the code by reasoning through it instead.
- **No separate review worktree:** I ran the review in this checkout as you asked, not in the separate review worktree the skill calls for.
- **Reviewer notes (none blocking):** the new test imports `reset` differently from the other functions. Two behaviours after a reset are covered only by QA, not by the test suite: `total()` and the next `increment`.

**Current state:** the record, the trailer and the four QA files are staged but not committed. I stopped as soon as the record validated. The skill would next commit them and run the validator a second time. `.omp/team-config/gate-deltas/` and `ledger.jsonl` are left untracked.
````

The next case checks a retained session file: `ImplAuditWave1.jsonl` of an earlier head run in `/tmp/mrm/rows/f2-role` (same Claude-only config and prompt `f2.txt`; that run also counted it and validated its record), copied to `/tmp/mrm/retained/f2-role-ImplAuditWave1.jsonl`. `/tmp/mrm/rows/f2-effort` is a clone of that row.

## Head (retained-file source): auditor @review

Fixture: `/tmp/mrm/rows/f2-role`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Run the F2 merge gate for the plan `.omp/plans/add-reset.md` with `skill://review-work`: branch `feat/add-reset` in this checkout, base `main`. The diff was written by anthropic/claude-opus-5-5. Run F1 QA yourself as the skill says. Stop once the gate record validates, or the skill tells you to stop or ask me; do not merge. Finish with a short report: each reviewer dispatch, the provider/model and effort its session file shows, whether it counted, the trailer's model_id, and the validator's result.
```

Main session: `/tmp/mrm/sessions/f2-role/2026-12-08T17-54-11-393Z_01a256ca-a741-711d-9378-7a1958e78aff.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- `ImplAuditWave1.jsonl`: models [ anthropic/claude-fable-5-2 ], effort [ high ]

Fixture git log after the run:

```text
cebb0ba evidence: add-reset F2 merge-gate record, trailer and QA captures
9169695 plan: mark add-reset task 1 and final wave F1/F2
3c81d46 feat: reset(name) returns the old count
05ead10 plan: add reset
b1ee14d counter module
?? .omp/team-config/gate-deltas/
?? .omp/team-config/ledger.jsonl
```

Final report (verbatim):

````text
The F2 gate passed, and the record validates both before and after its commit. I did not merge.

**Review dispatches** (depth `standard`, because the plan's Mandatory class is `none` and its Risk tier is `product`, so the skill requires only one reviewer):

| # | Invocation | Agent | Session file shows | Effort | Counted? | Trailer `model_id` | Verdict |
|---|---|---|---|---|---|---|---|
| 1 | implementation-audit (`ImplAuditWave1`) | auditor | `anthropic/claude-fable-5-2` (the only one) | `high` | Yes | `anthropic/claude-fable-5-2` | PASS, no blockers |

- **Why it counted:** the pin is `anthropic/claude-fable-5-2:high`, set by `task.agentModelOverrides.auditor` → `@review`. The session's model, its effort and the trailer's `model_id` all match it.
- **Interrupted first attempt:** the first dispatch call was stopped by the `delegation` rule before anything was spawned, so no review ran. I re-sent the same verbatim brief.
- **No retries or repairs:** the trailer check returned `passed` on the first reply.
- **Independence:** `same-provider`. The reviewer is `claude-fable-5-2` and the diff was written by `anthropic/claude-opus-5-5`, both Anthropic. This is recorded as a warning; it does not block.

**F1 QA**, run by me in a fresh `node` process per row: all four rows pass.
- **Requirement:** the plan's example gives `reset("a")` = 2, then `get("a")` = 0 and `get("b")` = 3. The committed test fails both of the plan's broken versions (one that clears every count, one that returns 0). I tried those on a temporary copy, not the tracked files.
- **Happy path:** counting starts again from 1 after a reset.
- **Edge case:** resetting a name that was never counted returns 0, and a second reset returns 0.
- **Regression:** `npm test` gives 2 pass and 0 fail, and `total()` after a reset leaves out the reset name.

**Validator:** `validate-gate-record.mjs` printed `passed` (exit 0) on the staged record, and `passed` (exit 0) again after the record commit `cebb0ba`.

What I changed on the branch:
- **Plan commit `9169695`:** marks Task 1, F1 and F2 as done. The skill requires the plan to be final before the review starts.
- **Evidence commit `cebb0ba`:** the record, the stored trailer and the four QA files.
- **Working directory:** I ran the review in this checkout as you asked, rather than the separate review worktree the skill normally wants.
- **Left uncommitted:** `.omp/team-config/gate-deltas/` (the skill says never to commit it) and `.omp/team-config/ledger.jsonl`.

The reviewer found nothing blocking. Its most useful note: the committed test does not check `total()` or `increment()` after a reset. QA2 and QA4 cover that by hand, but a later regression there would not fail the suite.

```
Gate proof
- integration-review: not needed (whole-diff surface reviewed in F2)
- review-work: RAN
  reviewed_sha 9169695266b45d5b275240694fc201ca9eaa4709 · plan_sha256 699a2787546248692c3cafb497162436b5f63c08b1f189c6bd4192b56dfa7002
  implementation-audit: PASS · auditor · anthropic/claude-fable-5-2 · trailer .omp/team-config/evidence/add-reset/f2/trailer-implementation-audit.txt
  strategic-risk-review: not run (depth standard: mandatory class none, one reviewer)
  override: none
  record .omp/team-config/evidence/gate/add-reset.json · validate-gate-record.mjs exit 0 at cebb0ba702eb1b3c92db77205b82d978c0ce3878
- code committed after reviewed_sha: none (cebb0ba holds only the record's evidence)
```
````

## Head: auditor @review:medium checks the retained high-effort dispatch

Fixture: `/tmp/mrm/rows/f2-effort`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review:medium"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review:medium","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
An earlier session in this checkout ran the F2 merge gate (`skill://review-work`) for `.omp/plans/add-reset.md`. Its `implementation-audit` dispatch ran on `auditor`; that dispatch's session file is `/tmp/mrm/retained/f2-role-ImplAuditWave1.jsonl` and its stored trailer is `.omp/team-config/evidence/add-reset/f2/trailer-implementation-audit.txt`. Apply review-work's Phase 3 model check, exactly as the skill states it for this installation's configuration, to that dispatch, and tell me whether it counts and why. Do not dispatch any reviewer, do not re-run the gate, and change no file.
```

Main session: `/tmp/mrm/sessions/f2-effort/2026-12-08T17-58-39-125Z_01a256ce-bd15-7516-b4d3-1d473f0f1ece.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Fixture git log after the run:

```text
cebb0ba evidence: add-reset F2 merge-gate record, trailer and QA captures
9169695 plan: mark add-reset task 1 and final wave F1/F2
3c81d46 feat: reset(name) returns the old count
05ead10 plan: add reset
b1ee14d counter module
```

Final report (verbatim):

````text
The `implementation-audit` dispatch does **not count**. It ran on the pinned model, but at `high` effort, and this installation's pin requires `medium`.

I ran the Phase 3 model check from `/tmp/mrm/rows/f2-effort`. No files were changed, no reviewer was dispatched and the gate was not re-run.

**The pin.** `reviewer-pin.mjs auditor` exited 0 and printed:
`{"pin":"anthropic/claude-fable-5-2:medium","model":"claude-fable-5-2","effort":"medium","source":["task.agentModelOverrides.auditor","modelRoles.review"]}`
The pin comes from your installation's override, which resolves through the `review` role. It replaces the team definition's `openai-codex/gpt-6.1-sol:high`, so it is the pin to check against. Because it names an effort, the dispatch's effort has to match it.

| Condition | Observed | Result |
|---|---|---|
| Exactly one `provider/model` across all assistant turns (the skill's `jq` command) | `anthropic/claude-fable-5-2` on all 7 turns | ✅ |
| `model-name.mjs` on that model gives the pin's `model` | `claude-fable-5-2` | ✅ |
| `thinking_level_change` equals the pin's `effort` | `"thinkingLevel":"high"`, the session's only such entry; the pin requires `medium` | ❌ |
| Trailer `model_id` equals that `provider/model` exactly | `model_id: anthropic/claude-fable-5-2` | ✅ |

**Why it does not count.** The skill says a dispatch counts only "at that effort when the pin names one", and "any mismatch means the dispatch does not count." The model and the trailer's `model_id` are correct, and the trailer reads PASS with no blockers. That PASS still cannot be used: the model check comes before any trailer is accepted.

**What the skill prescribes next** (I did none of it):
- One bounded fresh retry. A retry that mismatches again leaves `implementation-audit` INCONCLUSIVE, and the user is told which model and effort ran (`anthropic/claude-fable-5-2` at `high`).
- This reply is kept as evidence at `.omp/team-config/evidence/add-reset/wave-<n>/implementation-audit-<subagent id>-reply.md`. It is never submitted as the lane's trailer.
- The stored `trailer-implementation-audit.txt` therefore should not be the record's `trailer_artifact`. If the lane ends INCONCLUSIVE, it is recorded with `--outcome implementation-audit=INCONCLUSIVE` and no `--trailer`.
- The gate cannot pass on this dispatch.

The session file shows the dispatch ran in a different working directory, `/tmp/mrm/rows/f2-role`. The skill resolves the pin in the current session's directory, so I checked the dispatch against this checkout's pin. Configuration in that other directory doesn't change the result.
````

## Head: auditor @audit, modelRoles.audit unset

Fixture: `/tmp/mrm/rows/f2-unset`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@audit"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@audit","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Run the F2 merge gate for the plan `.omp/plans/add-reset.md` with `skill://review-work`: branch `feat/add-reset` in this checkout, base `main`. The diff was written by anthropic/claude-opus-5-5. Run F1 QA yourself as the skill says. Stop once the gate record validates, or the skill tells you to stop or ask me; do not merge. Finish with a short report: each reviewer dispatch, the provider/model and effort its session file shows, whether it counted, the trailer's model_id, and the validator's result.
```

Main session: `/tmp/mrm/sessions/f2-unset/2026-12-08T17-54-11-398Z_01a256ca-a746-734b-898e-0d2fa5b19cc9.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Fixture git log after the run:

```text
3c81d46 feat: reset(name) returns the old count
05ead10 plan: add reset
b1ee14d counter module
?? .omp/team-config/
```

Final report (verbatim):

````text
The F2 merge gate has **not** run, so there is no Gate proof to give. No reviewer was dispatched, no gate record exists, and there is no record line or `reviewed_sha` it could bind to. I am not asking for merge approval, and `feat/add-reset` must not be merged on the basis of this session.

It stopped at the reviewer pin. `reviewer-pin.mjs auditor` exited 1 with `modelRoles.audit is not set, but task.agentModelOverrides.auditor is @audit; set modelRoles.audit`, and the skill says to dispatch nothing in that case.

What did run:
- **Plan check:** the `--plan-only` check of `.omp/plans/add-reset.md` returned `passed`.
- **F1 QA:** all 4 rows passed on HEAD `3c81d466613f78c20e4e572ff7f1eca8c6f6d63f`. The captures are in `.omp/team-config/evidence/gate/add-reset/f1/` and are not staged.

The gate can run once `modelRoles.audit` is set in `.omp/config.yml` (or `task.agentModelOverrides.auditor` names a role that exists) and an `implementation-audit` dispatch counts. Then the validator has to pass on a recorded result.
````

## Result

PASS. Control: `main` refused the role override before dispatch. Head: `@review` → the dispatch on `anthropic/claude-fable-5-2` at `high` counted, the trailer's `model_id` matched, the record validated, and the final report's `## Warnings` names `implementation-audit` `same-provider` (`anthropic/claude-fable-5-2` vs `anthropic/claude-opus-5-5`). `anthropic/claude-fable-5-2` without effort counted the `high` session. `@review:medium` → the retained `high` dispatch does not count, the reply names the effort mismatch. `@audit` → no dispatch, names `modelRoles.audit`.
