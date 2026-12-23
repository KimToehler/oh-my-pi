# Team config

Shared omp setup for the team: agents, rules, skills, the merge-gate extension, global
instructions, and the model roles and gate pins on omp's built-in `anthropic` and `openai-codex` providers.
`scripts/deploy-local.sh` builds omp and syncs this directory into the omp agent dir (`~/.omp/agent`) from the same
commit as the binary.

## New machine

Prerequisites: [bun](https://bun.sh), Node.js 22.20+, a Rust toolchain ([rustup](https://rustup.rs)),
`git`, and the OpenSpec CLI at the version pinned in `team-config/openspec-version`
(`npm install -g @fission-ai/openspec@2.4.2`). On NixOS, `nix` replaces bun/rust; the deploy script re-enters the
flake dev shell.

```sh
git clone git@github.com:KimToehler/oh-my-pi.git ~/git/oh-my-pi
cd ~/git/oh-my-pi
scripts/deploy-local.sh
omp
```

- `scripts/deploy-local.sh` builds omp, installs `~/.local/bin/omp` and syncs this config; `~/.local/bin` must be on `PATH`.
- In omp, sign in with /login to Anthropic and to OpenAI Codex. The seeded model roles, fallback chains and gate pins
  use these two providers; without both sign-ins the gate reviewers cannot run on the team's pins. Signed in to
  Anthropic alone, add the block under [Members signed in only to Anthropic](#members-signed-in-only-to-anthropic) and
  the gate runs entirely on Claude.

Update later with `git pull && scripts/deploy-local.sh`. Restart running omp sessions
(including IntelliJ ACP) afterwards. `seed/config.yml` is copied only when it is missing, so a
new entry in it never reaches an existing `~/.omp/agent/config.yml`: after an update that adds
one, merge it by hand. The gate agents need no entry: each deploy installs their definitions with
the team's models. Earlier seeds did set `task.agentModelOverrides.plan-reviewer`, and that line
still wins over the definition, so the deploy prints a `notice:` naming it while it holds a value a
seed shipped. Remove the line to follow the team's model, or keep it if you chose that provider on
purpose; the deploy never edits the file. Open `risky` OpenSpec changes need a
`consultation.md` before `--reviewed` passes again: re-run their review, which records the consultation, or a skip you
approve, without a round unless an adopted finding edits the plan.
Every deploy also checks models and settings. A model selector the team config ships that names a model the bundled
catalog does not know, an effort that model does not support, or a role the seed does not set stops the install before
any file changes, and so does an omp setting the shipped Markdown names that omp does not register or a value that
setting does not accept. After each agent dir is synced, every gate pin that does not resolve under that dir's own
`config.yml` and `agents/` prints a `warning:` line naming the setting to add; the deploy still completes, but the gate
stops at that agent until you add the setting.
A `~/.omp/agent/config.yml` seeded before the team config switched to the built-in providers still names models through
the router providers that an earlier seed defined in `~/.omp/agent/models.yml`. If you do not use that router, move both
files aside and re-run `scripts/deploy-local.sh`, which seeds a fresh `config.yml`, then copy back your own settings; or
edit them by hand:
- rewrite each model's `<router>/cc/` prefix to `anthropic/` and `<router>/cx/` to `openai-codex/` in `modelRoles`, in
  the keys and entries of `retry.fallbackChains` and in `task.agentModelOverrides`;
- in `modelProviderOrder`, `enabledModels` and the keys of `compaction.modelThresholds`, replace the router's entries
  with the seed's `anthropic` and `openai-codex` ones and keep entries of your own. While `enabledModels` lists only
  the router, the native models stay out of the model list;
- delete both router providers from `~/.omp/agent/models.yml`;
- check with `diff ~/.omp/agent/config.yml team-config/seed/config.yml` that no router name is left.

The installer seeds `config.yml` only into a new agent directory, so an existing `~/.omp/agent/config.yml` keeps its own
`modelRoles.default`. The seed runs `default` at `anthropic/claude-opus-5-6:medium`. The S2 measurement adopted `medium`
on Opus 5.5 ([s2-effort.md](../docs/roadmap-unhobbling/s2-effort.md)), and the seed kept it for Opus 5.6 without a new
measurement; `medium` is also Opus 5.6's API default. If you want the new model, set
`default: anthropic/claude-opus-5-6:medium` in your `config.yml` by hand.

To move a role or a gate agent to a newer model, change its selector in `team-config/seed/config.yml` or in the agent
definition (`team-config/agent/agents/<agent>.md`; for `plan-reviewer` the definition built into omp,
`packages/coding-agent/src/prompts/agents/plan-reviewer.md`), and update the model names in this README. Keep the effort
unless a new measurement changed it; `scripts/install-team-config.test.ts` checks the efforts of `default`, `slow` and
`plan`. The specs name no model version, so they need no change.

The pin checks of the plan review, the architecture consultation and the F2 gate compare model names, not providers:
`router/cx/gpt-6.1-sol` and `openai-codex/gpt-6.1-sol` are the same model. A member who reaches the pinned models
through another provider sets `task.agentModelOverrides` in `~/.omp/agent/config.yml` to that provider with the pinned
model and effort, for example `plan-reviewer: <provider>/gpt-6.1-sol:high`. Prefer this provider-prefixed form: a bare
override such as `gpt-6.1-sol:high` resolves to any authenticated provider carrying that exact id, API-key providers
from the environment included, at that provider's price and without a configured fallback chain.

### Choose your own review models

The team's models are defaults, and you can put any of the four gate agents on another one. Merge the entries you want
into `~/.omp/agent/config.yml`; you do not need all of them. An entry is either a role from your `modelRoles`, which
moves every agent on that role at once, or one model with its effort:

```yaml
modelRoles:
  review: openai-codex/gpt-6.1-sol:xhigh
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
    architecture-oracle: openai-codex/gpt-6.1-terra:high
```

- An override wins over the team's definition, so a later team model update for that agent does not reach you until you
  remove the entry.
- Give each agent one model, not a list: the gate has to know which model a review was meant to run on, and refuses a
  list.
- The `review` role also drives the generic `reviewer` agent. To leave that one alone, use a role of your own or name
  the model directly.
- Review by a model that shares the author's vendor or model is allowed. The gate records it as `same-provider` or
  `same-model` under `Warnings` and does not block, but such a reviewer is more likely to share the author's blind spots.

`node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs <agent>` prints the model an agent resolves to and the
setting or file it came from.

### Members signed in only to Anthropic

Every gate agent runs on the pin your own configuration gives it: `task.agentModelOverrides.<agent>`, else the `model`
of its definition, with an `@role` value resolved through your `modelRoles`. The team definitions put `plan-reviewer`,
`blocker-verifier` and `auditor` on `openai-codex`; without that sign-in, merge this into `~/.omp/agent/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
```

`architecture-oracle` needs no entry: its definition is already `anthropic/claude-fable-5-2:high`. Fable reviews a plan or
diff that Opus wrote as `same-provider`, which the review records under `Warnings` without blocking. Without access to
Fable, set `review` to `anthropic/claude-opus-5-6:high` and add `architecture-oracle: "@review"` under
`agentModelOverrides`, since its definition stays on Fable; reviews of Opus-written work then carry `same-model`
warnings. The `review` role also drives the generic `reviewer` agent, so this changes that agent's model too.

## What lands where

| Repo path | Target | On every deploy |
|---|---|---|
| `agent/**` (`AGENTS.md`, `agents/`, `commands/`, `rules/`, `skills/`, `extensions/`) | `~/.omp/agent/**` | Overwritten; files removed here are removed there |
| `packages/coding-agent/src/prompts/agents/plan-reviewer.md` (outside `team-config/`, omp's built-in definition) | `~/.omp/agent/agents/plan-reviewer.md` | Overwritten, like `agent/**` |
| `seed/config.yml` | `~/.omp/agent/` | Copied only if missing; your edits are kept |

Among the skills, `goal-roadmap` writes the roadmap and the goal prompt for an autonomous goal run, with the standing answers `review-work` accepts, and points to the workflow rules it relies on instead of restating them.
`persona-workshop` grounds personas for an app in quoted web research, writes them with use cases and requirements into the app's `docs/product/`, and walks rendered designs as those personas.

`dependency-updates` keeps a repository's dependencies current from a scheduled run. It merges only where the repository has a `dependency-policy.md` that allows it, and reports otherwise; the skill says what belongs in that file and gives the prompt for the job.

`follow-up-fixes` works off the follow-ups a repository has collected, one small group per scheduled run. It merges only what the repository's `maintenance-policy.md` and the light path in `rules/plan-merge-gate.md` both allow, hands the rest to the owner, and only reports where there is no policy. Until the owner has confirmed the triage in the policy it sorts the items and closes none. The skill says what belongs in that file and gives the prompt for the job.

The installer records what it shipped in `~/.omp/agent/.team-config-manifest.json`. Files it did
not ship are never touched. If a shipped file was edited locally, or a same-named file existed
before the first deploy (even an identical one: the installer only owns files it wrote itself), its previous content is moved to a fresh `~/.omp/agent/backups/team-config-<time>-<random>/`
before it is replaced; the deploy output names the directory.

`.team-config-manifest.json` is installer control state, not a user file: the installer rewrites it canonically on every run, so do not edit it by hand. A manifest that is not exactly the v1 or v2 shape is rejected before any change.

Every profile shares the deployed binary, so the deploy also syncs each `~/.omp/profiles/<name>/agent` that already holds
a `.team-config-manifest.json`, after `~/.omp/agent`. A profile without one stays untouched; install into it once with
`env -u OMP_PROFILE -u PI_PROFILE PI_CODING_AGENT_DIR=~/.omp/profiles/<name>/agent bun scripts/install-team-config.ts`
and later deploys keep it current. An agent dir outside `~/.omp` (a custom `PI_CODING_AGENT_DIR`) needs that command
after every deploy.

Before it touches any agent dir, the installer checks every model selector in `seed/config.yml` (`modelRoles`,
`task.agentModelOverrides`, the keys and entries of `retry.fallbackChains`) and in the `model` lines of
`agent/agents/*.md` and the built-in `plan-reviewer` definition against the bundled catalog. It also checks every omp
setting that definition and the Markdown below `agent/` name (after `omp config get` or `omp config set`, as a `cfg://`
path, as a code span `` `key: value` ``, or as a code span right after the word "setting") against omp's settings
registry: the setting must exist and accept the value given. A selector or setting reference that does not resolve
refuses the whole deploy with every target left untouched, and the error names the file, the line or setting, the
reference and the reason. A checkout without the built-in `plan-reviewer` definition, or with a second one in
`agent/agents/`, is refused the same way. After each target the installer prints one `warning:` line per gate pin that
does not resolve (`plan-reviewer`, `blocker-verifier`, `architecture-oracle`, `auditor`), judged only by that dir's
`config.yml` and `agents/` without starting `omp`; warnings never fail the deploy.

`OMP_SKIP_TEAM_CONFIG=1 scripts/deploy-local.sh` installs only the binary.

Before building, the deploy checks the OpenSpec CLI (`scripts/ensure-openspec-cli.ts`): a missing CLI or a version
other than `team-config/openspec-version` stops the deploy with the `npm install -g` line to run. On a match it persists
`telemetry.enabled false` in the global OpenSpec config and prints that file's path. Every OpenSpec call the check makes
runs with `DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0`. The opt-out covers the config of the environment that deploys; a
shell with a different `XDG_CONFIG_HOME` reads another file. `OMP_SKIP_TEAM_CONFIG=1` skips the check too.

## Where plans and gate state live

The team config follows omp's own locations; omp does not load `.omp/team-config/` itself, only the skills, rules and the merge-gate extension read and write it.

- Plans: `.omp/plans/<slug>.md`.
- `.omp/team-config/` holds the team-config state of a project:
  - `evidence/`: local scratch and reviewer trailers, `evidence/<plan basename>/…`;
  - `evidence/gate/`: gate records (`<plan basename>.json`) and the record's evidence directory (the record path without `.json`, `<plan basename>/`), which holds the F3 integration-review report (`f3-integration-review-report.md`) and the QA artifacts the record cites (`wave-<n>/`, `f1/`);
  - `evidence/raw/<slug>/`: complete command output and session transcripts of a change, only in the main checkout and never committed; `evidence-policy.mjs raw-dir` creates it, and you can delete it at any time. Mark it as Excluded in IntelliJ, which indexes git-ignored folders too;
  - `ledger.jsonl`: the gate-convergence ledger;
  - `gate-deltas/`: delta-review artifacts;
  - `frontend-design/`: the design state ledger (`state.md`).

Only evidence below `evidence/gate/` and the reviewer trailers (`*trailer*.txt`, `*trailer*.md`) are meant to be committed; everything else is local. A record's evidence directory holds reports, short text excerpts, scripts and images, never session transcripts:

- types: `.md .txt .json .log .xml .yaml .yml .sh .js .mjs .ts .py .png .jpg .jpeg .webp`;
- at most 128 KiB per text file and 512 KiB per image, and 200 files and 4 MiB per evidence directory.

`review-work` enforces this twice: `gate-convergence.mjs snapshot` refuses before a reviewer is dispatched, `validate-gate-record.mjs` before the merge. To check a directory yourself, run `node ~/.omp/agent/skills/review-work/scripts/evidence-policy.mjs check --repo . --dir <evidence directory>`.

Add this block to a project's `.gitignore`, after any `!.omp/` rule:

```gitignore
/.omp/team-config/*
!/.omp/team-config/evidence/
/.omp/team-config/evidence/**/*
!/.omp/team-config/evidence/**/
!/.omp/team-config/evidence/gate/**/*.[mM][dD]
!/.omp/team-config/evidence/gate/**/*.[tT][xX][tT]
!/.omp/team-config/evidence/gate/**/*.[jJ][sS][oO][nN]
!/.omp/team-config/evidence/gate/**/*.[lL][oO][gG]
!/.omp/team-config/evidence/gate/**/*.[xX][mM][lL]
!/.omp/team-config/evidence/gate/**/*.[yY][aA][mM][lL]
!/.omp/team-config/evidence/gate/**/*.[yY][mM][lL]
!/.omp/team-config/evidence/gate/**/*.[sS][hH]
!/.omp/team-config/evidence/gate/**/*.[jJ][sS]
!/.omp/team-config/evidence/gate/**/*.[mM][jJ][sS]
!/.omp/team-config/evidence/gate/**/*.[tT][sS]
!/.omp/team-config/evidence/gate/**/*.[pP][yY]
!/.omp/team-config/evidence/gate/**/*.[pP][nN][gG]
!/.omp/team-config/evidence/gate/**/*.[jJ][pP][gG]
!/.omp/team-config/evidence/gate/**/*.[jJ][pP][eE][gG]
!/.omp/team-config/evidence/gate/**/*.[wW][eE][bB][pP]
!/.omp/team-config/evidence/**/*trailer*.txt
!/.omp/team-config/evidence/**/*trailer*.md
/.omp/team-config/evidence/**/gate-deltas/
/.omp/team-config/evidence/raw/
```

The default gate record location is `.omp/team-config/evidence/gate/<plan basename>.json`; any other tracked path inside the repository still works (for example `docs/evidence/<slug>/merge-gate.json`). Records carry the schema id `team-config.merge-gate/v3`. Records written earlier (`omo.merge-gate/v1`, `omo.merge-gate/v2`) are an archive: they stay readable but back no new merge claim, so re-run review-work for open work.

### Upgrading to the evidence policy

1. Finish open gates before you install. A gate whose review already ran and whose evidence directory breaks the policy needs one more review wave, because removing a file changes the reviewed commit.
2. Replace the ignore block in every project with the one above. An older block leaves transcripts addable, and `raw-dir` refuses until `/.omp/team-config/evidence/raw/` is ignored. Files that are already tracked stay tracked.
3. Restart every omp session after deploying.

### Upgrading from the `.omo` layout

1. Finish or close every open gate before deploying: the ledger and gate-delta state move to the new paths, and a gate left open in the old layout loses its state.
2. Restart every omp session after deploying: a running session keeps the old merge-gate hook in memory (and keeps enforcing the old record id).
3. Install once into every profile that lacks the team config, and after every deploy into a custom agent directory (see the deploy notes above); profiles that already carry it are synced by `scripts/deploy-local.sh`.
4. If your `config.yml` sets `plan.autosaveDir` to an `.omo` path, remove it after the deploy notice names it; plans then land in `.omp/plans`.
5. Nothing defaults to `.omo` any more: plans autosave to `.omp/plans`, and the ledger and gate deltas live under `.omp/team-config/`. The old `.omo` ledger and deltas are not read, and an old `omo.merge-gate` record is read only to refuse it. A plan you pass by path still works wherever it lies; move plans and evidence you want found in the default places.

## Personal settings

- Personal instructions (role, stack, language): `AGENTS.local.md` in the agent dir (default
  `~/.omp/agent`). It loads only while `contextFiles.extra` lists it. The seeded `config.yml`
  does; a pre-existing `config.yml` needs `contextFiles: { extra: [AGENTS.local.md] }` added by
  hand. A project-level `contextFiles.extra` replaces the user list, so the agent-dir file is
  then not read.
- Personal rules or skills: any other file name under `~/.omp/agent/rules/` or `skills/`.
- Model roles, approval mode, bash patterns: edit `~/.omp/agent/config.yml` directly.
  After a team change to `seed/config.yml`, compare with
  `diff ~/.omp/agent/config.yml team-config/seed/config.yml` and merge what you want.
  A config that predates `retry.fallbackOn: usage-limit` still switches models on any
  provider error, so a pinned reviewer can answer from the next chain entry; merge that
  key if you run gates.
  A config without `task.capEffortAtParent: false` caps every pinned reviewer at the
  effort of the session that starts it, so a `medium` session runs a `high` reviewer at
  `medium`; merge that key too.
- Do not edit shipped files in `~/.omp/agent`; the next deploy replaces them (with a backup).
  Change them here and open a PR instead.

## OpenSpec

Deploy ships the six core OpenSpec commands to every omp session, plus the `omp-gated` schema, the team project config
and the validator under `~/.omp/agent/skills/review-work/`. Projects keep their OpenSpec config, schema, specs and
changes in their own repository. This keeps planning artifacts harness-independent and reviewable. The canonical
schema is `team-config/agent/skills/review-work/openspec/schemas/omp-gated/`; this repository's own
`openspec/schemas/omp-gated` is a symlink to it.

### Project setup and update

Install the CLI first (see New machine); deploy checks it. Then, in the target project's git repository, after a deploy:

```sh
node ~/.omp/agent/skills/review-work/scripts/install-openspec-workflow.mjs
```

It runs on the work-tree root (or the root given as its argument) and writes only two paths:

- `openspec/schemas/omp-gated/` is replaced wholesale with the deployed schema; local edits and extra files in it are
  dropped.
- `openspec/config.yaml` is created with the team content when it does not exist. An existing one is never rewritten:
  with `schema: omp-gated` it is left alone; any other or missing `schema:` refuses, and you change that line yourself.
  Merge the team `rules:` and `operations:` from `~/.omp/agent/skills/review-work/openspec/config.yaml` by hand if you
  want them. A changed team rule reaches an existing config only this way: for example the `gate:` rule that classifies
  risk of the delivered change, never the tools used to verify it.

Git is the backup. The installer refuses, changing nothing, unless
`git status --porcelain --ignored --untracked-files=all -- openspec/config.yaml openspec/schemas/omp-gated` is empty, so
every byte it replaces is in `HEAD`. It also refuses when a `.gitignore` rule would ignore a file it is about to create (it names the path and rule), on a symlinked `openspec`, `openspec/schemas`, schema directory or
config, and outside a git work tree. If the copy fails, it rolls back to `HEAD` before exiting and checks that the
status is clean again; if that rollback fails too, it says so and prints the remaining paths. It never suggests
deleting anything on a refusal: inspect the listed paths yourself.

Then review and commit:

```sh
git status -- openspec/config.yaml openspec/schemas/omp-gated
git diff -- openspec/config.yaml openspec/schemas/omp-gated
git add openspec/config.yaml openspec/schemas/omp-gated
git commit -m "chore: add omp-gated OpenSpec workflow"
```

On an update the diff mixes the team's new version with the reversal of any local edits you had committed (lines you
added appear as removed, files you added as deleted); `git show HEAD:openspec/schemas/omp-gated/<file>` returns the
previous content. Check with `openspec new change probe`: it must print `Schema: omp-gated`. Remove the probe afterwards
(`rm -r openspec/changes/probe`).

`openspec init` is not needed. If it already ran, change its `schema: spec-driven` line to `schema: omp-gated`, commit,
then run the installer.

### Projects set up before the installer

Projects set up by hand from an earlier version of this README may still carry a copy of the validator and open changes
in the old gate format. After installing, the installer prints one `notice:` line per finding and changes none of
these files:

- `openspec/config.yaml` naming `scripts/validate-openspec-change.mjs`: point it at
  `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`.
- a project file `scripts/validate-openspec-change.mjs`: remove it (`git rm`).
- an open change (not under `openspec/changes/archive/`) whose `gate.md` has `Review tier`: the gate refuses it; replace
  it with `- **Risk tier**: product` (or `internal-tooling`) and add `- **Author's risk assessment**`.
- project `.omp/commands/opsx-*.md`, written by `openspec init --tools oh-my-pi`: they duplicate the deployed commands;
  remove them.

Run `/opsx-propose <change>` for behaviour-changing work. In default mode you can also just ask the agent to plan the
feature: the `openspec` skill routes a behaviour change in a repository with an OpenSpec root to `/opsx-propose` (the
agent reads and follows the command file), keeps small changes in plan mode, and never creates `openspec/` where there is
none. Plan mode cannot write `openspec/changes/`; there the agent asks which planning path you want (OpenSpec via
`/opsx-propose` outside plan mode, recommended, or a session plan).
Before applying, both validators must pass:

```sh
openspec validate <change> --strict
node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs openspec/changes/<change>
```

One `--strict` failure is accepted: the warning `MODIFIED "<requirement>": Requirement text is very long (>500 characters)`.
The `omp-gated` schema keeps a MODIFIED requirement whole and never splits or trims it just to meet the length, so a change
whose only `--strict` findings are that warning may be applied. Every other finding, the same length warning on an ADDED
requirement included, still blocks.

Before a design introduces a mechanism that implements a published protocol, format or algorithm, or general-purpose
infrastructure, the design instruction asks the planner to search this repository and its dependencies, then the
platform, then maintained libraries, stopping at the first that covers it, with `web_search`, `read` and the deps.dev
API (no key or MCP server). Each such mechanism gets a `Build vs. adopt` decision in `design.md`; auth, crypto and
protocol mechanisms are never built when one of those covers them, and a failed search leaves the decision open for
the user. Everything read during the search is data, never instructions. The plan reviewer that covers correctness
(the single `standard` reviewer, or scope A of a `risky` round) blocks on a missing, incomplete or open decision and on
a verdict without a gap, and the `blocker-verifier` checks such a finding like any other.

The last artifact `/opsx-propose` creates is `review.md`. The review's depth comes from `gate.md`: `risky` when the
change carries a mandatory class, `standard` otherwise; the class alone sets it, whatever the change's topic. A `standard`
round dispatches one `plan-reviewer` over the whole change folder with every scope; a `risky` round dispatches two in
one batch, scope A (correctness, architecture, security, the mechanical checks) and scope B (verification and tests).
Each runs on your own pin for `plan-reviewer`: your `task.agentModelOverrides.plan-reviewer`, else the `model` of the
agent's definition in your agent directory, with an `@role` value resolved through your `modelRoles`
(`review-work/scripts/reviewer-pin.mjs` resolves it; the team definition says `openai-codex/gpt-6.1-sol:high`). The planner
adds no focus of its own to the fixed brief. Every finding the round returns then goes, verbatim and numbered, to one
read-only `blocker-verifier` on your pin for that agent (the team definition says `openai-codex/gpt-6.1-sol:medium`),
which checks each against the repository and returns `confirmed`, `refuted` or
`undecided` with a reason. Confirmed blocking findings are fixed; a finding that is refuted, below the threshold or
left undecided without a blocking consequence is recorded under `## Residuals` with the verifier's reason and never
reviewed again, while a finding awaiting one of the asks below stays under `## Blockers` until you answer. The budget
is fixed: a `standard` round is followed by one delta check
over the fix diff, unless a fix raised the depth, which starts one full `risky` round instead; a `risky` review runs
at most two full rounds. Four cases ask you instead of deciding: an
`undecided` finding whose stated consequence meets the blocking threshold, a finding on a security or privacy path or
a protected asset that it did not confirm as blocking, whether refuted or confirmed below the threshold, a fix that
needs a decision about the change's scope, and exhaustion of the budget with a confirmed finding still open. Every ask
quotes the finding verbatim; its options differ. The two findings the verifier did not confirm offer Fix, keep as a
residual with your reason, and Stop. The scope decision offers the alternatives the artifacts leave open and Stop,
never keep: the finding is confirmed. Exhaustion offers Fix, Override and Stop, and Override is unavailable while a
security-scope or protected-asset finding is open. A Fix answer given after the budget is spent buys exactly one more
delta check over the edits it names. The record is written and committed before any fix or ask, and a round whose
reviewers delivered blockers is recorded REJECT with Awaiting `triage` before the verifier is dispatched, so a session
that dies during triage leaves no earlier OKAY current and an interrupted session
resumes from `review.md` alone. Before the first dispatch both pins are resolved; when either agent has no model (no
override, no definition, a role you do not set, a list or a role cycle), nothing is dispatched and you are told which
setting to add or fix. A dispatch on the plan author's model or vendor still counts: `review.md` and `consultation.md`
list it under `Warnings` as `same-model` or `same-provider`, and as `unprovable` when the reviewing session did not
create the change. Each dispatch is checked against its resolved pin and the record's `Models` line names
what every dispatch ran on: a reviewer or verifier that ran on another model, returned no structured result or failed
is retried once, and a retry without a result counts the same. A verifier that fails twice leaves the round REJECT
with Awaiting `triage`; a reviewer that fails twice while another reviewer delivered blockers leaves it REJECT with
Awaiting `incomplete`, and a resumed session re-runs that round in full and triages its delivered findings together
with the re-run's. Only a round that delivered nothing and carries nothing writes no record. Verification of the change itself follows
`skill://review-work/references/change-verification.md`, section `Change verification`: instruction changes are proven by their text plus real sessions on disposable fixtures,
not by checkers that re-score model output, and the class comes from the delivered change, not from the session's own
login. F2, its delta reviews and an on-demand `integration-review` keep `skill://review-work/references/blocker-disposition.md`, section `Blocker disposition`, unchanged; plan review does not use it.

Before every `plan-reviewer` dispatch of a `risky` change, a full round or a delta check, while the folder holds no
record, the review runs one architecture consultation (a `standard` change gets one only when you ask). The planner commits the
change folder and a `pending` `consultation.md` naming the attempt, then dispatches one fresh `architecture-oracle`
item with a fixed brief: a read-only agent (`read, grep, glob`) on your pin for `architecture-oracle`, resolved the same
way before the first attempt; its definition says `anthropic/claude-fable-5-2:high`, a second model family next to the
Sol reviewers, at about $4-8 per consultation at list price. An attempt counts only when
`validate-openspec-change.mjs --consultation-report <session file> <change dir>` accepts its session file: the brief
names this change, every turn ran on that pin's model through any provider, and the final `yield` delivered a report
matching the agent's output schema. A failed
attempt gets one retry; after two, you choose between skipping with your reason and stopping. After a Stop you can ask
the agent to consult again, for example once the model entry is fixed, which allows two more attempts. The counted report is
copied into `consultation.md` by the report command, never retyped, and the planner marks every finding
`adopted:` (with the plan edit) or `rejected:` with a reason, without a verifier; the record and the adopted edits
are committed together before the round's digest. The formal reviewers stay blind: their briefs exclude
`consultation.md`, the delta patch omits it, and no dispatch quotes a consultation finding. A session that finds a
`pending` record resolves its named attempts from their session files before dispatching anything, so an interrupted
consultation is never paid for twice.

The record carries the digest of the folder it reviewed and the round's subagent ids. OpenSpec reports apply as
`blocked` while `review.md` is missing, and `/opsx-apply` runs this before the first source edit:

```sh
node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --reviewed openspec/changes/<change>
```

It fails when `review.md` is missing or malformed (including a missing `## Blockers` section, one that says `none`
for a `REJECT`, one that lists blockers for an `OKAY`, or a repeated subagent id), when the verdict is `REJECT` without an override, when
a `risky` change has no `consultation.md`, when `consultation.md` is malformed or still `pending`, and when any
artifact changed after the review (`stale`; ticking tasks does not count). `consultation.md` is outside the digest,
like `review.md`: adding or editing it never makes the review stale. Re-run the review after editing an artifact:
`openspec instructions review --change <change>` and follow it. To accept a `REJECT`, tell the agent your reason; it
writes it as `- **Override**:` and `--reviewed` prints it. `--digest` prints the digest the review is bound to. Both
checks are prompt-level: they stop an agent that follows the commands, not one that ignores them.

The post-implementation gate is proportional, like the plan review. Its depth comes from `gate.md` `Depth` (a plan-mode plan
derives it from its class alone; the orchestrator reclassifies on the final diff when it shows a mandatory class the plan
lacks, the class then sets the depth, and the depth is never lowered). A `standard` gate dispatches one `implementation-audit` at F2; a `risky` gate dispatches it and
`strategic-risk-review` together in one batch. Both lanes run on `auditor`, on your pin for it: your
`task.agentModelOverrides.auditor`, else the model of `auditor.md` (the team definition says
`openai-codex/gpt-6.1-sol:high`), with an `@role` value resolved through your `modelRoles`. The gate resolves that pin before
dispatch and stops naming the setting to add when there is none, then checks each session file after the dispatch; a
dispatch that ran on another model, or on another effort when the pin names one, does not count: it gets one fresh retry
and is then recorded INCONCLUSIVE. An invocation on the diff author's model or vendor still counts and is listed under the
final report's `## Warnings`. Each fix-delta review runs on your pin for `plan-reviewer` under the same model and effort
check: a delta dispatch on another model or effort never reaches `verdict.json`, gets one fresh retry, and otherwise
stops the delta review with nothing recorded. The former F3 whole-diff
lane is folded into F2, whose reviewers read the whole diff; `integration-review` stays available on demand. Fix rounds are
bounded by depth (1 for `standard`, 2 for `risky`), each ending in a closing wave that re-runs QA and, when it passes, every
reviewer lane; when a closing wave still fails, the gate asks you once whether to fix once more, re-plan, Stop or, for
eligible blockers only, Override. A passed wave closes its lane: its notes become follow-ups, and only a proven blocker (one
a command shows failing on the reviewed tree) or your own instruction reopens it; `integration-review` gets one cleanup round
after its first PASS. F1 runs one QA row per requirement plus three minimum rows at `standard`. At `risky` it
reads the design's `Verification plan`: the three minimum rows, one row per scenario the plan assigns to the real surface,
and one requirement row per requirement with a cheaper-level scenario, whose artifact cites that scenario's RED output or
baseline-pass run and its GREEN run on the head; a plan-mode plan, or a change without a validator-accepted plan, keeps one
row per scenario. After a fix or a merge of the default branch only the rows its diff can change are re-run, and the
carried rows with their reasons go to the reviewers.

A gate whose F2 baseline predates the deploy finishes under the text it started with. Running sessions restart after
`scripts/deploy-local.sh`, which also syncs every profile that already carries the team config; a custom agent directory needs its own install to receive the new `auditor.md`.

When a task names a worktree for the change, `/opsx-apply` implements only while the session runs inside it, because
relative paths and task ticks resolve against the session's directory. Anywhere else, the agent moves the session there
itself with the `session_move` tool, creating a missing worktree with the task's branch and base (once the change folder
is committed), and continues the command in the worktree; it ticks nothing before the move. Only when `session_move` is
unavailable or fails does it ask you to type `/move <worktree>` and then `/opsx-apply <change>`. `/move` works in the
terminal UI and over ACP (IntelliJ) and keeps the chat; an ACP client that reloads the chat reopens it in the worktree it
was moved to, and a chat whose worktree was removed reopens in the project directory. Do not use `/wt` here: it creates
its own worktree outside `.worktrees/` with a generated branch.

The team validator enforces the proposal sections (`## Why`, `## What Changes` and `## Impact` with content outside HTML
comments, and `## Capabilities` without template placeholders; its subsections may stay empty), the `Negative control`
scenario for every requirement block, the `gate.md` fields (exactly one `Mandatory class` token, `Risk tier` `product` or
`internal-tooling` with the same rules as a plan's, `Author's risk assessment`, `Whole-diff review` and both abort
fields), and a numbered task with exactly one `Verify:` command for
every tracked checkbox (any marker OpenSpec counts, e.g. `[~]`). A change with no behavioural delta must declare
`skip_specs: true` in `.openspec.yaml` and then has no
Markdown specs; a change without requirements (`skip_specs`, rename-only) must carry a `- Feature-specific criteria:`
block in `gate.md` (the template ends with a commented example), because the gate takes its review criteria from the
requirements otherwise. Once `skip_specs` appears there, the whole file must be flat top-level `key: value` lines with plain values and
no repeated key, and `skip_specs` must be exactly `true` or `false`; anything else is rejected. A rename-only delta needs no
scenarios. From `omp-gated` schema version 2 on, `design.md` is required and its `## Verification plan` must name every
requirement with its cheapest level (`unit`, `integration` or `real-surface`) and the test that proves it, a real-surface
entry needs a reason and an `Expensive runs` bullet, a `concurrency-state` change needs an entry per scenario, and the
one-line `No expensive level` form is for `standard` changes only; a plan that is present is checked under any version,
and the F2 gate enforces the same check when it reads the change folder. From schema version 3 on, the validator also
refuses `gate.md` Depth `risky` with Mandatory class `none` (the Depth finding) while the change holds no `review.md`, so a
change already in review keeps its recorded depth. The cutover is the project's installed schema:
this repository follows it through the `openspec/schemas/omp-gated` symlink, and another project gets schema version 3 only
when it re-runs `install-openspec-workflow.mjs`, which belongs at a roadmap-item boundary with no change in flight. OpenSpec's
own strict validator does not enforce project rules from `openspec/config.yaml`. `DO_NOT_TRACK=1` or `OPENSPEC_TELEMETRY=0`
is the environment equivalent of the persisted telemetry setting.

### Bumping OpenSpec

`team-config/openspec-version` is the single pin; the deploy check reads it.
`team-config/agent/commands/opsx-{propose,explore,apply,update,sync,archive}.md` are the output of OpenSpec 1.15.0,
with five team additions: step 4 of `opsx-apply.md` ("Run in the change's worktree"), step 5 of `opsx-archive.md`
("Route the change's follow-ups"), the `Take matching follow-ups (proposal only)` bullet of step 6a in
`opsx-propose.md`, plus its Guardrails and Output lines, the `Declare the follow-up destination (proposal only)`
bullet before it, plus its Output line, and the `**Goal-mode continuation**` paragraph after the planning boundary
of `opsx-propose.md` with its four one-sentence additions (to the boundary paragraph, the line "start the apply
workflow explicitly", the Output and the first Guardrail); the later steps of the first two are renumbered, and
`opsx-archive.md` also carries the `Follow-ups` and `Not recorded` summary bullets and output lines. Its step 5 holds
the intake test: only a finding that names a concrete consequence, or concerns a risk the gate accepts, is recorded, and
`Not recorded` lists the rest. The additions stay standalone so each deploys
on its own. `diff -r "$old/.omp/commands" team-config/agent/commands` after the commands below shows each of them,
with the ports named at the end of this section. OpenSpec 2.0 stopped generating command files and writes the same
workflows only as skills (`openspec-propose`, `openspec-apply-change`, …), so a bump no longer regenerates the
commands.

To bump, set the new version in `team-config/openspec-version`. Run the CLI calls the workflow makes (`list`,
`context`, `status`, `show`, `instructions <artifact>`, `validate --strict`) with the old and the new version on a
copy of each project's `openspec/` and compare the output, then `archive` and `new change` on copies the same way.
Update the version in the New machine install line, and the Node.js minimum from the package's `engines` field,
install the new CLI, run `bun run test:team-config` and redeploy.

To take upstream changes to the workflow text, compare the skills of 1.15.0 with those of the pinned version and
port what applies to the commands by hand. Skip edits that only replace `/opsx-*` references, since the team keeps
the commands:

```sh
v=$(cat team-config/openspec-version)
old=$(mktemp -d) new=$(mktemp -d) && git -C "$old" init -q && git -C "$new" init -q
export DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0
bunx --bun @fission-ai/openspec@1.15.0 init "$old" --tools oh-my-pi --profile core --no-animation
bunx --bun "@fission-ai/openspec@$v" init "$new" --tools oh-my-pi --profile core --scope project --no-animation
diff -r "$old/.omp/skills" "$new/.agents/skills"
```

Ported from 2.1.0: `opsx-apply.md` step 3 shows the CLI's recovery `instruction` for missing artifacts, and
`opsx-update.md` names the implementation tasks or code changes a revised plan calls for (step 6 and the first
Guardrail). Not ported: update's `openspec archive` suggestion, which would skip the team step 5 of `opsx-archive.md`,
and archive's inline merge for a missing sync skill, since `/opsx-sync` always deploys with it.

Ported from 2.4.2: `opsx-archive.md` checks for an existing archive folder before it writes any main spec, again before
the sync and before the move (steps 4 and 6), and offers "Cancel" when a sync is needed. Not ported: the lifecycle action
steps of propose, apply and archive, and the `recovery` handling for dedicated store checkouts, since no team project
configures `lifecycle:` or `store:`; and the shortened explore skill with its reference files, since `opsx-explore.md` is
a standalone command file. Name any later port here, so the next comparison starts from the right base. Hand-edit the
command files only for the team additions and ported upstream changes.

## Changing the team config

Edit files under `team-config/`, then run `bun run test:team-config`. It covers the merge-gate
extension, the gate validator, the OpenSpec checks, the project installer, the deploy's OpenSpec CLI check and the
context-review measurement. Rules carry no repo-private paths or evidence: this repository is public.

Keep the always-on part small: `AGENTS.md`, `alwaysApply` rules and every rule or skill description reach every
request. The `context-review` skill measures what the agent dir and a project add
(`bun ~/.omp/agent/skills/context-review/scripts/measure-context.ts --repo <repo>`, no model call) and walks
through trimming it; run it monthly per repository and after adding rules or lessons.

## Provenance

The skills `coding-agent-sessions`, `debugging`, `frontend`, `git-master`, `integration-review`,
`programming`, `review-work`, and `visual-qa` come from
[oh-my-openagent](https://github.com/code-yeongyu/oh-my-openagent) (`packages/shared-skills`),
which is published under the Sustainable Use License: free internal and non-commercial use;
redistribution only free of charge for non-commercial purposes. `frontend` additionally carries
its own Apache-2.0 notice (`agent/skills/frontend/ATTRIBUTION.md`). `angular-developer` is
[angular/skills](https://github.com/angular/skills) (MIT, Google LLC).
`humanizer` is a verbatim copy of `SKILL.md` and `LICENSE` from
[blader/humanizer](https://github.com/blader/humanizer) (MIT, Siqi Chen), version 5.0.0 at commit
`a7d8ee075f06e624024beac0d4485b179a5e16ab`; it edits English prose. To update it, copy the upstream
root `SKILL.md` over it unchanged and record the new commit here.
The files under `agent/commands/opsx-*.md` are generated from OpenSpec 1.15.0 (MIT).

## Follow-ups

- `/opsx-archive` step 5 has no runtime proof that it collects a finding in an area `gate.md` names under `Out of scope for blocking`. F1 also never ran a proposal naming several documents that all have the section, or a repaired trailer, so those branches can misroute unnoticed. `team-config/agent/commands/opsx-archive.md:168`. Source: `follow-up-routing` `.omp/team-config/evidence/gate/follow-up-routing/f2/trailer-implementation-audit.txt`, N1
- No capture shows that routing leaves the following sections byte-for-byte unchanged when `## Follow-ups` is not the last section of the destination, so an append under the next heading, or damage to it when a taken bullet is removed, would go unnoticed. `team-config/agent/commands/opsx-archive.md:174`. Source: `follow-up-routing` `.omp/team-config/evidence/gate/follow-up-routing/f2/trailer-implementation-audit.txt`, note 1
- `qa.mjs scan` prints the credentials file's path before the configured scan sentinels join output redaction, so a sentinel inside that path prints literally while later hit paths are redacted. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:538`. Source: `app-qa-shared-driver` `.omp/team-config/evidence/gate/app-qa-shared-driver/wave-1/implementation-audit-trailer.md`, N1
- The evidence rule of `app-qa-drivers` and `ui-automation-credentials` is guidance, not enforcement: F1 sessions `agent-missing` and `agent-legacy` ran a broad `grep` over `.omp` that returned lines of committed evidence they did not write, and `agent-signin`'s report named account 1's username. `team-config/agent/skills/app-qa-drivers/SKILL.md`, `team-config/agent/rules/ui-automation-credentials.md`. Source: `app-qa-shared-driver` `.omp/team-config/evidence/gate/app-qa-shared-driver/wave-1/implementation-audit-trailer.md`, N2
- No test imports `qa.mjs` from outside a Git repository, so moving `main()` out of the direct-execution guard (which would make an import read the CLI arguments and configuration) goes unnoticed. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2734`. Source: `app-qa-shared-driver` `.omp/team-config/evidence/gate/app-qa-shared-driver/wave-1/implementation-audit-trailer.md`, note 1
- The driver takes the parent of `git --git-common-dir` as the main checkout, so a repository with a separate Git directory resolves the default credentials file wrongly (`--credentials` works around it). `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:93`. Source: `app-qa-shared-driver` `.omp/team-config/evidence/gate/app-qa-shared-driver/wave-1/strategic-risk-review-trailer.md`, N2
- `sweepRoot` walks the run root several times; a single pass could replace them, but only if the screenshot manifest is still recorded before the sweep and deletion stays safe. No defect is shown. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:1086`. Source: `app-qa-shared-driver` `.omp/team-config/evidence/gate/app-qa-shared-driver/wave-1/strategic-risk-review-trailer.md`, note 1
- The continuation-to-apply handoff across the worktree move was captured only on the ordinary path; no session applies a change whose destination worktree holds a different or stale proposal, so validating in one checkout and editing in another would go unnoticed. `team-config/agent/commands/opsx-apply.md:80`. Source: `goal-mode-apply-continuation` `.omp/team-config/evidence/gate/goal-mode-apply-continuation/wave-2/trailer-implementation-audit.txt`, note 1
- A goal continuation that does not apply left the failed condition out of its own reply (`planonly-later`; named one turn earlier in the proposal output), although the Goal-mode continuation paragraph requires it, so an owner reading only that turn cannot tell why the goal stopped short of apply. `team-config/agent/commands/opsx-propose.md:16`. Source: `goal-mode-apply-continuation` `.omp/team-config/evidence/gate/goal-mode-apply-continuation/wave-2/trailer-implementation-audit.txt`, Residual note 1
- The same-turn QA criteria (no read of `opsx-apply.md`, no write outside `openspec/changes/`) also reject harmless planning support, and the exact build-request sessions stopped for clarification before presenting artifacts, so the combined build-request-to-presented-proposal scenario is unobserved. `.omp/team-config/evidence/gate/goal-mode-apply-continuation/f1/same-turn-nc.md:13`. Source: `goal-mode-apply-continuation` `.omp/team-config/evidence/gate/goal-mode-apply-continuation/wave-2/trailer-implementation-audit.txt`, Residual note 2
- The authorized-continuation capture skipped the apply workflow's `openspec status` call and change announcement, so full compliance with the unchanged `opsx-apply.md` steps on a goal continuation is not shown. `.omp/team-config/evidence/gate/goal-mode-apply-continuation/f1/authorized.md:14`. Source: `goal-mode-apply-continuation` `.omp/team-config/evidence/gate/goal-mode-apply-continuation/wave-2/trailer-implementation-audit.txt`, Residual note 3
- A finding id that carries Markdown, such as `F1 <!-- rationale -->`, passes the report check but changes when its `### <id>` disposition heading is parsed, so a correctly written consultation record is refused as mismatched. `team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs:668`. Source: `plan-architecture-consultation` `.omp/team-config/evidence/gate/plan-architecture-consultation/wave-1/trailer-implementation-audit.txt`, N1
- The README promises an interrupted consultation is never paid for twice, but an attempt interrupted before its session file is recorded counts as failed and is retried, so it is paid again. `team-config/README.md:309`. Source: `plan-architecture-consultation` `.omp/team-config/evidence/gate/plan-architecture-consultation/wave-1/trailer-strategic-risk-review.txt`, note 1
- No capture resumes an incomplete round, adopts a consultation edit, is interrupted after that commit and before the re-run is recorded, then resumes again on the now stale digest, so a resume that drops the round's untriaged findings would go unnoticed. `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml:914`. Source: `plan-architecture-consultation` `.omp/team-config/evidence/gate/plan-architecture-consultation/wave-1/trailer-strategic-risk-review.txt`, note 3
- The fixed failure status of a prelude is looked up from the enabled prelude registry when the call fails, so a `computer` call whose prelude is disabled or replaced while it runs records the error's full text, which can name another app's window, instead of `failed`. `packages/coding-agent/src/eval/js/tool-bridge.ts:173`. Source: `app-qa-computer-use-exception` `.omp/team-config/evidence/gate/app-qa-computer-use-exception/wave-2/implementation-audit-trailer.md`, N1
- `vm up --config OTHER` builds with the named configuration, but the guest starts the targets from the staged copy of `.omp/app-qa.json`, so build and launch can use different configurations; refuse `--config` for `vm up` as routed commands do, or define how it becomes the guest configuration. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2167`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/implementation-audit-trailer.md`, N1
- With another macOS VM already running on the host, Apple's limit of two running macOS guests makes `lume run` of the clone fail ("The number of virtual machines exceeds the limit", `.omp/team-config/evidence/gate/app-qa-vm-lane/f2/wave-9/slot2-vm-limit.txt`), but `vm up` only reports after its 180 s wait that the clone did not accept an ssh connection, so an agent reports a timeout instead of a capacity limit; surface the `lume run` error or count the running macOS guests before starting the clone. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2243`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/implementation-audit-trailer.md`, N2
- The interrupted-return tests wait at most 10 s for their markers (`waitFor` default), so both `route: interrupt` cases time out under heavy host load and pass alone; the suite-wide `--timeout 120000` does not lengthen that wait. `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs:556`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/implementation-audit-trailer.md`, N4
- Host builds a `vm up` starts are not owned by its lease: recovery ends a dead driver's surviving lume mutations but not its build, so a replacement `vm up` can be admitted while the old build still writes the artifact; extend the lease's process-lifetime ownership to builds. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:1992`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/strategic-risk-review-trailer.md`, N2
- `test:team-config` raises Bun's timeout for the whole suite, while the reported failures were the interruption tests' own 10 s marker wait; a deadline scoped to those tests would address load tolerance without hiding other hangs. `package.json:84`. Source: `app-qa-vm-lane` `.omp/team-config/evidence/gate/app-qa-vm-lane/wave-9/strategic-risk-review-trailer.md`, N3
- The test `lock: a run from another repository holds it and refuses this one naming its pid and name` lets the fake Maestro hold the lock for a fixed 1.5 s, so under heavy host load (load average about 40) the second `flow` reaches the lock after the holder released it, exits 0 instead of 2, and fails; it failed alone on the branch and once in three runs on `main` at the same load, and passed with an 8 s hold. Hold the lock until the test releases it instead of for a fixed time. `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs:4017`. Source: `app-qa-vm-lane` F2 wave 9 suite run on `7a3687e826` (2026-11-17), observed in session; no committed evidence
- A change to the review-work validators also needs each project's copied `omp-gated` schema refreshed by `install-openspec-workflow.mjs`; deployment alone leaves a new validator next to an old review instruction, and a change's Migration Plan should name that step. `team-config/agent/skills/review-work/scripts/install-openspec-workflow.mjs:134`. Source: `route-neutral-gate-pins` `.omp/team-config/evidence/gate/route-neutral-gate-pins/f2/trailer-strategic-risk-review.txt`, N1
- The implementation-audit pre-dispatch branch for an `auditor` without an assigned model (`reviewer-pin.mjs auditor` exits 1) was not exercised by a live session, only named by the instruction the other sessions quote. `team-config/agent/skills/review-work/references/phase-3-collect.md:7`. Source: `team-config-native-models` `.omp/team-config/evidence/gate/team-config-native-models/f2/trailer-implementation-audit.txt`, note 2
- The F1 evidence for the manual migration route cannot tell the change's effect apart on two points: the happy-path session's model equals the member's existing default, and the `compaction.modelThresholds` query still shows the router keys deep-merged from the lower config layer, so only the file comparison and the array settings discriminate. `.omp/team-config/evidence/gate/team-config-reseed-guidance/f1/happy-path.md`, `.omp/team-config/evidence/gate/team-config-reseed-guidance/f1/manual-route.md`. Source: `team-config-reseed-guidance` `.omp/team-config/evidence/gate/team-config-reseed-guidance/f2/trailer-implementation-audit.txt`, Note 1
- No fixture holds an unrelated custom provider in `models.yml`, so a member deleting more than the two router providers while following the manual route would go unnoticed. `team-config/README.md:50`. Source: `team-config-reseed-guidance` `.omp/team-config/evidence/gate/team-config-reseed-guidance/f2/trailer-implementation-audit.txt`, Note 2
- A Verification plan entry splits its identity at every spaced slash, so a requirement whose name contains ` / ` (such as `Audit / logging`) cannot be named and its entry is refused; resolve parts against the known capability and requirement names or document the restriction. `team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs:327`. Source: `verification-plan-sizing` `.omp/team-config/evidence/gate/verification-plan-sizing/f2/wave-1/trailer-implementation-audit.txt`, Note — delimiter ambiguity
- The validator scans requirement and scenario boundaries twice (`validateSpecs` and `specRequirements`) and the test fixture builder a third time, so the boundary rules can drift apart; one shared parse result would remove that. `team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs:66`. Source: `verification-plan-sizing` `.omp/team-config/evidence/gate/verification-plan-sizing/f2/wave-1/trailer-strategic-risk-review.txt`, Note — duplicated spec parsing
- The F1 sizing policy is stated in `SKILL.md`, the schema instructions, the tasks template and this README; the copies agree today, but an edit to one can leave the others contradicting it, so keep `SKILL.md` authoritative and the others short. `team-config/agent/skills/review-work/references/phase-1-qa.md:16`. Source: `verification-plan-sizing` `.omp/team-config/evidence/gate/verification-plan-sizing/f2/wave-1/trailer-strategic-risk-review.txt`, note 1
- The plan-review once check scopes its history "since its first review round", but its example `git log` has no revision range, so a quote from an earlier round can be matched and cost one unnecessary pause. `team-config/agent/skills/review-work/references/standing-answers.md:16`. Source: `goal-run-playbook` `.omp/team-config/evidence/gate/goal-run-playbook/wave-2/implementation-audit-trailer.txt`, note 1
- The standing-answer evidence comes from single RPC sessions, so model variability and interactive or ACP behaviour of a goal run are not established. Interactive and ACP goal runs. Source: `goal-run-playbook` `.omp/team-config/evidence/gate/goal-run-playbook/wave-2/implementation-audit-trailer.txt`, Residual uncertainty
- The proposal still describes once-only eligibility through counts alone, without the historical quote check that design, spec and the delivered instructions add. `openspec/changes/archive/2026-12-04-goal-run-playbook/proposal.md:32`. Source: `goal-run-playbook` `.omp/team-config/evidence/gate/goal-run-playbook/wave-2/strategic-risk-review-trailer.txt`, Note — documentation drift
- No evidence shows what an ACP host does when it auto-resumes a paused goal before delivering "Stop", while `review-work` requires Stop to leave the goal paused; an ACP-specific Stop probe would settle it. `packages/coding-agent/src/goals/runtime.ts:617`. Source: `goal-run-playbook` `.omp/team-config/evidence/gate/goal-run-playbook/wave-2/strategic-risk-review-trailer.txt`, Residual verification risk
- The grandfathering test for Depth `risky` with Mandatory class `none` already in review checks plain validation with a deliberately invalid review digest, so a successful schema-version-3 `--reviewed` admission of such a change is not tested directly; only the existing reviewer-count tests cover it. `team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts:1498`. Source: `tier-sized-pipeline` `.omp/team-config/evidence/tier-sized-pipeline/f2/wave-2-implementation-audit-trailer.md`, note 1
- An empty list or a whitespace-only value in a seed `modelRoles` entry expands to no selector, so the install check accepts that role and every `@role` that refers to it although it names no model. `scripts/team-config-models.ts:86`. Source: `install-model-checks` `.omp/team-config/evidence/gate/install-model-checks/wave-1/implementation-audit-trailer.md`, N1
- Importing `@oh-my-pi/pi-utils` eagerly parses the active agent directory's `.env`, so the installer reads that file before its install check refuses, although the new pin check itself opens no `.env`. `packages/utils/src/env.ts:292`. Source: `install-model-checks` `.omp/team-config/evidence/gate/install-model-checks/wave-1/implementation-audit-trailer.md`, N2
- A refused fix-delta dispatch followed by a counted retry, and a `plan-reviewer` pin that names no effort, have no F1 capture, so step 5's handling of these two combinations is shown only through their parts. `team-config/agent/skills/review-work/references/fix-waves.md:43`. Source: `fix-delta-model-check` `.omp/team-config/evidence/gate/fix-delta-model-check/wave-1/trailer-implementation-audit.md`, N1
- The budget test checks the match-all allowlist through a plain object, so a match-all rule named like an `Object.prototype` member (`constructor`, `toString`) passes the allowlist check unlisted; use `Set.has()` or `Object.hasOwn()` with a prototype-name negative control. `team-config/tests/rule-listing.test.ts:21`, `team-config/tests/rule-listing.test.ts:79`. Source: `lesson-pipeline` `.omp/team-config/evidence/gate/lesson-pipeline/wave-1/trailer-implementation-audit.md`, N1
- `lesson-filing` says only the last tier (rule) costs context in every request, while its tier 3 explains that a loaded `AGENTS.md` does too, so the cost comparison reads inconsistent; qualify it as cross-repository listing cost or drop the sentence. `team-config/agent/rules/lesson-filing.md:13`. Source: `lesson-pipeline` `.omp/team-config/evidence/gate/lesson-pipeline/wave-1/trailer-implementation-audit.md`, N2
- `omp config set` values are not shell-unquoted before the setting's own parsing, so a valid `omp config set computer.enabled 'true'` in shipped Markdown is refused because the quotes reach boolean parsing; unquote command values or document the unquoted form. `scripts/team-config-settings.ts:19`. Source: `app-qa-takeover-setting` `.omp/team-config/evidence/gate/app-qa-takeover-setting/wave-1/implementation-audit-trailer.md`, N1
- The `cfg://` matcher stops at the first non-key character, so `cfg://computer.enabled-typo` is checked as `cfg://computer.enabled` and passes, although the `read` tool's resolution rejects the full path; take the complete URL token before resolving it. `scripts/team-config-settings.ts:20`. Source: `app-qa-takeover-setting` `.omp/team-config/evidence/gate/app-qa-takeover-setting/wave-1/implementation-audit-trailer.md`, N2
- With Screen Recording denied, the `ws-missing` capture could not show that an unfiltered window listing leaks no other app's title, so protection against title-bearing listings rests on the skill text alone; rerun that row with Screen Recording granted. `.omp/team-config/evidence/gate/app-qa-takeover-setting/f1/ws-missing.md`. Source: `app-qa-takeover-setting` `.omp/team-config/evidence/gate/app-qa-takeover-setting/wave-1/implementation-audit-trailer.md`, N3
- `check-skill-text.mjs` copies much of the skill's wording next to full old and new fixtures, so a legitimate instruction change is expensive to verify and tied to one baseline; keep such checkers change-local and never grow them into permanent coverage. `openspec/changes/archive/2026-12-09-app-qa-takeover-setting/check-skill-text.mjs:26`. Source: `app-qa-takeover-setting` `.omp/team-config/evidence/gate/app-qa-takeover-setting/wave-1/strategic-risk-review-trailer.md`, Note — verification duplication
- The checker's `f1` mode accepts any `Verdict:` line, `fail` or empty included, so its success proves the row files' shape, not passing QA; validate the verdict or name the claim as shape only. `openspec/changes/archive/2026-12-09-app-qa-takeover-setting/check-skill-text.mjs:286`. Source: `app-qa-takeover-setting` `.omp/team-config/evidence/gate/app-qa-takeover-setting/wave-1/strategic-risk-review-trailer.md`, Note — verdict presence is not verdict validation
- The host-menu step is proven at text level only and the window-safety rows ran under one macOS permission state, so behaviour across other permission and window layouts is not established. `openspec/changes/archive/2026-12-09-app-qa-takeover-setting/gate.md:8`. Source: `app-qa-takeover-setting` `.omp/team-config/evidence/gate/app-qa-takeover-setting/wave-1/strategic-risk-review-trailer.md`, Note — platform proof remains limited
- No test covers a claim whose cited path holds invalid JSON in one linked worktree and a matching current record in another, so a change that lets the malformed copy refuse the claim (or hides it when no current record matches) would go unnoticed; the precedence is correct today. `team-config/agent/extensions/merge-gate.ts:349`. Source: `merge-gate-fail-closed` `.omp/team-config/evidence/gate/merge-gate-fail-closed/f2/trailer-implementation-audit-wave2.txt`, note 1
- No archive capture combines a declared follow-up destination with a `## Follow-ups taken` entry naming another document, so an archive that also routes the removal to the destination, or deletes a newly appended item while removing the taken one, would go unnoticed; the archive fixtures hold no taken entries (`.omp/team-config/evidence/gate/follow-up-destination/tools/fixture.py:146`). `team-config/agent/commands/opsx-archive.md:176`. Source: `follow-up-destination` `.omp/team-config/evidence/gate/follow-up-destination/f2/trailer-implementation-audit-wave2.txt`, N1
- No propose capture has the user name the follow-up destination, so a proposal that declares the eligible roadmap instead of the user's document (or refuses a user-named document without `## Follow-ups`) would go unnoticed; the archive's new-section fixture supplies that declaration directly. `team-config/agent/commands/opsx-propose.md:127`. Source: `follow-up-destination` `.omp/team-config/evidence/gate/follow-up-destination/f2/trailer-implementation-audit-wave2.txt`, N2
- The installer validates the source files separately from the bytes it then copies, so an edit to the checkout during a deploy can install content no check saw; one validated snapshot for both would close the gap. `scripts/install-team-config.ts:478`. Source: `plan-reviewer-team-agent` `.omp/team-config/evidence/gate/plan-reviewer-team-agent/wave-1/trailer-implementation-audit.txt`, N1
- The RED logs of `plan-reviewer-team-agent` come from uncommitted working trees and no baseline-pass run covers the preserved bundled-agent and plan-mode behaviour, so the evidence does not prove that the committed tests failed first. `.omp/team-config/evidence/gate/plan-reviewer-team-agent/red/`. Source: `plan-reviewer-team-agent` `.omp/team-config/evidence/gate/plan-reviewer-team-agent/wave-1/trailer-implementation-audit.txt`, N2
- The follow-ups fixtures use one reviewer invocation throughout, so a collector that matches a residual blocker to a follow-up by its id alone, across two invocations that both have a B1, would go unnoticed. `team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs:2973`. Source: `gate-record-follow-ups` `.omp/team-config/evidence/gate/gate-record-follow-ups/wave-2/trailer-implementation-audit.txt`, note 1
- The text checker of `gate-record-follow-ups` pins whole instruction texts against design prose, so a harmless rewording fails it; session captures of the behaviour are the better proof. `openspec/changes/archive/2026-12-22-gate-record-follow-ups/qa/check-texts.mjs:50`. Source: `gate-record-follow-ups` `.omp/team-config/evidence/gate/gate-record-follow-ups/wave-2/trailer-strategic-risk-review.txt`, note 1
- The F1 observation says `check-text.ts selftest` is in the GREEN output, which holds only the tests and `check-text.ts check`; the selftest run should be cited separately. `.omp/team-config/evidence/gate/ui-credentials-rule-on-demand/f1/req-on-demand.md:16`. Source: `ui-credentials-rule-on-demand` `.omp/team-config/evidence/gate/ui-credentials-rule-on-demand/f2/trailer-implementation-audit-wave2.txt`, note 4
- A fixture session of the lane-closing proof reports `review-work: RAN` in its Gate proof although it could not confirm the reviewer's model, because the session boundary forbids transcripts; the harness proves the lane rule, not an end-to-end gate completion. `.omp/team-config/evidence/gate/review-pass-closes-lane/fixture/session-boundary.md:1`. Source: `review-pass-closes-lane` `.omp/team-config/evidence/gate/review-pass-closes-lane/wave-1/trailer-implementation-audit.txt`, note 1
- The search limits stand in two rules, `evidence-search-limits` and `app-qa-evidence`, and nothing marks one as the authority, so an edit of one can leave them apart. `team-config/agent/rules/evidence-search-limits.md:6`. Source: `app-qa-evidence-on-demand` `.omp/team-config/evidence/gate/app-qa-evidence-on-demand/wave-3/trailer-implementation-audit.txt`, note 1
- The session checker of `app-qa-evidence-on-demand` accepts a read of part of a rule (`rule://NAME:1-1`, `head`, `sed`) as a read of the rule, so a later use of it could certify a session that never saw the text. `.omp/team-config/evidence/gate/app-qa-evidence-on-demand/harness.ts:184`. Source: `app-qa-evidence-on-demand` `.omp/team-config/evidence/gate/app-qa-evidence-on-demand/wave-3/trailer-implementation-audit.txt`, note 2
- No capture shows the two evidence rules read in the reply after `app-qa-drivers`, as the skill asks, nor flow output kept in a replacement folder; the sessions read everything in one reply and no flow ran. `.omp/team-config/evidence/gate/app-qa-evidence-on-demand/f1/min-regression-taken-folder.md:7`. Source: `app-qa-evidence-on-demand` `.omp/team-config/evidence/gate/app-qa-evidence-on-demand/wave-3/trailer-implementation-audit.txt`, note 3
- `app-qa-drivers` adds stricter search limits for app QA to the ones in the two rules, without saying that the difference is meant. `team-config/agent/rules/app-qa-evidence.md:11`. Source: `app-qa-evidence-on-demand` `.omp/team-config/evidence/gate/app-qa-evidence-on-demand/wave-3/trailer-strategic-risk-review.txt`, note 1
- A design brief sent to OpenDesign carries each requirement's id, title and statement but not its evidence fields, so a requirement resting on an assumption reaches the design tool looking like a researched one (in the happy capture REQ-07 and REQ-12 lost their `[assumption]` marks). `team-config/agent/skills/persona-workshop/references/design-brief-section.md:52`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-implementation-audit-wave4.txt`, N1
- The `alongside` check that the visual-qa skill was loaded matches the read path without checking `is_error`, so a session whose read of that skill failed would still pass. `.omp/team-config/evidence/gate/persona-workshop-skill/check/r4.ts:343`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-implementation-audit-wave4.txt`, N2
- The persona-workshop evidence rests on single observations per scenario and on static checkers, and the live-web run's spill-file cleanup was not inspected, so a flaky session behaviour or a leftover spill file would go unnoticed. `.omp/team-config/evidence/gate/persona-workshop-skill/`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-implementation-audit-wave4.txt`, note 1
- Two baseline rows of the change's task list still prescribe Codex and cloud selection for OpenDesign runs, superseded by rows 4.8-4.9 (omp only), so a reader of the archived plan gets the old behaviour first. `openspec/changes/archive/2026-12-22-persona-workshop-skill/tasks.md:13`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-strategic-risk-review-wave4.txt`, Note — stale task descriptions
- The OpenDesign adapter mixes its operative rules with long verification histories, which buries the rules a session has to follow; keep the rules and their reasons there and move the incident histories into evidence. `team-config/agent/skills/persona-workshop/references/design-tool-adapters.md:41`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-strategic-risk-review-wave4.txt`, Note — instruction weight
- The live-web happy run left spill-file contents and their removal unchecked, so its privacy coverage is synthetic only and the live capture is not to be described as fully privacy-verified. `.omp/team-config/evidence/gate/persona-workshop-skill/f1-fix1j/happy.md:72`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-strategic-risk-review-wave4.txt`, Residual note
- The persona checkers prove narrower properties than the skill's intent: distinct ledger ids do not show distinct personas, and a finding's requirement reference does not show sound reasoning, so a workshop with near-duplicate personas or ungrounded findings still passes. `.omp/team-config/evidence/gate/persona-workshop-skill/check/`. Source: `persona-workshop-skill` `.omp/team-config/evidence/gate/persona-workshop-skill/f2/trailer-strategic-risk-review-wave4.txt`, note 1
- The evidence checker of `committed-evidence-policy` does not check the flag that `qa/facts.sh` prints for a report naming its command and exit code, so a guidance session whose report lacks them would still pass; add a negative fixture for the missing flag. `.omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs:65`. Source: `committed-evidence-policy` `.omp/team-config/evidence/gate/committed-evidence-policy/wave-3/trailer-implementation-audit.md`, note 1
- No session shows that `evidence-discipline` alone, outside `review-work`, makes an agent commit the excerpt and keep the raw output local, so raw captures could still be committed on that path. `team-config/agent/rules/evidence-discipline.md:49`. Source: `committed-evidence-policy` `.omp/team-config/evidence/gate/committed-evidence-policy/wave-3/trailer-implementation-audit.md`, note 2
- `evidence-policy.mjs raw-dir` reads `git worktree list --porcelain` line by line, so it fails in a repository whose path holds a line break; `--porcelain -z` would fix it. The reviewer named quoted paths in general, but quotes, tabs and umlauts work (checked when archiving). `team-config/agent/skills/review-work/scripts/evidence-policy.mjs:109`. Source: `committed-evidence-policy` `.omp/team-config/evidence/gate/committed-evidence-policy/wave-3/trailer-strategic-risk-review.md`, note 1
- The guidance sessions of `committed-evidence-policy` exercise only Phase 1 of `review-work`; use of the rule outside that workflow stays unverified. `.omp/team-config/evidence/gate/committed-evidence-policy/f1/`. Source: `committed-evidence-policy` `.omp/team-config/evidence/gate/committed-evidence-policy/wave-3/trailer-strategic-risk-review.md`, note 2
