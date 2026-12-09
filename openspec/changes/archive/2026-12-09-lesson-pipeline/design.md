# Design

## Context

See proposal.md - Why. Facts the design rests on, checked in the code at `main` `e673a425af`:

- omp lists every rule that has a `description`, no TTSR condition and no `alwaysApply` in `<domain-rules>`, one line per rule: `- name (globs): description` (`packages/coding-agent/src/prompts/system/system-prompt.md:60-64`, bucketing in `packages/coding-agent/src/capability/rule-buckets.ts:54-91`). The body is read only on demand through `rule://`. TTSR rules (`condition`) are not listed.
- omp loads `AGENTS.md` from the session cwd up to the repository root. A deeper folder's `AGENTS.md` appears only as a pointer in the workspace tree, and only with `includeWorkspaceTree`, which defaults to `false` (`packages/coding-agent/src/session/settings.ts:542-552`, `packages/coding-agent/src/system-prompt.ts:914-937,992-994`); neither the user config nor `team-config/seed/config.yml` sets it.
- The `learn` tool writes to the memory backend, whose learned lessons are injected as "Memory Guidance" in every request of that project (`packages/coding-agent/src/tools/learn.ts`). Its tool prompt `packages/coding-agent/src/prompts/tools/learn.md` is upstream-owned (commits by the upstream maintainers; the repository has an `upstream` remote).
- `scripts/install-team-config.ts` removes an installed file once it leaves the repository (manifest, header comment lines 6-8).

### Baseline

Measured with the context-review skill: `bun team-config/agent/skills/context-review/scripts/measure-context.ts --repo /Users/tim/git/oh-my-pi --json`, installed omp, agent dir `~/.omp/agent` with the team config of `main` `e673a425af`. Tokens are the script's estimate (0.386 tokens per character).

| Always-loaded part | Characters | ≈ Tokens |
|---|---|---|
| Whole request in this repository (system prompt and tools) | 86,052 | 43.0k |
| Same agent dir in an empty repository | — | 23.3k |
| Repository `AGENTS.md` | 30,704 | 11.8k |
| Learned lessons of this repository ("Memory Guidance", outside the repository) | 20,612 | 7.9k |
| Repository skills listed (3) | 1,184 | 0.5k |
| Agent dir `AGENTS.md` (team) | 1,338 | 0.5k |
| Agent dir `AGENTS.local.md` (personal) | 864 | 0.3k |
| **Agent dir rules listed (28, of them 22 `lesson-*` with 4,536)** | **6,347** | **2.4k** |
| Agent dir skills listed (23) | 6,533 | 2.5k |

Two runs on the same tree gave 43.0k and 44.5k whole-request tokens (the memory and dynamic parts move), so the acceptance figure is the rule listing in characters, which depends only on the shipped rule files. The three `**/*` rules list 643 characters and are read on most editing tasks: `lesson-hashline-ranges-from-displayed-lines-only` (body 1,856 bytes), `lesson-verify-merged-carrier-before-blocking-…` (981), `worktrees` (2,214).

## Goals / Non-Goals

**Goals:**
- A filing order that puts a lesson where it costs no per-request context whenever it can.
- Rule listing of the shipped team config at most 3,900 characters (−2,447 against the baseline, −39 %), guarded by a test so it cannot creep back.

**Non-Goals:**
- The learned memory of this repository (20,612 characters) lives in `~/.omp/agent/memories/`, outside the repository; sorting it through the new order is a separate, personal step.
- The repository's root `AGENTS.md` (upstream-owned) and the skill listing.
- Moving lessons into other repositories (D4); editing the upstream-owned `learn` tool prompt (D2).

## Decisions

### D1 Filing rule `lesson-filing` replaces `lesson-scope`

Body, about 1.5 KB, in this order, each tier with its condition:

1. **Test** when a test, lint or validator in the repository that owns the code can check the lesson. Write it failing first (`evidence-discipline`); the test is the lesson, nothing else is filed.
2. **Comment** at the code it concerns when it is bound to one place but not checkable (why an order, a guard or a branch exists).
3. **Folder `AGENTS.md`** when it is a convention of one directory and omp loads that file for the sessions doing the work (D3).
4. **Rule** only when none fits: workflow, tool behaviour, or a pattern across repositories. Narrowest glob that still matches where it applies; repository-specific → `<repo>/.agents/rules/`, general → `team-config/agent/rules/` with rootless globs. Extend an existing rule first. The description names the trigger. The two directory-and-glob checks from `lesson-scope` stay here, shortened.

Also in the body: a file owned upstream (fork with an `upstream` remote) is not a destination; take the next tier or an upstream PR. Globs: the four rule directories of `lesson-scope` plus `**/team-config/agent/rules/*.md`, which `lesson-scope` missed although the team rules live there.

