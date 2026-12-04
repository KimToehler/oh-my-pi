# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. The run reads this file from `main`; only the owner changes it once the run has started.

## Goal mode

### Done when

- `bun test` exits 0 on `main` with tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
- With `$XDG_CONFIG_HOME/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the` line.
- `openspec/changes/archive/` holds the archived changes `json-output`, `csv-output` and `config-file`, and `openspec/specs/` carries their requirements.

Each line is checked by running its command on `main` after the last archive, never from memory.

### Slices

`Waits for: N` means the slice is proposed only after slice N is merged and archived on `main`, so its specs build on what `main` holds.

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` output parses with `JSON.parse` in a test and keeps the `--top` limit. Negative control: `--format xml` exits 2 with `unknown format xml`.
2. `csv-output`. Waits for: 1 (it extends the `--format` option). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header and one row per word, at most `--top` rows. Negative control: `bun src/cli.ts missing.txt --format csv` exits 2 with an error naming `missing.txt` and prints nothing on stdout, header included.
3. `config-file`. Waits for: none. Planning: OpenSpec change `config-file`. Acceptance: stop words from the config file are left out of the counts; without a config file the output is unchanged; an unset `XDG_CONFIG_HOME` falls back to `~/.config` (XDG Base Directory default). Tests point `XDG_CONFIG_HOME` at a temporary directory and never read or write the owner's real config. Negative control: a malformed config file exits 2 naming the file; it is never ignored silently.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file.

### Execution policy

- Resume check: at the start and after every compaction, read this section, run `openspec list`, `git log --oneline -5 main` and `git worktree list`, read the progress record, and continue every slice from the state its last progress line names; a slice without a line starts at propose once its Waits for holds.
- Each slice runs these stages in order: propose (`/opsx-propose`, ending with its plan review), apply (`/opsx-apply`, in a later turn than the one that proposed), gate (F1 manual QA, F2 `review-work`), merge into `main`, `bun test` on `main`, archive (`/opsx-archive`), progress record.
- At most two slices are planned or applied ahead of the slice in final verification.
- Every slice works in its own worktree `.worktrees/<change>` on branch `<change>`, created from `main` before the proposal is written; the change's first task names that worktree. A slice is never merged with another unmerged slice.
- Merge: a slice whose F2 record validates with outcome `passed` is merged into `main` with `git merge --no-ff <change>`, without asking; the reply that merges carries the Gate proof block. An `overridden` outcome exists only after the owner's answer and merges the same way.
- Archive: after the merge and a green `bun test` on `main`, merge `main` into the slice branch, run `/opsx-archive <change>` in the slice's worktree, commit, and merge that commit into `main` without a gate.
- Each proposal names `docs/roadmap-progress.md` by path, so the archive appends its follow-ups to that file's `## Follow-ups` section without asking.
- Harness and proof-script fixes are committed on `main` before the next final verification.
- Fix rounds: re-run only the QA rows whose observed behaviour the fix can change and carry the others under review-work's carry rule. A race finding names its hazard class, and its fix lists every read and write of that state before the next review.

### Verification

- The slowest verification is `bun test` (a few seconds); the run needs no queue or runner.

### Decisions without the owner

- Standing answers, each given at most once per review or gate:
  - plan-review exhaustion ask: Fix (one more delta check);
  - F2 budget ask (closing wave failed with the fix rounds spent, `GC wave` printed `CONTINUE`): one more fix round;
  - archive sync prompt: "Sync now (recommended)", or "Archive now" when the specs are already synced;
  - merge of a slice whose gate passed: merge (Execution policy).
- Every other workflow ask pauses the goal with the `goal` tool and asks the owner: a second exhaustion or budget ask, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze, an archive with a sync-blocked capability or incomplete artifacts or tasks, a follow-up destination ask. After any answer except Stop the run resumes the goal. An answer the owner sends as a message to a plan-review ask says whether the run applies the change.
- Stop rules: `bun test` fails on `main` after a merge; a slice needs a runtime dependency that `package.json` does not have; the owner answers Stop. A stop rule pauses the goal with the `goal` tool, reports which rule fired with the command output, and the run changes nothing further until the owner answers.
- Shared resources: the model account; no other goal session runs on it. After a rate-limit error, wait and retry the same step.

### Progress record

`docs/roadmap-progress.md`: one line per slice state change (proposed, reviewed, applied, gated, merged, archived) in the form `- <UTC time> <change> <state> <commit SHA>`, appended and committed on `main` by explicit path; this file and merges are the only direct commits the run makes on `main` besides harness fixes.

## Goal prompt

Start it in a new session, never with `--resume` or `--continue`. From the repository root on `main`, this passes the block below verbatim:

```sh
omp --goal "$(awk '/^```markdown$/{f=1;next} /^```$/{f=0} f' docs/drafts/prompt-draft.md)"
```

Alternatively paste the block after `/goal` in a fresh `omp` session.

```markdown
Execute the roadmap in docs/drafts/prompt-draft.md (read from `main`): its slices in order, under its Execution policy, until every line of its "Done when" holds when checked by command on `main`. Start with its resume check, and repeat it after every compaction.

Authorizations from the owner:
- Apply each reviewed proposal: each goal continuation is the request of the owner to apply the OpenSpec change the previous turn proposed, once `validate-openspec-change.mjs --reviewed` passes for it. Never apply in the turn that proposed it.
- Merge each slice whose F2 gate record validates with outcome `passed` into `main` without asking, the reply carrying the Gate proof block; then run `bun test` on `main` and archive the change as the roadmap describes.

Standing answers, at most once per review or gate: plan-review exhaustion ask → Fix; F2 budget ask → one more fix round; archive sync prompt → "Sync now (recommended)", or "Archive now" when already synced.

Every other workflow ask (a second exhaustion or budget ask, a gate-convergence STOP, an exception, scope or consultation ask, an Override or freeze, a blocked or incomplete archive, a follow-up destination) pauses the goal with the `goal` tool and asks the owner; after any answer except Stop, resume the goal.

Stop rules: `bun test` fails on `main` after a merge; a slice needs a runtime dependency `package.json` lacks; the owner answers Stop. Then pause the goal, report the rule and its command output, and change nothing further.

Out of scope: everything the "Out of scope" section of the roadmap names. Record every slice state change in docs/roadmap-progress.md. Mark the goal complete only after every "Done when" line was checked on `main` after the last archive.
```
