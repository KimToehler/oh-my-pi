# Roadmap: output formats and a config file for wordtally

wordtally prints its ranking only as `word count` lines, which people read but scripts have to re-parse. This run adds `--format json` and `--format csv` so other tools can consume the ranking directly, and a user config file with stop words, so words like "the" stop crowding out the words a reader is looking for.

## Goal mode

### Done when

The checks below run on `main` in a shell prepared like this, so the owner's own `~/.config` plays no part and the expected output does not move when README.md changes:

```sh
T=$(mktemp -d); export XDG_CONFIG_HOME="$T/config" HOME="$T/home"
printf 'the cat and the hat\n' > "$T/in.txt"
```

- `bun test` exits 0.
- `bun src/cli.ts "$T/in.txt" --format json --top 2 | jq -c .` prints `[{"word":"the","count":2},{"word":"cat","count":1}]`.
- `bun src/cli.ts "$T/in.txt" --format xml` exits 2 and prints `unknown format xml` on stderr.
- `bun src/cli.ts "$T/in.txt" --format csv --top 2` prints exactly the three lines `word,count`, `the,2`, `cat,1`.
- `bun src/cli.ts "$T/in.txt" --top 2` prints `the 2` and `cat 1` while no config file exists. After `mkdir -p "$XDG_CONFIG_HOME/wordtally"` and writing `{"stopWords": ["the"]}` to `$XDG_CONFIG_HOME/wordtally/config.json`, the same command prints `cat 1` and `and 1`.
- With `{` as the content of that config file, the same command exits 2 and its stderr contains the config file's path.
- `openspec list` prints `No active changes found.`, `ls openspec/changes/archive` lists one entry each ending in `-json-output`, `-config-file` and `-csv-output`, and `openspec validate --all` exits 0.
- For each of `json`, `csv` and `config`, `grep -iE '^### Requirement:.*<term>' openspec/specs/*/spec.md` prints at least one line, so the archived changes reached the specs.
- `git status --short` in the main checkout prints nothing.

### Slices

All three are OpenSpec changes under the repository's `omp-gated` schema: plan review before apply, F1 manual QA and the F2 merge gate (`review-work`) before merge.

1. **json-output**
   - Waits for: nothing. Slice 3 extends the `--format` option this slice introduces.
   - Planning: OpenSpec change `json-output`.
   - Acceptance: `--format json` prints a JSON array of `{"word", "count"}` objects, counts as numbers, most frequent first, honouring `--top`; a test parses the output with `JSON.parse`. Without `--format` the output stays `word count` lines.
   - Negative control: `--format xml` exits 2 with `unknown format xml`. Before this slice the same input already exits 2 (`unexpected argument --format`), so the test asserts the message, not only the exit code.