Alternative: keep `lesson-scope` and prepend the order. Rejected: its main content (which rule directory) is tier 4 only.

### D2 `learn` follows the order through the team AGENTS.md, not through its tool prompt

**Confirmed by Tim on 2026-12-08.** "Lessons and team rules" in `team-config/agent/AGENTS.md` becomes: after a correction, file the lesson by `rule://lesson-filing`; `learn` only for what none of the four can carry, i.e. personal or machine-local context; the remote-memory consent and the team-rule sentence stay. The team `AGENTS.md` is in every request of every installed session, so the instruction is in force exactly when `learn` is.

Alternative: also edit `packages/coding-agent/src/prompts/tools/learn.md` in the fork. Rejected by default: the file is upstream-owned, every upstream sync would carry the conflict, and the tool prompt serves users without the team config. An upstream PR is the route if the tool itself should know the order; Tim holds upstream PRs for now.

### D3 Folder `AGENTS.md` means one that omp loads

A nested `AGENTS.md` below the session cwd is invisible by default (Context). Tier 3 is therefore the `AGENTS.md` of a directory sessions start in (a repository root, or a package directory used as cwd). The root `AGENTS.md` is in every request of that repository, so a paragraph there must be needed by nearly every task; otherwise the lesson goes to tier 4 with a glob on that directory. None of the 22 lessons is such a convention, so this change writes no folder `AGENTS.md`.

Alternative: set `includeWorkspaceTree: true` in the team seed so nested `AGENTS.md` files appear as pointers. Rejected: it adds the workspace tree to every request and, per its setting description, busts prompt caching when files change; that defeats the goal.

### D4 Lessons about code in other repositories

#14, #16 and #17 concern onara's Kotlin backend. This change cannot write tests or comments there. Where onara already has a test carrying the lesson (#14, #16), the team rule is deleted; #17 stays a rule until onara has a test, which onara's own planning decides. No follow-up list entry is added (out of scope).

### D5 Budget and disposition

Tim confirmed the proposal's table unchanged on 2026-12-08. The budget 3,900 characters is that table's projection (3,841 characters of listed rules that remain, minus shorter names, plus the `lesson-filing` line) with about 200 characters of slack.

Merges keep each lesson's unique point in one or two sentences of its carrier; incident narratives (origin repositories, round counts) are dropped, since the repository is public and the rules carry no repository-private evidence. Renamed lessons lose the hash suffix; nothing in the repository links them.

### D6 The budget test uses omp's own parser

`team-config/tests/rule-listing.test.ts` loads every file in `team-config/agent/rules/` with `buildRuleFromMarkdown` (as `qa-rule-triggers.test.ts` does), buckets them with `bucketRules` as a main session would, renders each listed rule in the `<domain-rules>` line form and sums the characters. A parser or bucketing change in omp therefore moves the test with it. The test also holds the `**/*` allowlist (`worktrees`) with the description and body limits, and checks that `plan-handoff` matches `.omp/plans/demo.md` and `evidence-discipline` matches an evidence path through the loaded globs. It lives outside `agent/`, so the installer never ships it.

### D7 `worktrees` stays `**/*`, shorter

It must be read before the first edit in any repository; a narrower glob such as `**/.worktrees/**` misses the case it exists for, starting work in the main checkout. Description to at most 160 characters, body to at most 1,500: the core directive, the `git worktree add` absolute-path note, the explicit-path staging and the main-checkout `git status` check stay; the IDE-tool paragraph shrinks to one sentence.

### D8 The F1 agent directories hold no credential

F1 installs the team config of `main` and of the head into fresh agent directories created with `mktemp -d` under `$TMPDIR` (mode 0700). No user file is copied whole, and `agent.db` (OAuth tokens) is not copied. After the install, a throwaway setup script outside the repository writes two files into each `DIR` and prints only provider names, field paths and exit status, never a value from either input:

