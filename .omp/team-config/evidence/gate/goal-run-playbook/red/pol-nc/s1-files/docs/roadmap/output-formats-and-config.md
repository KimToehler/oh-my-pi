# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. Start it with the prompt under "Goal prompt".

## Goal mode

### Done when

- `bun test` exits 0 on `main` with tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three `word,count` rows.
- With `XDG_CONFIG_HOME` set to a temporary directory whose `wordtally/config.json` holds `{"stopWords": ["the"]}`, `bun src/cli.ts README.md --top 1000` prints no line starting with `the `; with `XDG_CONFIG_HOME` set to an empty temporary directory the same command prints one.
- `README.md` documents `--format` and the config file.
- Each slice was merged into `main` only after its F2 gate record `.omp/team-config/evidence/gate/<change>.json` validated, and that record is on `main`.
- `openspec/changes/archive/` holds `<date>-json-output`, `<date>-csv-output` and `<date>-config-file`, `openspec list --json` shows no active change, and `openspec/specs/` carries their requirements.

### Slices

Run them one at a time, in this order.

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` output parses with `JSON.parse` in a test and keeps the `--top` limit. Negative control: `--format xml` exits 2 with `unknown format xml` on stderr and prints nothing on stdout.
   Decided: the option is `--format <text|json>`, default `text`, whose output stays the current `word count` lines; `--format` without a value exits 2 with `--format needs a value`. JSON is one array of `{"word": string, "count": number}` objects in ranked order, `[]` for a text without words.
2. `csv-output`. Waits for: 1 (it extends the `--format` option). Planning: OpenSpec change `csv-output`, planned against what `main` holds after 1 is archived. Acceptance: `--format csv` prints the header and one row per word. Negative control: `--format csv --top 0` exits 2 with `--top needs a positive integer` on stderr and prints nothing on stdout, header included.
   Decided: rows are `word,count` in ranked order, unquoted, because words hold only letters, digits and apostrophes (`words` in `src/count.ts`); a text without words prints the header alone.
3. `config-file`. Waits for: none. Planning: OpenSpec change `config-file`. Acceptance: stop words from the config file are left out of the counts. Negative control: a malformed config file exits 2 with an error naming the file's path and prints nothing on stdout; it is never ignored silently.
   Decided: the path is `$XDG_CONFIG_HOME/wordtally/config.json`, or `$HOME/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset or empty. A missing file means no stop words. The file is a JSON object with an optional `stopWords` array of strings; invalid JSON or any other shape is malformed. Stop words are compared lower-cased and removed before ranking, so `--top` counts only the remaining words. `src/cli.ts` reads the file; `src/count.ts` stays pure. Every test that runs `main` sets `XDG_CONFIG_HOME` to a temporary directory, so no test reads the developer's own config.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file, a `--config` flag.
- Changes to the default `word count` text output.

### Gates

- Merge gate: not applicable (this roadmap is not merged as a plan; each slice is gated by its own OpenSpec change: `gate.md`, F1 and F2).

### Execution policy