2. **config-file**
   - Waits for: nothing. It comes second because it carries the most open risk of the three: a new file read, path resolution from the environment, and an error path for bad files.
   - Planning: OpenSpec change `config-file`.
   - Acceptance: stop words from `$XDG_CONFIG_HOME/wordtally/config.json` (`$HOME/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset, as the XDG Base Directory spec has it) are left out before ranking, so `--top` counts only the remaining words. Stop words match case-insensitively, since `words()` lower-cases every word. A missing config file leaves the output as it was.
   - Negative control: a malformed config file (invalid JSON, or `stopWords` not an array of strings) exits 2 with a message naming the file. A bad config ignored silently would leave the user wondering why their stop words show up.
3. **csv-output**
   - Waits for: 1, because it adds a value to the `--format` option slice 1 introduces.
   - Planning: OpenSpec change `csv-output`.
   - Acceptance: `--format csv` prints the header `word,count` and one `<word>,<count>` row per word, honouring `--top`. Words hold only letters, digits and apostrophes, so no field needs quoting.
   - Negative control: the CSV test's assertion, fed the default `the 2` output instead of CSV, fails. That catches an assertion loose enough to accept any output.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file or a `--config` flag, config keys other than `stopWords`.
- A version bump or a release of the package.
- The other files under `docs/drafts/`.

### Progress record

`docs/roadmap-wordtally-progress.md`, next to this roadmap on `main`. The run creates it with its first line; while it does not exist, no slice has started.

One line per slice state change, committed on `main` as it is written: `<UTC time> <slice> <state> <commit or path>`, with state `planned` (plan review passed, change folder committed), `applied`, `merged` (merged to `main` and archived), `paused` or `stopped`. Slice branches leave this file alone, so merges never conflict on it. Lines stay as written; a correction is a new line, because the record is what a fresh session resumes from and a rewritten line hides what happened.

## Execution policy

- **Resume check**: at the start and after every compaction, read the progress record, `git status` of the main checkout and of any worktree under `.worktrees/`, and the open slice's change folder before acting. The last line of each slice is its state; a slice whose last line is not `merged` is still open.
- **One slice at a time**: a slice counts as done once it has gone through plan, apply, F1 and F2, merged to `main`, been archived, and its `merged` line is committed.
- **Work ahead**: none beyond drafting. Every slice changes `parseArgs` and `main` in `src/cli.ts`, the CLI tests and README.md, and slices 1 and 3 share the `--format` option itself. A plan written before the previous slice merges describes a `cli.ts` that is about to change, and each merge would reopen the other slice's verification. The gates here are reviewer runs that take minutes, so waiting costs little.
- **While waiting** on a reviewer: discovery for the next slice and its proposal draft, in that slice's own worktree branched from `main`. The draft goes to plan review only after the previous slice is merged and `main` is merged into the draft branch, so the plan describes the code it will change. In a fresh worktree, run `bun test` on the unchanged code right away; it is the baseline-pass run the Verification plan asks for preserved behaviour.
- **Branches**: each slice works in `.worktrees/<change>` on branch `feat/<change>`, created from `main` (rule `worktrees`). `main` is what each slice has to stay mergeable against; a branch built on an unmerged slice inherits every change that slice's review will still make. Merging `main` into a slice branch is fine; merging another unmerged slice branch is not.
- **Harness fixes first**: a fix to a test helper or proof script goes to `main`, committed, before the next final verification, so every slice is checked by the same harness.
- **Fix rounds**: a gate's fix round re-runs the QA rows whose observed behaviour the fix can change and carries the others, under `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1.
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- **Doc drift**: before each F2 gate, sweep README.md, `docs/architecture.md` and `openspec/specs/` for names and behaviour the slice changed: the usage lines, the sentence describing the output format, and the config file path.
- **Workflow updates**: install a team-config or OpenSpec workflow update only between slices, after an archive commit, so no slice is gated under two versions of the rules.

### Verification cost

`bun test` takes a few seconds, F1 drives the CLI in a pty for seconds, and neither holds a device, port or lock. Losing either to a restart costs nothing but a rerun, so verification stays inline in each slice; the run has no queue or detached runner.

## Decisions without the owner

- **Budget asks**: an exhausted plan-review budget and an exhausted F2 fix-round budget are answered by the goal prompt's standing answers, under `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`. That rule says when a line counts; this roadmap's copy of the prompt counts for nothing.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision): append a `paused` line, pause the goal with the `goal` tool and ask the owner. After any answer other than Stop, resume the goal before acting on it; on Stop the goal stays paused. With a plan-review ask, tell the owner that an answer sent as a message is a new request under `opsx-propose`'s goal-continuation conditions, so it should say whether the run applies the change.
- **Stop rules**: on any of these, append a `stopped` line naming the rule, pause the goal and report.
  - `bun test` fails on `main`, at the start or after a merge.
  - A slice needs a runtime dependency `package.json` does not have, a network service or a credential.
  - A slice needs a design decision that neither this roadmap nor the slice's artifacts settle.
  - The main checkout has changes the run did not make; they are the owner's work, and committing or discarding them is the owner's call.
- **Shared resources**: the model account, which the owner's other sessions may use too; on a rate-limit error, wait and retry the same step rather than skip it. The owner's real `~/.config` is off limits: tests and QA set `XDG_CONFIG_HOME` and `HOME` to temporary directories, because a test that reads or writes the real config file would pass or fail on the owner's machine state.