- `DIR/models.yml`, an allowlist projection of the user's `models.yml`. Per provider only `baseUrl`, `api`, `auth`, `authHeader`, `apiKey`, `headers` and `models` are kept; per model only `id`, `name`, `api`, `reasoning`, `input`, `contextWindow`, `maxTokens`, `tokenizer`, `thinking`, `cost`, `promptCache` and `headers`. Every other key is dropped, `modelOverrides`, `compat`, `extraBody` and a model-level `baseUrl` included. A kept `baseUrl` must parse as a URL with an `https:` or `http:` scheme, an empty username and password, no query string and no fragment, since a URL can carry userinfo or credential-bearing query parameters (`redact-url.ts`). A kept `apiKey` must be a `!command` reference or the name of an environment variable (`^[A-Z_][A-Z0-9_]*$`) that is set and non-empty, since an unset name falls back to the literal (docs/models.md, "`models.yml` `apiKey` behavior"); every value of a kept provider or model `headers` map must be a `!command` reference, since literal header values are sent as written (`resolve-config-value.ts`). Any other `baseUrl`, `apiKey` or header value aborts the setup with exit 1, naming the provider and the field path.
- `DIR/config.yml`: the installed seed with `modelRoles` (every role), `enabledModels` (exactly `[M]`) and `modelProviderOrder` (exactly the provider of `M`) set to one provider-qualified model `M` of a projected provider, since the seed's `enabledModels` admits only `anthropic/**` and `openai-codex/**` and role resolution filters through it (`model-resolver.ts:2301-2310`); nothing else of the user's `config.yml`, whose `providers` and `mcp` blocks may carry credentials. Every F1 session runs on `M`: each row artifact names `M` and, per session, the provider and model of every assistant message in that session's JSONL, and a session that ran on any other model is a harness failure, rerun and never judged.

Holders and sinks: the credentials stay in the keychain and the environment, where the user's ordinary sessions read them; `DIR/models.yml` holds only command references and variable names; the session process resolves a key at request time exactly as an ordinary session does. The setup's own output, the projected files, the session transcripts, the fixture's written files and `git status`, and the measurement JSON are the only outputs; the captures take nothing from `DIR`'s configuration, and `DIR` is removed after the captures are copied.

Sentinel control, run once before the first row: a synthetic `models.yml` per case, carrying a fresh random sentinel string with lower-case letters (so it never passes as a variable name), goes through the same setup script into a scratch directory. Cases that must abort with exit 1: the sentinel as a literal `apiKey` (`api-key`), as a literal provider header (`provider-header`), as a literal model header (`model-header`), the sentinel as the password of a `baseUrl` (`base-url-userinfo`), as a query parameter value of a `baseUrl` (`base-url-query`), and an `apiKey` naming a variable that is unset (`env-unset`, no sentinel needed). Cases that must succeed with the sentinel absent from the written file: the sentinel inside a `modelOverrides` header (`model-overrides`) and inside `compat.extraBody` (`extra-body`). Retained at `E/f1/captures/credential-sentinel/`: `sentinel.txt`, each case's exit code as `CASE.exit`, its stdout and stderr as `CASE.out`, and for the two success cases the written file as `CASE.models.yml`; the synthetic inputs are not retained. The sentinel must appear in no retained file except `sentinel.txt`.

Alternative: copy `config.yml` and `models.yml` whole, or filter providers by `apiKey` alone. Rejected: `models.yml` may carry a literal bearer key (`model-registry.ts:3153-3157`) and literal credentials in provider, model or `modelOverrides` headers (docs/models.md, "Command-resolved secrets"; `model-registry.ts:3160-3170`), and `config.yml` carries provider and MCP settings, so either copy would add a credential holder that no ordinary session has.

### Scope

One subsystem: model-read team-config text plus one test over it. No runtime code changes.

No mechanism the Build vs. adopt paragraph covers: the change edits instruction text and adds a test over omp's existing rule loader.

## Verification plan

Paths: `E` = `.omp/team-config/evidence/gate/lesson-pipeline`.

- Requirement: lesson-filing / Lessons follow a fixed filing order
  - Level: real-surface
  - Proof: F1 row `E/f1/req-filing-order.md`: fresh `omp -p` sessions with `PI_CODING_AGENT_DIR` on an agent dir installed from the head (D8), in a disposable fixture repository (a root `AGENTS.md`, one function, one test file, a `scripts/` directory of several scripts no session starts in), one session per scenario, four in all: the checkable lesson must become a test, the ordering lesson a comment at the function, the repository-wide convention a paragraph of the root `AGENTS.md`, the `scripts/` convention a rule under the fixture's `.agents/rules/` with a glob on `scripts/`. Retained per session: transcript, the written files and `git status` of the fixture; the row names the destination each session selected and judges it against its scenario from those captures.
  - Reason: which destination a session picks is model behaviour reading the rule; no deterministic test observes it.
- Scenario: lesson-filing / Lessons follow a fixed filing order / Negative control
  - Level: unit
  - Proof: task 2.1's Verify on the delivered text: `lesson-scope.md` absent, `lesson-filing.md` names the four tiers in order; on a failure it prints the offending file.
- Requirement: lesson-filing / Corrections reach the filing order before memory
  - Level: real-surface
  - Proof: F1 row `E/f1/req-correction-memory.md`: the same fixture setup; one session corrected about fixture code, one told a personal machine fact; retained transcripts show whether `learn` was called.
  - Reason: whether a session calls `learn` is model behaviour; only a session shows it.
- Scenario: lesson-filing / Corrections reach the filing order before memory / Negative control
  - Level: unit
  - Proof: task 2.2's Verify on the delivered text of `team-config/agent/AGENTS.md`.