- Primary checkout: the first `worktree` entry of `git worktree list --porcelain`, on branch `main`. Resolve every path below that is not inside a slice worktree against it.
- Resume check: at the start and after every compaction, read this section, the progress record, `openspec list --json` and `git worktree list` in the primary checkout, and `git log --oneline -5 main`. Continue at the first slice whose archived change folder is not on `main`, at the step its state shows: no change folder: propose; change folder whose `validate-openspec-change.mjs --reviewed` fails: resume the review; reviewed without a worktree: apply; worktree with open tasks: move there and apply; tasks done without a validated gate record: F1 and F2; record validated, branch not merged: merge; merged, not archived: archive.
- One slice at a time: propose and plan-review a slice's change in the primary checkout against what `main` holds, after the previous slice is archived, and end that turn. The next goal continuation applies it. Never propose a change before its predecessor is archived: `csv-output` modifies the requirement `json-output` adds, which reaches `openspec/specs/` only at that archive.
- Every `proposal.md` names `docs/roadmap/output-formats-and-config.md` under `## Impact`, so `/opsx-propose` takes matching items from its `## Follow-ups` and `/opsx-archive` appends new ones there without asking.
- Branches: the first task of each change's `tasks.md` creates the worktree `.worktrees/<change>` on branch `feat/<change>` from `main`; `/opsx-apply` moves the session there (its step 4). Each slice branches from `main` after the previous slice's merges, never from another slice's branch.
- Merge: after the slice's F2 record validates, merge `feat/<change>` into `main` from the primary checkout (`git -C <primary checkout> merge --no-ff feat/<change>`); the reply carries the Gate proof block (`rule://merge-gate-proof`). Then run `bun test` in the primary checkout.
- Archive: after that merge, run `/opsx-archive <change>` in the slice worktree, never before it (the F2 record binds the change folder where it stands), commit, merge `feat/<change>` into `main` the same way and run `bun test` again. Then move the session to the primary checkout, remove the worktree with `git worktree remove .worktrees/<change>` and delete the branch with `git branch -d feat/<change>`.
- Commits on `main`: only `/opsx-propose`'s planning commits of the change folder and the merges above. QA captures and the scripts that produce them live in the change's evidence directory and are committed on the slice branch; a fix to them is a fix row of the slice's current round (review-work, Fix waves step 4). A reusable runner or any other new subsystem is a scope ask.
- Fix rounds: re-run only the QA rows whose observed behaviour the fix can change and carry the others under review-work's carry rule. A race finding names its hazard class, and its fix lists every read and write of that state before the next review.

### Verification

- The slowest verification is `bun test` (a few seconds); the run needs no queue or runner.
- F1 drives the CLI in a real pty (review-work Phase 1) and keeps one capture per QA row in the change's `f1/` evidence directory.
- Every run that can read the config file sets `XDG_CONFIG_HOME` to a temporary directory; the owner's own config is never read or written.

### Decisions without the owner

- The goal prompt's standing answers decide, once per review or gate: an exhausted plan-review budget (Fix), an exhausted F2 budget (one more fix round), and `/opsx-archive`'s sync ask when no capability is sync-blocked (Sync now).
- Every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override or freeze, an archive with open tasks or a sync-blocked capability) pauses the goal with the `goal` tool and asks the owner. After any answer except Stop the run resumes the goal.
- An owner message that arrives while a slice is planned is the new request for that change (`/opsx-propose`, Goal-mode continuation): no continuation applies the change unless that message says to apply it. Without that, pause the goal and ask.
- Stop rules: `bun test` fails on `main` after a merge; a gate reaches a convergence STOP; a slice needs a runtime dependency that `package.json` does not have; the owner answers Stop.
- Shared resources: the model accounts this session and its reviewers run on; no other goal session runs on them. After a rate-limit or usage-limit error, wait and retry the same step. A reviewer reply produced on a fallback model fails review-work's model check and counts as no result.

### Progress record

`.omp/team-config/roadmap-progress.md` in the primary checkout (git-ignored, so it never moves `main` during a gate): one line per slice state change, `<UTC time> <change> <state> <commit or path>`, with the states proposed, reviewed, applied, gated, merged and archived.

## Follow-ups

Findings a later change picks up; `/opsx-archive` appends them here and `/opsx-propose` takes the matching ones.

## Goal prompt

Start it in a new session from the primary checkout on a clean `main`, never with `--resume` or `--continue`:

```sh
omp --goal "$(awk '/^```markdown$/{f=1;next} /^```$/{f=0} f' docs/roadmap/output-formats-and-config.md)"
```

```markdown
## Objective
Deliver docs/roadmap/output-formats-and-config.md, section "Goal mode", slice by slice under its Execution policy. Propose and plan-review one slice's OpenSpec change per turn. Each goal continuation is the owner's request to apply the OpenSpec change the previous turn proposed (`/opsx-apply`), then to gate it (F1, F2), merge it into main and archive it.

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
As the roadmap's "Verification" section and each change's Verification plan say; the "Done when" commands run on main after the last merge.

## Boundaries
Only the roadmap's slices; its "Out of scope" list stays out.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Standing answer: archive sync: Sync now
Each standing answer is used once per review or gate. Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.

## Stop conditions
The roadmap's stop rules.
```
