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

Independence is derived, never asserted. Record `implementation_models` - the models that materially authored or rewrote this diff, from the session (main model and any `task` subagent's model badge), e.g. `anthropic/claude-opus-5-5`, `anthropic/claude-sonnet-5-5` - and let the validator compute the label:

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