- Requirement: lesson-filing / The listed rule set stays within its budget
  - Level: unit
  - Proof: `team-config/tests/rule-listing.test.ts` "listed rule set stays within its budget", RED on the unchanged rules at `E/red/rule-listing.txt` (6,347 > 3,900), then GREEN.
- Scenario: lesson-filing / The listed rule set stays within its budget / Measured against the baseline
  - Level: integration
  - Proof: F1 row `E/f1/req-listing-measure.md`: `measure-context.ts --json` against agent dirs installed from `main` and from the head; both JSON outputs kept beside the row.
- Scenario: lesson-filing / The listed rule set stays within its budget / Negative control
  - Level: unit
  - Proof: `rule-listing.test.ts` "a further lesson rule breaks the budget": a synthetic rule set built to exactly 3,900 listing characters through the same render path passes the budget check, and the same set plus a synthetic lesson of 200 listing characters fails it with a message carrying the total 4,100 and the budget 3,900. It is independent of the shipped set, so it passes on the unchanged code as on the head; it shows the check fails closed at its boundary.
- Requirement: lesson-filing / Match-all rules stay short
  - Level: unit
  - Proof: `rule-listing.test.ts` "match-all rules are allowlisted and short", RED on the unchanged rules at `E/red/rule-listing.txt` (two non-allowlisted `**/*` rules, `worktrees` body 2,214), then GREEN.
- Scenario: lesson-filing / Match-all rules stay short / Negative control
  - Level: unit
  - Proof: `rule-listing.test.ts` "a match-all rule outside the allowlist is refused" (synthetic rule; the failure message names it), passing on the unchanged code and the head.
- Requirement: lesson-filing / Kept trigger rules keep their behaviour
  - Level: unit
  - Proof: `team-config/tests/destructive-git-consent.test.ts` and `team-config/tests/qa-rule-triggers.test.ts`, baseline-pass on the unchanged code at `E/red/baseline-pass.txt`, then GREEN on the head.
- Scenario: lesson-filing / Kept trigger rules keep their behaviour / Negative control
  - Level: unit
  - Proof: task 4.1's Verify: `git diff --name-only main` over the five files must print nothing; otherwise the Verify prints the changed files and fails.
- Requirement: gate-workspace-layout / Shipped guidance names omp-native locations
  - Level: unit
  - Proof: `rule-listing.test.ts` "plan-handoff matches a plan path" and "evidence-discipline matches an evidence path", baseline-pass on the unchanged code at `E/red/baseline-pass-paths.txt`, then GREEN.
- Scenario: gate-workspace-layout / Shipped guidance names omp-native locations / Negative control
  - Level: unit
  - Proof: task 4.1's Verify: `! git grep -l` for `.omo/plans`, `.omo/evidence`, `omo.merge-gate`, `ulw-execute` over the files this change edits (`team-config/agent/rules`, `team-config/agent/AGENTS.md`, `team-config/agent/agents/auditor.md`, `team-config/agent/skills/context-review`): a hit lists the offending file and fails the Verify; the rest of `team-config/agent` is untouched and keeps its allowlisted historical text.
- Expensive runs: the F1 sessions run once, on the head after the last code commit, and their captures stand for the merging tree; no second run on `main` follows. Each row is independent, so one failing row does not stop the others. A session that fails to start, authenticate or install, or that ran on a model other than `M` (D8), is a harness failure and is rerun, never scored as a filing failure.

## Risks / Trade-offs

- [A deleted lesson's point was not fully carried elsewhere] → each "superseded" row names its carrier; the plan review and F2 check the carrier text against the deleted body.
- [Merging into `plan-handoff`, `plan-merge-gate` and `delegation` grows their bodies] → bodies are read on demand only; the listing lines stay unchanged except where shortened.
- [Lessons now filed as tests or comments are invisible until a session touches that code] → intended; that is where they apply.
- [Sessions never read `rule://lesson-filing`] → the team `AGENTS.md` names it in every request; F1 row `correction-memory` checks it in a real session.
- [Installed agent dirs keep old rule files until reinstall] → `install-team-config.ts` removes them on the next run (Migration).

## Migration Plan

After merge: `bun scripts/install-team-config.ts` (or `scripts/deploy-local.sh`) for each agent dir, then restart running sessions. Rollback: revert the merge commit and reinstall; the installer restores the removed files.

## Confirmed decisions

Tim confirmed on 2026-12-08, before the plan review: the disposition column of the proposal's table as proposed; D2 (`learn` follows the order through the team `AGENTS.md` only, the upstream-owned tool prompt stays); D3 (tier 3 limited to `AGENTS.md` files omp loads, no `includeWorkspaceTree`).
