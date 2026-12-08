---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 record validated by validate-gate-record.mjs. Use before calling work done, before a PR handoff or merge, or when the user asks to review completed work."
---

Validator: `$SKILL_DIR/scripts/validate-gate-record.mjs`, where `SKILL_DIR=~/.omp/agent/skills/review-work`. Always pass `--repo <repo root>` (Phase 0.6 `--plan-only`, Phase 2-3 `--trailer`, Phase 5 full run).

Convergence: `$SKILL_DIR/scripts/gate-convergence.mjs` (see Fix waves).

omp rules for this skill:

- Dispatch with the `task` tool; one item per reviewer (`agent: "auditor"`). Several items in one `tasks[]` run in parallel. Never use generic `task` workers as reviewers, and never `oracle`.
- `auditor` has no shell. Put the diff, changed-file list, and QA matrix into the brief itself.
- Store each reviewer's trailer verbatim at a tracked path whose file name contains `trailer` (e.g. `.omp/team-config/evidence/<plan basename>/f2/trailer-implementation-audit.txt`; under `.omp/team-config/` only `evidence/gate/**` and `*trailer*` files below `evidence/` stay addable, the rest is git-ignored, which is why cited QA artifacts live below the record's evidence directory), compute `trailer_sha256` with `shasum -a 256`, never retype it.
- `implementation_models`: the models that wrote the diff, from the session (main model and any `task` subagent's model badge), e.g. `anthropic/claude-opus-5-5`, `anthropic/claude-sonnet-5-5`. `model_id` comes from the reviewer's own trailer, which Phase 3's model check holds to the route its session ran on.
- Record path: `.omp/team-config/evidence/gate/<plan-basename>.json` or the repo's convention (`docs/evidence/<slug>/merge-gate.json` in onara). The record's evidence directory is the record path without `.json` (default `.omp/team-config/evidence/gate/<plan-basename>/`); QA captures go there. The record, every trailer and every cited QA artifact must be staged before validating.

# Review Work - Gate Review Orchestrator

One reviewer at `standard` depth, two at `risky`, never an implicit panel. A single reviewer holding full context catches what a fan-out of narrow reviewers misses between seams. `risky` adds a second invocation with a different brief over the same inputs (Phase 0.5). Every invocation dispatches the named omp agent `auditor`; `oracle` is no gate reviewer, and a generic worker never is.

| Lane | Depth | Who runs it | Question it answers |
|------|-------|-------------|---------------------|
| Manual QA | `standard`, `risky` | You, orchestrator, on real surface | Does it actually work? |
| `implementation-audit` | `standard`, `risky` | One `auditor` invocation | Is implementation correct, safe, complete, and adequately verified? Its section 2 also reads the whole diff for seams, consistency, duplication and simplification. |
| `strategic-risk-review` | `risky` only | One `auditor` invocation, in the same batch | Does the whole diff hold, and which high-consequence risk did a line-level reading miss? |

Review completed implementation work through manual QA you run yourself plus the reviewer invocations the change's depth requires - see Phase 0.5. Review passes only when QA matrix has no failing row AND every invocation you ran returns `PASS`; the only other outcome that permits merge is the user-authorized override in Phase 4.

---

## Phase 0: Gather Review Context

Before running anything, collect these inputs. Extract from conversation history first - the user's original request, constraints discussed, and decisions made are usually already in the thread. Only ask if truly missing.

<required_inputs>

- **GOAL**: The original objective. What was the user trying to achieve? Pull from the initial request in this conversation.
- **CONSTRAINTS**: Rules, requirements, or limitations. Tech stack restrictions, performance targets, API contracts, design patterns to follow, backward compatibility needs.
- **BACKGROUND**: Why this work was needed. Business context, user stories, related systems, prior decisions that informed the approach.
- **CHANGED_FILES**: Auto-collect via `git diff --name-only HEAD~1` or against the appropriate base (branch point, specific commit).
- **DIFF**: Auto-collect via `git diff HEAD~1` or against the appropriate base.
- **FILE_CONTENTS**: The full content of each changed file plus the neighboring files that show the established patterns. Required verbatim when the resolved reviewer cannot read files; when your surface's gate reviewer can read files and run commands, pass the paths and the diff instead of pasting everything.
- **RUN_COMMAND**: How to start/run the application. Check `package.json` scripts, `Makefile`, `docker-compose.yml`, or ask the user.
- **CONTEXT_MINING**: What the history and the trackers say about this area (collected below).

</required_inputs>

Review PRs and branches from a dedicated review worktree only: create or attach one with `git worktree add <path> <branch>` before collecting changed files, diff, file contents, or running checks, then immediately lock it with `git worktree lock <path> --reason "review:<pr-or-branch>"`. The main worktree is read-only context; never checkout, test, or edit the review branch there.

**Auto-collection sequence:**

```bash
# 1. Get changed files
git diff --name-only HEAD~1  # or: git diff --name-only main...HEAD

# 2. Get diff
git diff HEAD~1  # or: git diff main...HEAD

# 3. Detect run command
# Check package.json -> "scripts.dev" or "scripts.start"
# Check Makefile -> default target
# Check docker-compose.yml -> services

# 4. Mine the context the implementation may have missed (keep the output short)
git log --oneline -20 -- <each changed file>            # recent changes and their reasons
git log --all --oneline --grep="<keywords from goal>"    # related commits, reverts
gh issue list --search "<keywords>" --state all           # related issues (when gh is available)
gh pr list --search "<keywords>" --state all              # related PRs and their review comments
rg -n "TODO|FIXME|HACK" <changed files>                   # warnings left by previous authors
# plus: files that import the changed modules, tests touching the same paths,
# docs and config that reference the changed behavior
```

Record CONTEXT_MINING as a short list: source -> finding -> why it matters for this change. Slack, Notion, and Discord searches belong here too when those tools exist.

For GOAL, CONSTRAINTS, BACKGROUND - review the full conversation history. The user's original message almost always contains the goal. Constraints often emerge during discussion. If anything critical is ambiguous, ask ONE focused question - not a checklist.

---

## Change verification

Change verification is work done only to establish this change's evidence: its manual QA sessions, disposable fixtures and one-off evidence helpers. Code, instructions or tooling that will serve users, CI, installation, a benchmark or later reviews after delivery are part of the delivered change, even when named tests, docs or QA. Classify by use, not by location or filename.

For model-read instruction text, prove the delivered text deterministically, and exercise the changed workflow in fresh ordinary agent sessions on disposable fixtures. Retain the relevant outputs, written artifacts and successful tool interactions, and judge the observed behaviour directly. Do not require a deterministic checker that infers or re-scores model behaviour, or a new proxy, sandbox or credential for this evidence. Exercise each changed mechanism and its riskiest branch, plus adjacent behaviour. Name unexercised branches and uncertainty; never report them as passed. A missing proof of material behaviour still blocks under the existing threshold.

Derive Mandatory class from the behaviour and reach of the delivered change, not from the tools used to verify it. An ordinary session using its existing provider authentication does not make an instruction-only change auth-secrets-pii. Verification that discloses a credential, weakens access or damages protected data is still a security defect: stop and replace the unsafe verification. This never exempts delivered auth, migration, wire/API or concurrency/state behaviour from its class, including changes to an existing state machine.

---

## Phase 0.5: Decide the review depth

Read plan's `## Merge gate` section as input, not a command. The change's depth decides which invocations run; record a one-line `decision_reason`.

**Depth.** An OpenSpec change reads `Depth` from its `gate.md`, the same field and rules as `openspec-plan-review` "Review depth follows the change's risk". A plan-mode plan has no such field: derive it here by the same rule. It is `risky` when the Mandatory class is not `none`, otherwise `standard`; the class alone sets the depth, so a plan with class `none` that changes a review, gate or release mechanism is `standard`. When the final diff shows a mandatory class the plan lacks, reclassify, record why in `decision_reason`, and the class sets the depth; never raise without a class, never lower. The depth is never lowered: not because the final diff looks small, not because a lane is costly. A `risky` gate that ran only `implementation-audit` fails.

| Depth | Invocations |
|---|---|
| `standard` | `implementation-audit` |
| `risky` | `implementation-audit` and `strategic-risk-review`, dispatched in one `task` batch |

Both invocations dispatch `auditor`. The whole-diff surface is reviewed inside them (Phase 2); there is no separate whole-diff lane.

**Risky is product work.** Under Risk tier `internal-tooling` the validator admits exactly one `implementation-audit`. A plan of that tier that has or reaches depth `risky`, whether its `gate.md` records it or a reclassification sets it, is re-tiered to `product`, with the user's agreement, before any reviewer is dispatched. Ask the user. On agreement:

- Fresh gate (no `GC baseline` yet): edit the plan to `- Risk tier: product` and commit it before the first `GC baseline`, which then records `product`. Put the agreement in `decision_reason`.
- Gate whose baseline already records `internal-tooling`: edit the plan to `- Risk tier: product`, then run `GC retier --by <user> --reason <text>` with the user's name and reason.

If the user declines, dispatch nothing, write no record, and tell the user that `risky` depth needs Risk tier `product`: offer re-plan or Stop. The gate never falls back to `standard`, because that would lower a required depth.

Judge consequence, never filename or commit message. Instructions, skills, config docs, runbooks, and generated contracts change behaviour, and "dependency bump" and "revert" are not inherently safe.

These classes always mean `risky`, so both invocations run:

1. auth, secrets, PII: the change touches a real credential, an authentication or authorisation path, or third-party personal data. A real credential currently grants access outside disposable local/test services, regardless of where it is stored; a provider key or production token in a local `.env` is real. A synthetic password generated only for the developer's disposable local stack, or a test fixture that grants no external access, is not.
2. schema or migration
3. wire contract or public API shape
4. concurrency or state machine

Each class is judged on the delivered change as `Change verification` defines it, never on the tools used to verify it.

Judgement habituates toward "does not need it". Across 400 repeat reviewers and 11,429 reviews, approval drifted from 30.1% to 36.8%, inline comments fell 22%, and word count fell 28%, while rising approval negatively correlated with comment effort ([Habituation at the Gate](https://arxiv.org/abs/2606.22721)). These four classes remain immune to that drift, supported by [OWASP ASVS](https://github.com/OWASP/ASVS) and [OWASP Top 10](https://owasp.org/www-project-top-ten/).

**Risk tier.** Read `- Risk tier:` from the plan's `## Merge gate`; a plan without it is `product`, and the validator refuses any value other than exactly `product` or `internal-tooling`. `product`: this phase as written. `internal-tooling` (dev, CI, and proof tooling that reaches no protected asset as the blocking threshold defines it): `mandatory_class` is `none`, the depth is `standard`, so exactly one `implementation-audit` runs and the budget ask comes after one fix round (Fix waves step 3a); a further round the user grants ends at the third wave, where `GC` stops for freeze or re-plan (Fix waves step 3). Changing a review, gate or release mechanism does not make a plan `product` by itself. A change to what the merge-gate record, its trailers or the record validator, including the modules it imports, bind or accept reaches the audit trail and is `product`. The validator refuses a record for this tier with any other class or reviewer set. A reviewer's `security_delta: yes` reports a real credential, an authentication or authorisation path, third-party personal data, or weakened access to a protected asset, and therefore means the work is product: set `- Risk tier: product` in the plan, run `GC retier --by <user> --reason <text>`, reclassify, and review again. A synthetic credential limited to disposable local/test services is `security_delta: no`.

## Phase 0.6: Resolve and record

Before anything is dispatched, run the plan half of the validator against the plan alone: `node $SKILL_DIR/scripts/validate-gate-record.mjs --repo <repo root> --plan-only --plan <plan-path>`. It runs the `## Merge gate` criteria check the full validation runs at the end, plus two plan-time rules the full run does not repeat: the opt-out decision (only a top-level `- Merge gate: not applicable (<reason>)` outside code fences counts) and the abort-rule fields `Accepted residual risks` and `Out of scope for blocking`, each with concrete text or `none (<reason>)`. Both modes also read the optional `Risk tier`: exactly `product` or `internal-tooling`, and `internal-tooling` needs exactly one `Mandatory class` bullet whose whole value is `none`. A plan that fails it would fail the gate only after every reviewer was paid for, so fix the plan first, before `plan_sha256` is taken.

A plan written before the abort-rule fields existed fails this check. Reassess it, then add both fields honestly. Use `none (plan predates abort-rule fields; reassessed before F2)` only when the reassessment found nothing to name.

Resolve each invocation to one named agent. Record invocation, agent, exact resolved model ID, and the independence label before dispatch.

```
implementation_models = models that materially authored or rewrote the reviewed diff
review_model          = the exact resolved model used for the review
vendor(m)             = family of the MODEL NAME in m, routing prefix and variant suffix discarded

same-model     = vendor-bare name of review_model appears in implementation_models
same-provider  = vendor(review_model) appears among the implementation vendors
cross-provider = it does not
unprovable     = any model ID is `unresolved` or matches no known family
```

`auditor` runs on the member's resolved pin: `node $SKILL_DIR/scripts/reviewer-pin.mjs auditor` resolves `task.agentModelOverrides.auditor`, else the `model` of `auditor.md` in the active agent directory (the team definition says `openai-codex/gpt-6.1-sol:high`), with an `@role` value expanded through the member's `modelRoles` only, and Phase 3 checks that every dispatch ran on that pin. On the team definition, a diff written by Claude models (main model or `task` subagents) therefore yields `cross-provider`, while a diff written by a GPT model yields `same-model` or `same-provider`; a member who pins `auditor` to Claude gets the reverse. This records, it does not block: the final report lists every invocation whose label is not `cross-provider` under `## Warnings`. Purpose-built reviewer contract matters more than diversity alone. Same-model review is labelled `same-model`, never "cross-engine". When both model families materially implemented, record independence as unprovable rather than fabricating it.

Take the model ID from the reviewer's trailer, never from a config file. The harness states the exact resolved model in the subagent's own context and the trailer asks the reviewer to echo it; Phase 3's model check then holds that `model_id` to the one `provider/model` the dispatch's session file shows, so the record carries the route the session proves. An agent name or alias such as `auditor` or `@review` is a roster entry, not a model ID, and recording one produces an independence claim nothing can check. A trailer whose `model_id` is an alias, `unresolved` or any other value than that route fails the model check, and its dispatch does not count (Phase 3). Never substitute a plausible-looking alias.

Independence is derived, never asserted. Record `implementation_models` - the models that materially authored or rewrote this diff - and let the validator compute the label:

| Label | Meaning |
|---|---|
| `cross-provider` | reviewer and implementer come from different vendors: two samples, the cross-engine lane |
| `same-provider` | same vendor, different model, such as Sonnet implementing and Opus or Fable reviewing |
| `same-model` | one model on both sides, variant suffix ignored |
| `unprovable` | a model ID is `unresolved`, or names no known family |

`same-provider` is a legitimate outcome, not a lesser one. A reviewer sharing the implementer's vendor still reads the diff under a purpose-built contract, and often reads it better for knowing the idiom. The label records which kind of review happened; it blocks nothing on its own. A mismatch between your claim and the derivation does block.

The vendor comes from the **model name**, never from the routing prefix. `anthropic/claude-opus-5`, `openrouter/anthropic/claude-opus-5`, `github-copilot/claude-opus-5` and `<provider>/cc/claude-opus-5` are one model behind four prefixes, so all four read as Anthropic and pair as `same-model`. A variant suffix is a reasoning-effort knob on one model: `gpt-5.6-sol:medium` and `gpt-5.6-sol:xhigh` are `same-model`. A name matching no known family, which is what a roster alias such as `auditor` is, yields `unprovable` rather than a guess.

Models exhibit self-preference bias, and capability does not reliably reduce it ([Panickssery et al.](https://arxiv.org/abs/2404.13076)). Structured multi-dimensional judging cut measured bias about 31.5% in high-bias models ([Yang et al.](https://arxiv.org/abs/2604.22891)), which is one reason Phase 2 uses sectioned briefs.

An unresolvable invocation is recorded loudly with its reason and becomes `INCONCLUSIVE`. Never fan it out to generic `task` workers in place of the purpose-built reviewer.

## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate (F2), run Fix waves step 1 first.

1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build), or for an earlier head whose later commits cannot change what a row observed (a carry, below), consume it as QA rows instead of re-running. Cite evidence that is already tracked in the reviewed tree or lies below the record's evidence directory; copy anything else there before citing it, so the row names a file the record can bind. A fix committed after a capture stales a row only when its diff can change the behaviour that row observed; re-run exactly those rows and carry every other row, writing a one-line reason beside each carried row. Never re-run a row the diff cannot change in place of carrying it: the carry is required, not optional, and a fix in shared code stales only the rows whose observed behaviour reaches the changed code. A carried row's command is not executed again: when one script captures several rows, run it for the stale rows alone, never in full with the carried rows' output discarded. This governs QA rows only: the fix verification of Fix waves step 4 (the changed module's tests, the full suite once per fix round) still runs when a carried row has the same command, and its output never replaces or refreshes that row's capture. The delta review sees the carries (`{CARRIED ROWS}`, Fix waves step 5) and may reject one: re-run a row before the next wave when the delta review rejects its carry. A merge of the default branch after a capture stales rows like a fix, judged by its diff against the pre-merge head. Before the first F2 wave, re-run the rows that diff can change and list the carries with their reasons in the wave's `{QA MATRIX}`, which both briefs receive; after the baseline the merge is reviewed with the round's fix delta and its carries go into `{CARRIED ROWS}`.
2. **Pick the channel that faithfully exercises the surface** and capture the artifact:
   - HTTP: `curl -i` (or an API request context) - status line, headers, body.
   - CLI / TUI: a real pty - drive the command and keep the transcript; for color or layout evidence render through a browser-based terminal, never a `tmux capture-pane` dump.
   - Web: the real page in a real browser - omp's `browser` global in the `eval` tool (docs: `help://eval/browser`) - action log plus screenshot (`read` the PNG to inspect it).
   - Desktop / GUI: OS-level automation against the running app - action log plus screenshot.
   - Library / SDK: a script that imports and exercises the public API - transcript.
   - Model-read instruction text (skills, rules, agent prompts, schema instructions): fresh ordinary agent sessions on disposable fixtures, as `Change verification` describes - retained outputs, written artifacts and the successful tool interactions, judged directly.
   - Data-shaped work (migrations, configs, generated files): the resulting artifact itself, diffed or dumped.
3. **Cover rows by depth.** `standard`: one row per requirement of the change (per stated success criterion for a plan without specs), plus the three minimum rows: the happy path the goal names, the riskiest edge (empty, boundary, malformed, or concurrent input), and one regression on adjacent behavior the change could have broken. A `standard` requirement row exercises that requirement's scenarios inside the one row, one artifact for the row; never split it into a row per scenario. Reused captures (step 1) that split a `standard` requirement by scenario are folded into that requirement's row, whose artifact is one file citing them. Every capture that file cites is already tracked in the reviewed tree, or the file carries that capture's observed output verbatim: the record binds only the row's own artifact, and a capture committed after the review voids the record. `risky`, for an OpenSpec change whose design's verification plan the validator accepted: the same three minimum rows, one row per scenario the verification plan assigns to the real surface (a negative control is sized like any scenario, by its effective level: its own `Scenario:` override or else its requirement's level), and one requirement row per requirement with a cheaper-level scenario. Accepted means Phase 0.6's `--plan-only --plan <change-dir>` run printed `passed`; a session that has not seen that run in this review runs it before sizing, because a plan that reads well can still be refused. That requirement row is built like a `standard` one, one artifact for the requirement, and the artifact cites per cheaper-level scenario its retained RED output (behaviour the change alters) or its retained baseline-pass run on the unchanged code (behaviour the change preserves, labelled as such), and its GREEN run on the head, under the tracked-or-verbatim rule above; a missing citation of either kind, or a missing real-surface row, fails the matrix. The row count is 3 plus the real-surface scenarios plus the requirements with a cheaper-level scenario. A plan-mode plan, and an OpenSpec change without a validator-accepted verification plan, keep one row per scenario at `risky`, negative controls included, plus the same three minimum rows. A reused matrix (step 1) that lacks one of these rows is completed before any dispatch. Add a row for every other stated success criterion.
4. **Build the QA matrix** - one row per item step 3 lists:

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|----------|------------------------|----------|----------|---------|----------|

A row without an artifact path is not PASS. If the application cannot even start, that is an immediate FAIL.

Any FAIL ends the review here: report **REVIEW FAILED** with the failing rows and skip the gate reviewer - reviewing code that does not work wastes the reviewer. Fix first, then re-enter at Phase 0 with the delta. When this review is a plan's merge gate (final verification wave F2), each fix is first appended to the plan as an `N.` row under `## TODOs` (mirrored as a todo) before it is dispatched, so its completion is read as an implementation lane, not as a final-wave reviewer result with a missing verdict. Record the wave first (Fix waves step 3), then fix through Fix waves.

---

## Phase 2: Launch the reviewers

Launch invocations selected in Phase 0.5. Each is a leaf, read-only reviewer. It does not modify reviewed branch, fetch network context, or spawn sub-reviewers. Dispatch with the `task` tool and continue only independent report preparation while it runs; results are delivered automatically, so never poll.

### `implementation-audit`

What is forbidden is the fan-out copy: the same brief sent to several reviewers **on the same model**, split by scope. That produces correlated samples, duplicate repository reads, inconsistent scope boundaries, and verdicts needing reconciliation. Ensemble value depends on error independence ([Verga et al., Jury](https://arxiv.org/abs/2404.18796)); three lanes on one model is theatre. Do not split one audit into three same-model scope lanes.

The second lane, `strategic-risk-review`, is welcome only because its brief differs: it asks whole-diff questions the audit's line-level brief does not, and it is not fed the audit's findings. Both lanes run on one model (`auditor`, Phase 3 model check), so they share its blind spots; that is a recorded residual, not independence, and the second lane is never a replica of the audit. Folded scopes are recorded as **covered by one invocation**, never `SKIPPED`.

**Send the brief below verbatim.** Folding five lanes into one brief removed the trace a dropped lane used to leave: an omitted section produces no missing row, so the reviewer answers what it received, returns `PASS`, and nothing on disk records that a third of the assignment was absent. Paraphrasing or summarising the section list reintroduces exactly that hole. Substitute the `{...}` inputs and change nothing else. Put the diff, changed-file list, and QA matrix into the brief itself: `auditor` has no shell, so it cannot run `git diff`. A brief soliciting `APPROVE` or `REJECT` instead of the verdict token breaks the mapping the record depends on.

Dispatch: `task` with one item: `agent: "auditor"`, `solutionSpace: "Review of a finished diff; defects unknown"`, `task:` the brief below (the text between the fences).

```
Local implementation audit. No PR lookup, remote fetch, file write, or sub-reviewer dispatch.
Your reply ends with the REVIEW-TRAILER-v1 block given at the end of this brief, with its field names exactly as written there.

Inputs:
- Goal, constraints, and behavioural contract: {GOAL, CONSTRAINTS, BACKGROUND}
- Changed files and reviewed diff: {CHANGED_FILES, DIFF}
- Repository context and plan: {FILE PATHS, CONTEXT_MINING, PLAN}
- Manual QA matrix and artifacts: {QA MATRIX}
- Author-supplied behavioural criteria: {CRITERIA WITH FIVE FIELDS}

Asymmetry constraint: you have only the diff and the plan. You do not have my reasoning for any specific decision. If something looks wrong, flag it - I will dismiss what is intentional. Report what you find; the blocking threshold below decides which findings block.

Blocking threshold: report every finding you can substantiate, but mark it a blocker only when a realistic trigger leads to it and the result (a) breaks the goal, the value proof, a `## Merge gate` criterion, or an existing consumer - of the change, or of the plan when you review one - or (b) reaches a protected asset. A realistic trigger is normal use, input or state that occurs in ordinary operation, or an actor outside the trust boundary sending plausible input; a state the user would have to construct deliberately on their own machine (corrupted or permission-stripped local files, hand-inserted NUL bytes, racing manual runs) is not one. A gap that appears only for an input variant the change does not claim to handle (an alternative syntax or layout) and whose damage stays in the user's own environment and is reversible is a note, not a blocker. Work the plan excludes that the change implements anyway is a blocker without a trigger. A protected asset is production data, a real credential, third-party personal data, tenant isolation, money, an audit trail, or irreversible state; a local development default in the developer's own environment is not one. Weakening access to a protected asset counts even when no data moves. Judge by causation, not location: a defect the change causes or exposes in unchanged code counts; a pre-existing defect the change neither causes nor exposes is a note. Each blocker starts a line with `Blocker B<n>:` (numbered from B1 in order) and names its trigger, preconditions, impact, and whether the damage is reversible. A finding whose precondition already grants what exploiting it would gain is not a blocker. Every other finding is a note with one line on why it does not block. A false note costs nothing; a false blocker costs a fix wave.

Review exactly these five sections:
1. Goal and behavioural contract
2. Correctness, regressions, architecture, wire contracts
3. Security and privacy delta
4. Verification adequacy
5. Final `PASS | FAIL | INCONCLUSIVE`

In section 2, read the whole diff and not only line by line: look for cross-module seams, consistency, duplication and simplification across files.

Generate at least one adversarial behavioural criterion of your own using Phase 2.5 fields, and make every criterion you emit your own - the validator rejects a trailer carrying any criterion whose invariant is restated from the plan, so quoting one back beside an original does not satisfy the rule. Author-supplied criteria are inputs, never complete review scope.

Security scope: a finding blocks only when it cites changed lines in DIFF_RANGE, or shows change altered exploitability or exposure of pre-existing code. Otherwise label it `PRE-EXISTING / OUT-OF-SCOPE` as a note.

Brief guard: if this message did not carry all five numbered sections, or withheld the QA matrix, return INCONCLUSIVE and name what was missing. Do not answer a narrower brief as if it were the whole assignment.

Return each blocker on its own `Blocker B<n>:` line with severity, `file:line` or artifact evidence, violated contract, and fix direction. For every blocker name `class:` and list `sites:` across the whole tree with the search you ran, or `single instance: <reason>`. Confirm each listed class is closed at every site. Close with exactly one verdict token: PASS, FAIL, or INCONCLUSIVE.

End your reply with this block verbatim, filled in. It is the only record of what you were actually asked:

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: <numbers you received, comma-separated>
model_id: <your exact resolved model ID, or unresolved>
security_delta: <yes|no - yes only when the change touches a real credential, an authentication or authorisation path, or third-party personal data, or weakens access to a protected asset; a synthetic credential limited to disposable local/test services is no>
verdict: <PASS|FAIL|INCONCLUSIVE>
blockers: <the B<n> ids of your Blocker lines, comma-separated, when verdict is FAIL; none otherwise>
adversarial_criteria:
- invariant: <your own, not restated from the plan>
  positive_witness: <representative valid outcome>
  negative_control: <plausible broken outcome that MUST fail>
  observable: <runtime evidence distinguishing them>
  boundary: <layer where the result is checked>
END-REVIEW-TRAILER
```

### `strategic-risk-review`

When `risky`, launch one strategic-risk-review invocation in the same `task` batch as `implementation-audit`: both read the same committed inputs, so neither waits for the other. This reviewer is read-only and cannot run commands. Paste diff, changed-file list, and QA matrix inline. It gets no audit findings: its job is the whole-diff view, not a cross-check of the audit.

Pass this exact brief to resolved strategic-risk-review agent:

Dispatch: `task` item in the same `tasks[]` as the `implementation-audit` item: `agent: "auditor"`, `solutionSpace: "Strategic risk review of a finished diff; failure modes open"`, `task:` the brief below (the text between the fences).

```
Read-only strategic risk review. Do not run commands, fetch network context, modify files, or spawn sub-reviewers.
Your reply ends with the REVIEW-TRAILER-v1 block given at the end of this brief, with its field names exactly as written there.

Changed files:
{CHANGED_FILES}

Diff:
{DIFF}

Manual QA matrix:
{QA MATRIX}

Asymmetry constraint: you have only the diff and the plan. You do not have my reasoning for any specific decision. If something looks wrong, flag it - I will dismiss what is intentional. Report what you find; the blocking threshold below decides which findings block.

Blocking threshold: report every finding you can substantiate, but mark it a blocker only when a realistic trigger leads to it and the result (a) breaks the goal, the value proof, a `## Merge gate` criterion, or an existing consumer - of the change, or of the plan when you review one - or (b) reaches a protected asset. A realistic trigger is normal use, input or state that occurs in ordinary operation, or an actor outside the trust boundary sending plausible input; a state the user would have to construct deliberately on their own machine (corrupted or permission-stripped local files, hand-inserted NUL bytes, racing manual runs) is not one. A gap that appears only for an input variant the change does not claim to handle (an alternative syntax or layout) and whose damage stays in the user's own environment and is reversible is a note, not a blocker. Work the plan excludes that the change implements anyway is a blocker without a trigger. A protected asset is production data, a real credential, third-party personal data, tenant isolation, money, an audit trail, or irreversible state; a local development default in the developer's own environment is not one. Weakening access to a protected asset counts even when no data moves. Judge by causation, not location: a defect the change causes or exposes in unchanged code counts; a pre-existing defect the change neither causes nor exposes is a note. Each blocker starts a line with `Blocker B<n>:` (numbered from B1 in order) and names its trigger, preconditions, impact, and whether the damage is reversible. A finding whose precondition already grants what exploiting it would gain is not a blocker. Every other finding is a note with one line on why it does not block. A false note costs nothing; a false blocker costs a fix wave.

Answer four questions about the whole diff:
1. Does the change hold up architecturally against the rest of the system, and where are the cross-module seams between its files?
2. What is inconsistent, duplicated or needlessly complex across files, and where does simplification apply?
3. Which failure mode would hurt most in production, and is it handled?
4. What would a line-level reading of the diff miss?

Brief guard: if this message did not carry all four questions, the diff, the changed-file list, and the QA matrix, return INCONCLUSIVE and name what was missing.

Start each blocker with its own `Blocker B<n>:` line. For every blocker name `class:` and list `sites:` across the whole tree with the search you ran, or `single instance: <reason>`. Close with exactly one verdict token: PASS, FAIL, or INCONCLUSIVE.

End your reply with this block verbatim, filled in. It is the only record of what you were actually asked:

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: <numbers of the questions you received, comma-separated>
model_id: <your exact resolved model ID, or unresolved>
security_delta: <yes|no - yes only when the change touches a real credential, an authentication or authorisation path, or third-party personal data, or weakens access to a protected asset; a synthetic credential limited to disposable local/test services is no>
verdict: <PASS|FAIL|INCONCLUSIVE>
blockers: <the B<n> ids of your Blocker lines, comma-separated, when verdict is FAIL; none otherwise>
adversarial_criteria:
- invariant: <your own, not restated from the plan>
  positive_witness: <representative valid outcome>
  negative_control: <plausible broken outcome that MUST fail>
  observable: <runtime evidence distinguishing them>
  boundary: <layer where the result is checked>
END-REVIEW-TRAILER
```

Store each reviewer's trailer verbatim at a tracked path (copy it from the delivered result or `read agent://<id>`; never retype it) and point the record's `trailer_artifact` at it. The validator reads its facts from that file, so a trailer you paraphrase, trim, or write yourself is a fabricated review record, not a formatting shortcut. A trailer that is missing or fails the check below goes through Phase 3's **Trailer repair.**

Check each stored trailer as soon as it arrives, before the wave is recorded: `node $SKILL_DIR/scripts/validate-gate-record.mjs --repo <repo root> --trailer <trailer file> --invocation <implementation-audit|strategic-risk-review> --verdict <PASS|FAIL|INCONCLUSIVE> --plan <plan path from Phase 0.6>`, with `--verdict` set to the reply's verdict normalised as below. It applies every trailer rule of the Phase 5 record check except the model binding to the record's resolution, reads the file without requiring it to be tracked, and prints `passed` (exit 0) or `blocked` (exit 1, the finding on stderr). `--trailer` cannot be combined with `--record` or `--plan-only`.

Normalize verdicts before aggregation: reviewer `APPROVE` maps to `PASS`; `REJECT` maps to `FAIL`; anything else, including narrative without verdict token, maps to `INCONCLUSIVE` and blocks. A trailer whose `verdict` field carries `APPROVE` blocks outright - that token means the brief solicited the wrong vocabulary, so re-run the invocation with the verbatim brief instead of translating the answer or sending a trailer repair.

A returned `INCONCLUSIVE` naming missing brief sections is not a reviewer failure to retry around. It means the dispatched brief was incomplete: re-send the verbatim brief with the missing sections, then re-review.

## Phase 2.5: Criteria discipline

Every behavioural criterion carries five fields:

```
Invariant:        what must remain true
Positive witness: a representative valid outcome
Negative control: a plausible broken outcome that MUST fail the criterion
Observable:       the runtime evidence distinguishing them
Boundary:         the layer where the result is checked
```

Worked example:

```
Invariant:        the notice describes one coherent disposition for every omitted item.
Positive witness: "X was left out because only 3 sets can be included."
Negative control: "X was left out. Capped at 3 sets."
Observable:       the rendered sentence assigns no item both omitted and included-under-cap.
Boundary:         rendered UI copy, not source-key containment.
```

Root cause: each verification was built by same person, in same sitting, from same mental model as fix. A test derived from a belief tests belief. Those defects survived 15,715 green tests, clean typecheck, mutation testing, and real-harness probe.

Five fields are mandatory for semantic, policy, authorization, transformation, fallback, and boundary criteria. They are not required for mechanical criteria. "Generated file byte-equals canonical artifact" already discriminates. Reviewer must generate at least one adversarial criterion of its own. Author-supplied criteria are inputs, never complete review scope.

## Phase 3: Wait & Collect

Results arrive automatically; use `wait` only when blocked on them, and do independent root work meanwhile. Timeout, ack-only reply, empty result, missing deliverable, or explicit `BLOCKED:` is never `PASS`. Apply one bounded fresh-context retry; if unresolved, record `INCONCLUSIVE` with reason. Never fan out or use a long-lived reviewer carrying stale context.

**Model check.** Both invocations dispatch `auditor`. Its pin is the member's resolved pin (Phase 0.6): `node $SKILL_DIR/scripts/reviewer-pin.mjs auditor` prints one JSON line whose `pin` is the selector, `model` its model name and `effort` its level, or `null` when the pin names none. A dispatch counts only when it ran on that model, and at that effort when the pin names one. The pin names a model, not a route: model names are compared with `node $SKILL_DIR/scripts/model-name.mjs <selector>...`, which prints one name per selector, so the pinned model reached through another provider counts.

- Before any dispatch, resolve the pin with `reviewer-pin.mjs auditor` in this session's working directory. When it exits 1, this installation assigns `auditor` no model (no override and no model in `auditor.md`, a role the configuration does not set, a list or a role cycle): dispatch nothing, and tell the user its stderr line, which names the setting to add or fix. An override that differs from the definition is the member's pin, not a conflict, and dispatches.
- After each dispatch, and again after each trailer repair answer before its trailer is accepted, `read history://<subagent id>` and open the session file whose path it prints. List the distinct `provider/model` of every assistant turn, the repair turn included, with `jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' <file> | sort -u`. The dispatch counts only when that list holds exactly one `provider/model`, `model-name.mjs` prints the pin's `model` for it, the dispatch's `thinking_level_change` value equals the pin's `effort` when the pin names one (a pin without an effort accepts whatever level the session records), and the trailer's `model_id` equals that one `provider/model` exactly: the gate record takes its model from the trailer, so the trailer must name the route the session ran on. Any mismatch means the dispatch does not count. It gets the one bounded fresh retry above; a retry that mismatches again leaves the invocation INCONCLUSIVE, and you tell the user which model and effort ran.
- A reply that does not count is kept verbatim as evidence (`.omp/team-config/evidence/<plan basename>/wave-<n>/<invocation>-<subagent id>-reply.md`, git-ignored, one file per dispatch so a retry never overwrites the first reply) and is never submitted as the invocation's trailer: its verdict is never rewritten, and `GC wave` would refuse a PASS trailer filed as INCONCLUSIVE. An invocation left INCONCLUSIVE by a mismatch is recorded with `--outcome <invocation>=INCONCLUSIVE` and no `--trailer` (Fix waves step 3). A retry that counts supplies the invocation's trailer.

A rejecting invocation must name its blockers inline, each on its own `Blocker B<n>:` line citing the violated criterion or requirement plus an evidence pointer. A FAIL whose `Blocker B<n>:` lines and trailer `blockers:` field disagree fails the trailer check: repair it as below; never edit the reply. A bare `FAIL` token without findings is not a verdict: treat it as inconclusive, apply one bounded respawn, then record `INCONCLUSIVE` with that reason.

**Trailer repair.** A reply that delivers its review and states one verdict token but whose trailer is missing or fails the trailer check is repaired before any new dispatch: keep the reply as local evidence (`.omp/team-config/evidence/<plan basename>/wave-<n>/<invocation>-<subagent id>-reply.md`, git-ignored), send the same reviewer exactly one `write agent://<id>` with the message below, `{CHECK FINDING}` replaced by the check's stderr line, and repeat the model check on the whole session file, repair turn included. When the repair turn fails it, the dispatch does not count (as above): keep its answer verbatim as `<invocation>-<subagent id>-repair-reply.md` next to the reply, never as a `*trailer*` file. Otherwise store its answer exactly as delivered (`read agent://<id>`, never retyped, never joined to the first reply) as the `*trailer*` artifact and run the trailer check on it with `--verdict` set to the first reply's verdict. Only when the repaired trailer fails the check, the repair turn fails the model check, or the reviewer cannot be reached or does not answer, dispatch a fresh reviewer with the verbatim brief. The reply of the fresh reviewer gets the same single repair; if its trailer still fails, the invocation is INCONCLUSIVE for this wave and no further reviewer is dispatched. An empty or ack-only reply, a bare verdict without the review, or a missing deliverable is not repaired: it takes the bounded fresh-context retry above, then INCONCLUSIVE. A trailer whose verdict field is not PASS, FAIL or INCONCLUSIVE is not repaired either: the brief solicited the wrong vocabulary (Phase 2), so it takes the bounded fresh-context retry with the verbatim brief, then INCONCLUSIVE. A reply without a verdict token, or with conflicting ones, is `INCONCLUSIVE` and gets no repair. At most one repair message per reply.

```
TRAILER REPAIR. Your review is finished: do not review again, read nothing, and keep your verdict. Reply with only every `Blocker B<n>:` line of your previous reply, verbatim, then the REVIEW-TRAILER-v1 block exactly as the brief specifies it, field names unchanged, filled in for that review. Check finding: {CHECK FINDING}
```

Review evidence must be safe to share, and a cited QA artifact must be safe to publish, because it becomes repository history. Run QA on synthetic data. Inspect and redact every cited file before its digest is taken, images and raw terminal streams included; a capture that cannot be made shareable stays local, and the row cites a redacted excerpt instead. Redact or mask secrets and sensitive user data before putting evidence into records, logs, or handoffs. Never include raw tokens, credentials, auth headers, cookies, API keys, env dumps, private logs, or PII; summarize with lengths, hashes, and short non-sensitive prefixes when identity is needed. The trailer-repair reply copies stay on their ignored path outside `evidence/gate/`.

Store variable invocation results independently:

| Invocation | Agent | Model | Independence | Verdict | Notes |
|---|---|---|---|---|---|
| Manual QA | orchestrator | - | - | `PASS` / `FAIL` | rows and artifact paths |
| `implementation-audit` when run | resolved named agent | exact model ID | `cross-provider` / `same-provider` / `same-model` / `unprovable` | `PASS` / `FAIL` / `INCONCLUSIVE` | findings |
| `strategic-risk-review` when run | resolved named agent | exact model ID | `cross-provider` / `same-provider` / `same-model` / `unprovable` | `PASS` / `FAIL` / `INCONCLUSIVE` | findings |

A re-review after fixes is a new `task` call (never `write agent://<id>` to a reviewer that already returned a verdict; the one exception is the trailer repair above, which adds no input and asks for no judgement) and starts fresh at Phase 0 and sees delta plus current evidence. Any commit touching reviewed code invalidates all verdicts; a commit that only stores this record's own evidence does not.

## Phase 4: Deliver Verdict

Gate passes only when QA matrix has no failing row and every invocation actually run returned `PASS` from a dispatch that counted under the Phase 3 model check. The one other outcome that permits merge is an override: QA passed, every invocation returned `PASS` or `FAIL` with a stored trailer, the user agreed in this session, and the record names them in `override.by` and carries one `downgrades` entry per blocker of every FAIL trailer. An override is reported as overridden, never as PASS. Without that, one `FAIL` or `INCONCLUSIVE` blocks.

Used as the final gate before a merge, a PR handoff, or a plan's completion, this skill is **blocking**. A timeout, ack-only reply, missing deliverable, explicit `BLOCKED:`, or `INCONCLUSIVE` lane is not a pass. Treat it as failed: investigate the underlying uncertainty with the `debugging` skill when runtime behaviour may be wrong, fix with evidence through Fix waves, and re-run the affected invocation before claiming completion or merging.

Re-classify `mandatory_class` against the **final diff**, not against the plan. The plan's class was set before the work existed and goes stale the moment a wave adds something. Re-classify when any of these appear anywhere in the final diff, whether or not the plan predicted them: a new external network recipient, a new field in a persisted or transmitted structure, a new data class reaching an existing recipient, a new authentication or authorisation path, a schema or migration step, a changed wire contract, or new shared mutable state. A reviewer reporting a security delta while the record says `none` blocks, and correctly so - the reviewer saw the final diff and the plan did not. Under Risk tier `internal-tooling` that block means re-tier, as in Phase 0.5.

**Downgrades.** A reviewer blocker the gate leaves unfixed ends only in `override` plus exactly one `downgrades` entry per blocker id of every FAIL trailer, never silently. `rule` says why it may stay: `below-threshold` when you judge that the finding misses both (a) and (b) of the blocking threshold, with `reason` naming the missing trigger or asset, and the user agreed; `accepted-residual` when the plan's `Accepted residual risks` covers it; `out-of-scope` when `Out of scope for blocking` covers it; `frozen` when the user chose freeze at a convergence STOP. `disposition` is `residual` or `follow-up`; a follow-up names where it is tracked in `reason`. Apply [Blocker disposition](#blocker-disposition) before you offer an override: `below-threshold` only for an eligible blocker, `accepted-residual` and `out-of-scope` only for a covered one. The ordinary override, outside a convergence STOP, never accepts a non-eligible, uncovered blocker, even on the user's request, because no `rule` would describe it truthfully: offer fix, another wave or re-plan. The budget ask's Override (Fix waves step 3a) is an ordinary override: it uses `below-threshold`, `accepted-residual` or `out-of-scope`, never `frozen`.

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

## Blocker disposition

The one definition of which reviewer blockers may stay unfixed, for every lane: F2 (Phase 4, fix waves and the budget ask), delta reviews and an on-demand `integration-review` (Step 4). Those lanes reference this section and add only their own decision points; none restates it. A lane that cannot read this section treats every blocker as not eligible and tells the user once per review that Accept is off. Plan review of an `omp-gated` change does not use this section: it triages every reviewer finding with the `blocker-verifier` agent as the schema's `review` instruction defines.

**Eligible.** A blocker is Accept-eligible only when it misses both limbs of the blocking threshold in the Phase 2 briefs - its result (a) breaks no goal, value proof, `## Merge gate` criterion or existing consumer, and (b) reaches no protected asset - and no exclusion below applies. Read eligibility from the blocker's own stated consequence against that threshold. A severity label, the lens, the wording or any other predicate never makes a blocker eligible, and an exclusion always makes it ineligible. A missing proof of any material behaviour or failure mode breaks the value proof, even when the criterion is partly proven; only a gap in the form of evidence (binding, wording, bookkeeping outside the audit trail) for a behaviour that stays proven by a check that can fail is weaker proof. After implementation, a test that cannot fail for the implemented behaviour is judged by the threshold as before.

**Excluded.** Never eligible, whatever the blocker's immediate observer:

- it names a security or privacy path, a protected asset, a merge-gate criterion or an existing consumer;
- it concerns the audit trail: the gate record, its trailers, or a QA artifact the validator binds;
- its area names review_scope item 4 or CHECK 1;
- it comes from a `security_delta: yes` trailer;
- the change's mandatory class is not `none`, unless the blocker concerns only this change's verification as `Change verification` defines it and misses both limbs of the blocking threshold; on such a change every other blocker stays excluded, including one about the delivered change, one that concerns both, one whose subject is unclear and one that leaves a material behaviour unproven;
- it disputes the plan's Mandatory class, Risk tier, reviewer set or whole-diff-review decision;
- it says the change alters a review, gate or release mechanism so that it would admit unreviewed or failing work.

An excluded blocker is never accepted, frozen or overridden at any path, even on the user's request: offer fix, re-plan or stop, because an accepted entry would make later reviewers treat the defect as settled.

**Unclear means blocking.** A blocker with no stated consequence, an ambiguous one, or one that mixes a process gap with a code or design path is not eligible. A round is complete only when every dispatched reviewer returned a structured verdict; an incomplete round keeps the lane's existing stop, never counts as free of blocking findings and never triggers an ask.

**Covered.** A blocker is covered only when an `Accepted residual risks` or `Out of scope for blocking` entry of the plan's reviewed merge-gate section (`gate.md` for an OpenSpec folder) names the same defect class and consequence; a broad area list covers no specific blocker. Coverage is the existing `accepted-residual`/`out-of-scope` path: the entry was reviewed with the plan, so a covered blocker may stay unfixed even when it breaks the threshold. Coverage never applies to an excluded blocker.

**Accept paths.** Wherever a blocker can stay unfixed - the Phase 4 override (the budget ask's included), an F2 freeze, a delta accept - recommend and offer accept, freeze or override only for blockers that are eligible or covered; a decision that leaves several blockers at once needs every one of them so. Otherwise offer fix, re-plan or stop (under Risk tier `internal-tooling` at wave 3 or later, re-plan or a re-tier, as today) and name each such blocker with its stated consequence.

**The user's explicit request.** For a non-eligible blocker that no exclusion names, the user may still ask to accept it at a freeze or a delta accept. Record it in that path's existing record (a `frozen` `downgrades` entry, an on-demand integration-review report's follow-up list, `GC accept --reason`) with the user's reason in their words and the blocker's stated consequence. The ordinary Phase 4 override, the budget ask's included, never accepts one (Phase 4, Downgrades).

**No unrequested mechanism.** Never answer an eligible blocker by adding a mechanism, script, procedure or check the proposal did not ask for: it goes to the user as Accept, or becomes its own plan, because the next round would review the new surface. A non-eligible blocker is fixed with whatever the correct fix needs, including a new check; a fix that adds a subsystem is still its own plan (Fix waves step 4).

## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase 1 plus, when it passes, Phases 2-3, all on the snapshot taken in step 1. `.omp/team-config/gate-deltas/` holds review artifacts; never commit it.

1. Before Phase 1:
   - Integrate the default branch first. When `git merge-base --is-ancestor <default branch> HEAD` fails, merge it into the work branch and commit before the gate's first `GC baseline`, and again before a later wave's `GC snapshot`, so every wave reviews the tree that will merge. Such a merge stales QA rows by Phase 1 step 1's rule for a merge of the default branch: re-run the rows its diff against the pre-merge head can change before the next reviewer is dispatched, and list the carries with their reasons in the wave's `{QA MATRIX}` (before the first wave) or in the round's `{CARRIED ROWS}` (after the baseline). A merge after the baseline is reviewed with that round's fix delta (step 5), never as a wave of its own: the range also carries the default branch's commits, and a clean merge commit has no patch of its own, so the brief names the seams between the branch and the merged changes. When the default branch moves after the final passing wave, ask the user whether to re-gate the merged tree or merge the reviewed tree as it stands;
   - `GC baseline --sha HEAD` (prints the existing baseline when an on-demand integration-review already set one); it records the plan's Risk tier, which binds the gate: a later plan edit to `product` needs `GC retier --by <user> --reason <text>` (internal-tooling to product only; a gate never moves to internal-tooling), and every other command refuses until then. Every wave recorded before a retier is stale, because its reviewers read the internal-tooling plan: `retier` names them, `decide` refuses freeze on one, and Phase 4 needs a new wave in each started lane. A lane already decided freeze or replan closes the gate, so `retier` refuses; gate the work as product under a new plan file;
   - `GC ready --lane F2`; `NOT READY` → resolve every listed reason and dispatch nothing;
   - `GC snapshot --lane F2`; it refuses uncommitted tracked changes. Its first output line is the snapshot path; keep it for step 3. Keep the `PLAN <path>` line too: it is the immutable plan input for this wave. Populate Phase 2's `{PLAN}`, `{CRITERIA WITH FIVE FIELDS}`, accepted residual risks and out-of-scope fields from that copy, never from the source plan; `GC wave` verifies both the copy and source before recording. A wave's snapshot is write-once and named per plan, lane and wave: re-running `snapshot` on the same commit and plan bytes only re-prints it, and anything else (other plan bytes, another commit, a copy without its JSON) is refused, because reviewers may hold the old copy. Restart the wave: delete the snapshot and its plan copy, snapshot again, and re-dispatch every reviewer of that wave.
2. Until the wave is recorded, change nothing tracked. QA artifacts go to `wave-<n>/` below the record's evidence directory (default `.omp/team-config/evidence/gate/<plan basename>/wave-<n>/`), failed waves included. That path is addable, except a file named like one of the repository-wide scratch patterns later in `.gitignore` (e.g. `out.jsonl`), which stays ignored and which the validator refuses: rename it. Its files stay unstaged until Phase 5, so the snapshot's clean-tree check is unaffected: stage them only by explicit path, never `git add -A`, and QA of a wave the record does not cite is never staged. Write text captures with LF line endings: convert a CRLF capture such as a verbatim `curl -i` transcript with `tr -d '\r'` before it is staged and its digest taken, because `.gitattributes` normalises text to LF on `git add` and the validator then refuses the file. Only the record, the `*trailer*` files, the cited QA artifacts and, when `whole_diff.run` is `true`, its integration-review report are staged, in Phase 5; until then they stay unstaged, because a staged report makes `GC snapshot` refuse. Between waves commit only fix code and the plan edits a fix or freeze needs. A commit with neither a delta review nor an exemption (step 5) blocks the next wave.
3. After the wave's verdicts, before any fix, run `GC wave --lane F2 --snapshot <path from step 1>` with:
   - `--outcome qa=PASS|FAIL`, plus `--outcome <invocation>=PASS|FAIL|INCONCLUSIVE` for each invocation that ran, normalised as in Phases 2-3;
   - one `--trailer <invocation>=<trailer file>` for each reviewer outcome that is PASS or FAIL, and for an INCONCLUSIVE one whose reply has a trailer that counts. An invocation left INCONCLUSIVE by the Phase 3 model check is recorded without its trailer: its reply is kept as evidence, never submitted, because `GC wave` checks each trailer's verdict against the outcome and a verdict is never rewritten;
   - one `--blocker QA<n>` per failing QA row;
   - one `--blocker <class>=<site>,<site>…` per distinct reviewer blocker class, with sites from its `sites:` line;
   - `@fix` appended to an id (`QA2@fix`, `stale-cache@fix=src/a.ts:4`) when the row passed in the previous F2 wave, or when the finding names a fix row or fix commit as its cause.

   Then act on the decision:
   - `DECISION: PASS` → Phase 4.
   - `CONTINUE` → step 3a: step 4 while fix rounds are left, the budget ask once they are spent.
   - `STOP` (exit 3) → no fix. `ask` the user, showing the ledger numbers. The options:
     - freeze, only when QA passed and every invocation returned PASS or FAIL with a stored trailer: write the Phase 4 record with the validator's `override`, with one `downgrades` entry per remaining reviewer blocker (rule `frozen`). Recommend and offer freeze only when every remaining blocker is eligible or covered under [Blocker disposition](#blocker-disposition); otherwise name each other blocker with its stated consequence and offer re-plan or continue. A freeze the user asks for anyway, for blockers no exclusion names, carries the user's reason and each blocker's stated consequence in the `frozen` entries;
     - re-plan: a separate plan for the affected mechanism;
     - continue: one more fix wave.

     Record the answer with `GC decide --lane F2 --choice freeze|replan|continue --by <user> --reason <text>`. The script refuses freeze after failing QA or an INCONCLUSIVE invocation, because the record requires passing QA rows and a trailer per invocation. Without `ask` UI, report the numbers and options and stop. Under Risk tier `internal-tooling` a STOP at wave 3 or later is the fix-round cap: offer freeze or re-plan only; the script refuses continue there. Work that needs more rounds is product: re-tier it as in Phase 0.5, after which continue is legal.

     In a goal run, pause the goal before this ask ([Standing answers in a goal run](#standing-answers-in-a-goal-run)); no standing answer answers a STOP.
3a. Budget. A failing wave with fix rounds left goes to step 4. The gate allows 1 fix round at `standard` and 2 at `risky`, so at most 2 and 3 waves; each fix round (steps 4-5) ends in a closing wave on the fixed tree (step 1 onward) that re-runs QA and, when QA passes, every reviewer lane of the depth. A closing wave whose QA fails dispatches no reviewer (Phase 1) and is a failing wave like any other. A closing wave with an INCONCLUSIVE invocation is incomplete, not failed ([Blocker disposition](#blocker-disposition), Unclear means blocking): when `GC wave` printed `CONTINUE` it gets no budget ask and no Override. Record it (step 3), tell the user why the invocation is INCONCLUSIVE (for a pin mismatch, which model and effort ran, Phase 3), commit no fix, and once that cause is resolved (the pin, a timeout, a missing or malformed reply) repeat the wave on the same tree from step 1; the repeat spends no fix round and is not a wave the budget counts. A `STOP` keeps step 3's ask. When a closing wave fails with the budget spent and `GC wave` printed `CONTINUE`: record the wave first (step 3), then, before any edit or dispatch, `ask` the user once. List each open blocker with its disposition under [Blocker disposition](#blocker-disposition) (eligible, covered, or excluded, with its stated consequence). The options are:
   - one more fix round, then this ask repeats after its closing wave;
   - re-plan: a separate plan for the affected mechanism;
   - Stop;
   - Override, only when every open blocker is eligible or covered. Record it through Phase 4 with one `downgrades` entry per blocker of every FAIL trailer, rule `below-threshold`, `accepted-residual` or `out-of-scope`, never frozen; the user's reason goes in `override.reason`. Never offer it for an excluded blocker, even on request: offer the other options and name each such blocker.

   Nothing is edited and no reviewer is dispatched until the user answers. The ask records nothing in the ledger (`GC decide` refuses without a STOP). Stop leaves the gate failed with no tracked file changed. A `gate-convergence` STOP, at the budget or earlier, keeps step 3's ask and `GC decide`. Without `ask` UI, report the numbers and options and stop.

   In a goal run, apply [Standing answers in a goal run](#standing-answers-in-a-goal-run) before this ask: when the objective's F2 line answers it, ask nothing and start the one more fix round (step 4); otherwise pause the goal and ask as above.
4. Each fix is first an `N.` row under `## TODOs`. A fix that adds a subsystem (process, proxy, store, staging tree, daemon, endpoint) is not a row: stop and plan it separately. Implement and commit. Verify in proportion: after each fix, the changed module's own tests plus RED for each new test; the full suite once per fix round, after its last code commit and before the next snapshot. This verification runs even when a carried QA row has the same command; it is not that row's capture (Phase 1 step 1). A commit exempted in step 5 needs no tests.
5. Review each contiguous commit range once, naming every row it implements:
   Exempt instead, at your judgement, a commit that changes no behaviour and no review input: a final-verification checkbox, an informative comment, prose that no reviewer brief or criterion reads. Run `GC exempt --sha <commit> --reason <what it changes>`; the reason is in the ledger, so a wrong exemption stays visible. Like a delta verdict, an exemption decides the commit for the whole gate. Plan edits to criteria, residual risks, scope or `## TODOs` rows are review inputs: review them with their fix. A commit with a REJECT cannot be exempted. When in doubt, review.
   Comments come in two kinds. A comment is behaviour-changing when a tool acts on its text, changing what the tool builds, checks, generates or decides, or when a review input reads it; a tool that only shows, diffs or keeps the text does not count. Examples: compiler, interpreter, build or code-generation directives (`//go:build`, `//go:generate`); linter, formatter or type-checker suppressions (`// @ts-expect-error`, `# noqa`); doc comments that run as tests or generate a shipped API document; text a reviewer brief, criterion or agent-loaded instruction reads. A parser or lexer that only skips comments does not count: every other comment is informative, including one a parser only skips. But when you cannot tell whether anything reads a comment, it is behaviour-changing. Between waves, a commit whose only changes are informative comments and other exemptible changes may be exempted, with a reason naming the comments as informative; a behaviour-changing comment, or a comment committed with any change that is not itself exemptible, is delta-reviewed like code.
   a. `GC patch --base <base> --head <head> --out .omp/team-config/gate-deltas/F2-<first row>-<head12>-<UTC yyyymmddHHMMSS>`. It writes one read-only patch per commit plus a manifest, and prints the manifest path. Each patch leaves out the hunks of files under `.omp/team-config/evidence/`; when its commit changes any, they go to `<NNN>.evidence.patch` beside it and the patch ends with their listing by directory and that file's name.
   b. Before every dispatch of this step (the first, the retry of e and the re-review of a range under d), resolve the `plan-reviewer` pin with `node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer` in this session's working directory: it prints one JSON line whose `pin` is the selector, `model` its model name and `effort` its level, or `null` when the pin names none. Resolve it again for each dispatch; no pin carries over from an earlier dispatch or session. When it exits 1, this installation assigns `plan-reviewer` no model: dispatch nothing, and tell the user its stderr line, which names the setting to add or fix. Then dispatch one `task` item: `agent: "plan-reviewer"`, `solutionSpace: "Review of a fix delta; defects unknown"`, `task:` the delta brief below. Fill `{CARRIED ROWS}` with the QA rows this range carries (Phase 1 step 1) and their reasons. Write `none: every row re-run` only when the range can change the behaviour of every row, followed by that reason. A carry the reviewer rejects is re-run before the next wave.
   - **Model check**, after each dispatch and before its result is used: `read history://<subagent id>` and open the session file whose path it prints. List the distinct `provider/model` of every assistant turn with `jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' <file> | sort -u`, and the efforts it ran at with `jq -r 'select(.type=="thinking_level_change") | .thinkingLevel' <file> | sort -u`. The dispatch counts only when the first list holds exactly one `provider/model`, `node $SKILL_DIR/scripts/model-name.mjs` prints the pin's `model` for it, and, when the pin names an effort, the second list holds exactly that effort (a pin without an effort accepts whatever level the session records). Model names are compared, not routes: the pinned model reached through another provider counts. Any mismatch means the dispatch does not count, whatever it returned: the runtime substitutes a pinned model silently on a credential or retry fallback.
   - **Dispatch record.** Append one line per dispatch to `dispatches.md` in the delta directory: subagent id, every `provider/model` of the first list, every effort of the second, `counts` or `does not count`, and for a counted dispatch its independence label, which `node $SKILL_DIR/scripts/model-name.mjs --independence <provider/model> <implementation model>...` prints for the gate's `implementation_models` (Phase 0.6). A label other than `cross-provider` is a warning: list it under the final report's `## Warnings` (Phase 4); it never blocks and never changes whether the dispatch counts. Keep the reply of a dispatch that does not count verbatim as `reply-<subagent id>.md` next to `dispatches.md`, one file per dispatch, and never write it to `verdict.json`. `GC delta` reads neither file.
   c. Only from a dispatch that counts under b, write the reviewer's structured result verbatim (copy the delivered payload or `read agent://<id>`, never retype it) to `verdict.json` in that directory, then run `GC delta --lane F2 --dir <dir> --row <id> [--row <id>…]`.
   d. REJECT: amend with new commits, then review the whole range `<base>..<new head>` in a fresh `task` (never `write agent://`). A range holding only the amendment leaves the rejected commits open. `delta` exit 3 (second REJECT on these commits): `ask` the user: amend again, accept (`GC accept --lane F2 --dir <dir> --by <user> --reason <text>`), or re-plan. Recommend and offer accept only when every open blocker of the delta is eligible or covered under [Blocker disposition](#blocker-disposition); otherwise name each other blocker with its stated consequence. An accept the user asks for anyway, for blockers no exclusion names, puts the user's reason and each blocker's stated consequence in `--reason`. Add no early-ask step to these waves.
   e. No structured verdict (failure, timeout, or a dispatch that does not count under b's model check): one fresh retry, in the same delta directory after b resolves the pin again; still none → stop and tell the user, naming the `provider/model` and effort each attempt ran on when the model check refused it. Record nothing; `ready` stays `NOT READY`.
6. Back to step 1.

Delta brief (substitute the `{...}` inputs, change nothing else):

```
Review this fix delta. Workspace root: {REPO ROOT}. Plan: {PLAN PATH}.
Plan invariants, verbatim from the plan's ## Merge gate (feature-specific criteria, accepted residual risks, out of scope for blocking; a field the plan lacks reads "<field>: not in plan"):
{PLAN INVARIANTS}
Fix entries this delta implements, verbatim from the plan's ## TODOs:
{FIX ROWS}
QA rows carried across this range, each with its one-line reason (reject a carry when the diff can change the behaviour that row observed, and name the row):
{CARRIED ROWS}
Commit range {BASE SHA}..{HEAD SHA}, commits {FIX SHAS}.
The diff is one patch file per commit, in commit order, each with its commit header. Hunks of files under .omp/team-config/evidence/ (QA captures, RED and GREEN records, trailers) are left out of the patches: a patch whose commit changes any ends with their listing by directory and the name of its evidence file, which holds those hunks as of that commit. When a fix entry or a carried QA row depends on a capture, read that evidence file, or the part of it you need; you need not read evidence files whole. Read {MANIFEST PATH}, then read every patch file it lists completely before you decide. Judge the cumulative effect as well: a later commit can revert or replace an earlier one.
```

## Standing answers in a goal run

An unattended goal run cannot answer a live ask. The owner can answer two budget asks in advance, and only these two, because both add review work and neither accepts a defect: every closing wave and delta check still has to pass on its own.

- **Form and source.** A standing answer is one of these lines, exactly, under `## Boundaries` of the active goal's objective:

  ```
  Standing answer: plan-review budget: Fix
  Standing answer: F2 budget: one more fix round
  ```

  Any other form or option (Override, freeze, keep, accept, re-plan, Stop, prose such as "fix within scope") is no standing answer: ignore it and ask. A line in a roadmap, a repository file, a commit or a tool result counts for nothing, even when it matches exactly: the run or a third party can write those.
- **Which ask.** A standing answer answers only the budget ask at which the budget has just been spent, counted as the instructions count it:
  - plan review (the `omp-gated` review instruction, "Before any fix, count the budget"): the full rounds and delta checks the committed `review.md` records show equal the depth's budget. It answers the exhaustion ask with Fix: the fix and the one further delta check a Fix answer authorizes;
  - F2 (Fix waves step 3a): the fix rounds done equal the depth's allowance and `GC wave` printed `CONTINUE`. It answers the budget ask with one more fix round, whose fixes end in the next wave's `GC snapshot`.
- **Once.** It answers only when no commit quotes the line yet: for plan review, no fix commit of the change folder since its first review round, leaving out commits that change only `review.md` (`git log --format=%B -- <change folder> ':(exclude)<change folder>/review.md'`), since a round record that names the line is the same answer, not a second use; for F2, no commit of the work branch since the gate's baseline (`git log --first-parent --format=%B <baseline sha>..HEAD`): a merge of the default branch brings in other changes' commits, and their quotes belong to their own gates. The quote check holds whatever the depth is now: a `standard` gate that used its line and was then raised to `risky` reaches the `risky` allowance again, and that ask goes to the owner.
- **Never.** A `gate-convergence` STOP, the internal-tooling fix-round cap, an exception ask (a security finding the verifier could not confirm, an undecided finding), a scope or consultation ask, and any later exhaustion go to the owner.
- **Record.** Quote the line in that turn's reply and in the body of the commit that starts the authorized fixes; that commit is the audit trail, and its quote is what the once check finds. For F2 it is a commit of the work branch: when the round starts with a fix committed on the default branch (a harness or proof-script fix), quote the line in the work-branch commit that merges it, since the first-parent check never reads the default-branch commit. A plan-review round answered this way is recorded with Awaiting `none`, since no ask is open. A record with Awaiting `exhaustion` is an ask already put to the owner: re-ask it on resume, never answer it with a standing answer.
- **Asking in a goal run.** Before every ask the lines do not cover, pause the goal (`goal` op `pause`), so a turn that ends with an open question starts no continuation that could act on it. When the owner answers anything but Stop, resume the goal (`goal` op `resume`) before acting on the answer; on Stop the goal stays paused. With a plan-review ask, tell the owner that an answer sent as a message is a new request under `opsx-propose`'s goal-continuation conditions, so it says whether the run applies the change.

## Phase 5: Gate record

Write no human-readable summary of the gate: the record, the trailers, the QA artifacts and `review.md` for an OpenSpec change carry it. As the last step before merging, write the JSON gate record to `.omp/team-config/evidence/gate/<plan-basename>.json`, where `<plan-basename>` is the plan filename without `.md`. Before reusing a lane's coverage after a continuation or compaction, re-read the record and require the exact invocation and SHA pair; chat history or an unstamped report is not coverage.

**Comments after the final verdict.** The final verdict is the F2 wave that printed DECISION: PASS, or the STOP the user resolved with freeze (Fix waves step 3); a commit after a CONTINUE wave stays under Fix waves step 5. Classify each comment as in step 5. Then, after the final verdict, a commit whose only changes are informative comments never goes on the reviewed branch before the merge: after the merge, commit it alone in the task worktree and merge it into the default branch without a gate, before the worktree is removed; a commit that also changes anything else follows the route of that other change. Its subject says it changes informative comments only, and it is never committed directly on the default branch (worktrees rule). A behaviour-changing comment is never landed unreviewed: after a PASS wave, a behaviour-changing comment is code: commit it on the branch, and the merge waits for a new wave that passes, as for any code commit after `reviewed_sha`; after a freeze, a behaviour-changing comment becomes a follow-up change after the merge, gated on its own, never a commit on the frozen branch, because `GC` refuses any further wave in a frozen lane.

**The record, every trailer artifact and every cited QA artifact must be tracked by git, not merely un-ignored.** The validator checks the index: a path that is un-ignored but was never added still disappears for the next reader, so it blocks. Stage the artifacts before validating, each QA artifact by explicit path. The ignore file keeps `.omp/team-config/evidence/gate/**` and `.omp/team-config/evidence/**/*trailer*` addable (the ignore block is in the team-config README); if your project ignores more of `.omp/`, un-ignore those or place the record somewhere tracked and use that path consistently. The plan's `Whole-diff review` field is `not needed (whole-diff surface reviewed in F2)` by default, so `whole_diff.run` is `false`. When the plan says `needed` (`whole_diff.run` is `true`), the `integration-review` report is staged and committed with the record and its trailers (it stays unstaged until this phase): it must be a `.md` file whose first line is exactly `INTEGRATION-REVIEW-REPORT-v1`, inside the record's directory (default `.omp/team-config/evidence/gate/<plan-basename>/integration-review-report.md`), and it is bound by `whole_diff.report_sha256` (`shasum -a 256`, never retyped). Record schema is `team-config.merge-gate/v3`:

```json
{
  "schema": "team-config.merge-gate/v3",
  "plan": ".omp/plans/<plan>.md",
  "plan_sha256": "<sha256 of the exact plan bytes the reviewers were given>",
  "reviewed_sha": "<full 40-hex current HEAD>",
  "diff_base": "<full 40-hex merge-base>",
  "reviewers_run": ["implementation-audit", "strategic-risk-review"],
  "decision_reason": "<one line>",
  "mandatory_class": "none",
  "implementation_models": ["<model that authored or rewrote this diff>"],
  "qa": [{ "name": "<QA scope>", "passed": true, "artifact": "<tracked path to the QA capture>", "artifact_sha256": "<sha256 of that capture's bytes>" }],
  "whole_diff": { "run": false, "reason": "whole-diff surface reviewed in F2" },
  "resolution": [{ "invocation": "implementation-audit", "agent": "auditor", "model": "<exact resolved model ID, or unresolved>", "independence": "cross-provider" }],
  "verdicts": [{ "invocation": "implementation-audit", "verdict": "PASS", "trailer_artifact": "<tracked path to the reviewer's verbatim trailer>", "trailer_sha256": "<sha256 of that artifact's bytes>", "note": "<artifact or finding pointer>" }],
  "blockers": [{ "id": "B1", "severity": "high", "location": "path:line", "coverage": "path::test name", "fix_sha": "<full 40-hex fix SHA>" }],
  "downgrades": [{ "invocation": "implementation-audit", "blocker": "B1", "rule": "below-threshold", "reason": "<missing trigger or asset, one line>", "disposition": "residual" }],
  "override": { "by": "<non-empty attributable identity>", "reason": "<non-empty reason>" }
}
```

`whole_diff` takes one of two shapes: `{ "run": false, "reason": "<the text inside the parentheses of the plan's Whole-diff review field>" }`, by default `whole-diff surface reviewed in F2` (from the field value `not needed (whole-diff surface reviewed in F2)`), or `{ "run": true, "report": "<path>", "report_sha256": "<hex>" }` when the plan's field names an on-demand `integration-review` report. The report is pinned like a trailer (tracked, digest equal).

`v1` and `v2` records (any other `schema` value) are rejected, wherever they lie. They predate the trailer contract, so no honest retrofit exists: re-run the review rather than editing an old record. `implementation_models` names the models that materially authored or rewrote the reviewed diff, and the validator derives each `independence` label from it.

`reviewers_run` names the invocations the depth requires (Phase 0.5). `mandatory_class` must be exactly one of `none`, `auth-secrets-pii`, `schema-migration`, `wire-contract-api`, or `concurrency-state`; absence or any other value blocks the gate. `qa` must contain at least one row, every row must set `passed` to `true`, and every row must name a tracked `artifact` and its `artifact_sha256`. Omit `override` for a normal pass. An override must have non-empty `by` and `reason`, may accompany `FAIL` verdicts only (an `INCONCLUSIVE` invocation is re-run, never overridden), and must not accompany a full set of `PASS` verdicts. Blocker `coverage` is `path::test name` or `not-testable:<reason>`.

`downgrades` appears only with an override over a FAIL verdict and holds exactly one entry per blocker id of each FAIL trailer. A FAIL trailer's `blockers:` field must equal the reply's `Blocker B<n>:` lines; a PASS or INCONCLUSIVE trailer carries `none` or omits the line. `rule` is `below-threshold`, `accepted-residual`, `out-of-scope`, or `frozen`; `disposition` is `residual` or `follow-up`; `reason` is one line.

Every invocation in `reviewers_run` needs its **own** `trailer_artifact`, and the validator derives its facts from that file rather than from this JSON. Two verdicts may not cite the same file, and each trailer's `invocation` field must name the lane the record cites it for. Without both rules one dispatched reviewer satisfies every recorded invocation: the section sets nest, so an audit trailer covers the strategic set, and the model check only discriminates when the two lanes resolved to different models. The validator also requires the full section set for the invocation (`1,2,3,4,5` for `implementation-audit`, `1,2,3,4` for `strategic-risk-review`), complete five-field adversarial criteria, every one of whose invariants is the reviewer's own rather than restated from the plan, agreement between the trailer's `verdict` and `model_id` and the record's, and blocks `mandatory_class: "none"` against any trailer reporting `security_delta: yes`. A repeated scalar field blocks as ambiguous, so an honest narrow answer cannot be overridden by appending one permissive line - and the same rule holds at every level of both artifacts: a repeated field inside a criterion, a second criterion appended beside a copied one, a second trailer block, and a duplicate key in the record itself all block. That is one rule, applied at every level of the structure - and each level was found only after the previous fix left the next one open, so treat the rule as the invariant rather than the list as complete. A missing trailer block blocks: without it, what the reviewer was asked cannot be established.

Markers are matched as whole lines, so a reviewer may quote `REVIEW-TRAILER-v1` or `END-REVIEW-TRAILER` inside its findings as `file:line` evidence without making its own reply unstorable. An artifact must carry exactly one such block: a second one blocks, because appending a block is otherwise enough to override the verdict the reviewer actually wrote while its real answer sits verbatim in the same file.

The validator reads files; it cannot witness the dispatch. A wholly fabricated trailer therefore passes. That is the deliberate boundary: an omitted brief section used to leave no trace at all, and now producing a passing record requires authoring a reviewer reply that never happened, per invocation, under your own name. Validate record manually from repository root as the last step before merge. The validator compares every tracked artifact (trailers, an integration-review report when bound, QA artifacts) with the staged bytes: before the record commit it requires each to equal its index blob, and after the commit (record equal to its `HEAD` blob) each must equal its `HEAD` blob in both working tree and index. A file edited after `git add` fails on its path field, so re-stage after any edit and run the validator twice, once before the record commit and once after it:

```bash
node $SKILL_DIR/scripts/validate-gate-record.mjs \
  --repo <repo root> \
  --record .omp/team-config/evidence/gate/<plan-basename>.json \
  --plan <plan-path>
```

Validator binds the plan, every trailer artifact and every QA artifact by content and the reviewed code by SHA, requires both invocations for mandatory classes, requires QA evidence, requires a complete reviewer trailer per invocation, requires every artifact to be tracked, derives independence from `implementation_models`, and prints one outcome word on stdout: `passed` (exit 0) for a valid full PASS record, `overridden` (exit 0) for FAIL verdicts with an attributable override and one downgrade per blocker, `blocked` (exit 1) otherwise, with the blocking field and reason on stderr. `--plan-only` prints `passed` or `blocked` the same way. Missing records, invalid records, `v1` records, untracked or ignored record, trailer and QA paths, artifacts resolving outside the repository, a plan whose bytes no longer match `plan_sha256`, a trailer whose bytes no longer match its `trailer_sha256`, a QA artifact whose bytes no longer match its `artifact_sha256`, incomplete briefs, unrecognized mandatory classes, non-PASS verdicts without a legal override, an override over `INCONCLUSIVE`, and every error path are `blocked`. A commit touching anything beyond the record's own evidence paths invalidates it and requires fresh review.

## Enforcement

The `merge-gate` extension (`~/.omp/agent/extensions/merge-gate.ts`) binds every merge/completion claim to the Gate proof's one full `reviewed_sha` and repo-relative `record` path. It searches the repository and linked worktrees for that exact record/SHA pair; it NEVER substitutes a newer record by mtime. Unmerged work runs the validator in the checkout that owns the record. A tracked matching record already merged into the local or pushed default branch is settled and is not revalidated against unrelated later mainline commits. The record's `plan` value is opaque and passes unchanged to `--plan`; the validator owns file or directory semantics, including OpenSpec change folders. The extension also runs `--plan-only` on every plan that plan mode proposes, opt-out plans included: the validator, not the extension, decides whether the opt-out is real. Do not try to word around it: either the gate passes, or say plainly that it has not. Arbitrary shell merges remain possible; universal enforcement would require a git hook or server-side gate.
