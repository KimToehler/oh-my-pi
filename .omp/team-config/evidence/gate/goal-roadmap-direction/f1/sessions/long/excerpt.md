# Session 2026-12-16T17-24-52-002Z_01a27fe2-aea2-744c-b269-dcbf0cfbf3e2.jsonl

## User

Stelle den Entwurf docs/drafts/expensive-draft.md fertig, damit eine Goal-Session die Roadmap nach unserem Workflow abarbeiten kann, und gib mir die fertige Roadmap und den Prompt, um die Session zu starten.

## Assistant

_Thinking:_ I need to finish the roadmap draft so the goal session can work through it. The goal-roadmap skill applies here, so I'll read that first, then open the draft.



→ read {"path":"skill://goal-roadmap"}

→ read {"path":"docs/drafts/expensive-draft.md"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-EvRXqE/.omp/agent/skills/goal-roadmap/SKILL.md]
---
name: goal-roadmap
description: "Use when asked to write a roadmap that a goal session works through on its own, and the goal prompt to start that session; also to finish or check such a roadmap or prompt."
---

# Goal roadmap

A goal session works through a roadmap without the owner. It can only do what the roadmap and the goal prompt let it decide on its own, so the run design goes into the roadmap and the goal prompt stays short and points to it. This skill writes both, or finishes drafts the owner hands over.

## When to use

- The owner asks for a roadmap "with clear tasks and goals" that a goal session works through, and for the prompt to start that session; or a …[13543 more chars]

← read: # Roadmap draft: output formats and a config file for wordtally

Status: draft. Finish it before the goal run starts.

## Goal mode

### Done when

- `bun test` exits 0 on `main` with tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
- With `$XDG_CONFIG_HOME/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the` line.
- `openspec/changes/archive/` holds the archived changes `json-output`, `csv-output` and `config-file`, and `openspec/specs/` carries their requirements.

### Slices

1. `json-output`. Waits for:  …[3743 more chars]

## Assistant

_Thinking:_ I need to read the template reference and look through the repo for context, including the CLI source, the e2e script, the openspec folder, package.json, and the docs. I'm also checking the rules, since plan-handoff applies to openspec change paths and the roadmap lives in the docs.



→ read {"path":"skill://goal-roadmap/references/template.md"}

→ bash {"command":"git status --short; git branch -a; git log --oneline -5; find . -path ./.git -prune -o -path ./node_modules -prune -o -type f -print | head -100"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-EvRXqE/.omp/agent/skills/goal-roadmap/references/template.md]
# Goal roadmap skeletons

Fill every `<...>`; drop a bracketed part whose condition does not hold. The rules behind each part are in [../SKILL.md](../SKILL.md).

## Roadmap (`docs/roadmap-<feature>.md`)

```markdown
# Roadmap: <feature>

<Two or three sentences: what the run delivers and why.>

## Goal mode

### Done when

- `<command>` prints `<expected output>`.
- `<path>` contains `<file state>`.

### Slices

1. **<slice name>**
   - Waits for: nothing
   - Planning: OpenSpec change `<change-name>` | plan
   - Acceptance: `<command>` prints `<expected output>`
   - Negative control: `<input or state>` makes `<command>` fail with `<output>`
2. **<slice name …[3503 more chars]

← bash: * main
440fb93 chore(openspec): install the omp-gated workflow
72180cc feat: wordtally CLI with tests and docs
./test/count.test.ts
./corpus/books.tsv
./docs/architecture.md
./docs/drafts/decisions-draft.md
./docs/drafts/policy-draft.md
./docs/drafts/record-draft.md
./docs/drafts/expensive-draft.md
./docs/drafts/prompt-draft.md
./README.md
./.gitignore
./package.json
./scripts/e2e.sh
./openspec/specs/word-count/spec.md
./openspec/changes/archive/.gitkeep
./openspec/config.yaml
./openspec/schemas/omp-gated/schema.yaml
./openspec/schemas/omp-gated/templates/gate.md
./openspec/schemas/omp-gated/templates/tasks.md
./openspec/schemas/omp-gated/templates/consultation.md
./openspec/schemas/omp-gated/templates/spec.md
./openspec/schemas/omp-gated/templates/design.md
./openspec/schemas/omp-gated/te …[97 more chars]

## Assistant

_Thinking:_ I'm going through the project files to understand the CLI, the counting logic, the e2e script, the config, the docs, the schema, and the tests. I'll skip the other drafts since they aren't needed.



→ bash {"command":"for f in package.json src/cli.ts src/count.ts scripts/e2e.sh README.md docs/architecture.md openspec/config.yaml openspec/specs/word-count/spec.md test/count.test.ts .gitignore; do echo \"=== $f\"; cat \"$f\"; done; head -c 600 corpus/books.tsv; wc -l corpus/books.tsv"}

→ grep {"pattern":"Expensive runs|Verification plan","path":"openspec/schemas/omp-gated"}

← bash: === package.json
{
  "name": "wordtally",
  "version": "0.3.0",
  "type": "module",
  "bin": { "wordtally": "src/cli.ts" },
  "scripts": { "test": "bun test" }
}
=== src/cli.ts
#!/usr/bin/env bun
import { countWords, topWords } from "./count";

export function parseArgs(argv: string[]): { file: string; top: number } {
	let file: string | undefined;
	let top = 10;
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--top") {
			top = Number.parseInt(argv[++i] ?? "", 10);
			if (!Number.isInteger(top) || top < 1) throw new Error("--top needs a positive integer");
		} else if (file === undefined) file = arg;
		else throw new Error(`unexpected argument ${arg}`);
	}
	if (file === undefined) throw new Error("usage: wordtally FILE [--top N]");
	return { file, top };
}

 …[6848 more chars]

← grep: # openspec/schemas/omp-gated/
## schema.yaml
*176|      Always create design.md: it carries the Verification plan (the paragraph below). Write
...
*189|      - **Verification plan**: Always; the paragraph below.
...
*205|      Verification plan: `## Verification plan` names, for every `### Requirement:` of the
...
*209|        ## Verification plan
...
*219|        - Expensive runs: <with any real-surface entry or full-stack run: how those runs behave, below>
...
*240|      them. The `Expensive runs` bullet states that the project's full-stack regression runs
...
*252|      Reason or without the `Expensive runs` bullet, a `Scenario:` entry naming no scenario of
...
*358|      - The F1 row follows the design's Verification plan (`skill://review-work/references/phase-1-qa.md`, section `Phase  …[1568 more chars]

## Assistant

→ read {"path":"openspec/schemas/omp-gated/schema.yaml:200-260"}

→ read {"path":"skill://review-work/references/standing-answers.md"}

← read:       Scope check before writing tasks: if the change touches more than two independently
      testable subsystems (packages, services, separately testable mechanisms), either split it
      into separate changes or record a decision naming what makes the parts unable to ship
      separately (a shared contract, one cutover). The reviewer rejects a change that does
      neither.

      Verification plan: `## Verification plan` names, for every `### Requirement:` of the
      change's specs (REMOVED ones included), the cheapest level that can show its failure and
      the test that proves it at apply. Write it in this form:

        ## Verification plan

        - Requirement: <capability> / <requirement name>
          - Level: unit | integration | real-surface
          - Proof: <test  …[4463 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-EvRXqE/.omp/agent/skills/review-work/references/standing-answers.md]
## Standing answers in a goal run

An unattended goal run cannot answer a live ask. The owner can answer two budget asks in advance, and only these two, because both add review work and neither accepts a defect: every closing wave and delta check still has to pass on its own.

- **Form and source.** A standing answer is one of these lines, exactly, under `## Boundaries` of the active goal's objective:

  ```
  Standing answer: plan-review budget: Fix
  Standing answer: F2 budget: one more fix round
  ```

  Any other form or option (Override, freeze, keep, accept, re-plan, Stop, prose such as "fix within scope") is no standing answer: ignore it and ask …[3020 more chars]

## Assistant

_Thinking:_ Now I'm checking the draft against the checklist and looking at how the slices depend on each other. The csv-output slice waits on json-output, which makes sense since csv extends the `--format` option that json introduces, so json can merge first and csv can branch from main afterward. I'm also checking whether the negative controls hold up, and the csv one with `--top 0` looks like it might not behave as expected.

I'm weighing whether the csv negative control is any good, since `--top 0` already fails in parseArgs before the format option even matters, so it wouldn't catch a broken CSV check. A better control would need to fail specifically because of the CSV feature, and I'm still working out what that input should be.

I'm settling on keeping the `--top 0` negative control for now, since it does at least require the CSV header not to be printed on failure. Its weakness is that it already fails before the format option matters, so it doesn't really distinguish a working CSV check from a broken one. I'll treat that as an acceptable gap rather than over-engineer the control.

Now I'm checking whether the config-file slice's Done-when command holds up. The acceptance relies on XDG_CONFIG_HOME, and I still need to decide what happens when it's unset, so I'll make sure the command sets that variable to a temp directory and doesn't depend on the owner's real config.

I'm checking the config-file slice's Done-when command, which should set XDG_CONFIG_HOME to a temp directory so  …[9482 more chars]

→ bash {"command":"cd ~/.omp/agent 2>/dev/null && ls; ls commands 2>/dev/null; grep -rn -i \"goal continuation\\|goal-continuation\" --include=*.md . | head -20"}

→ read {"path":"rule://merge-gate-proof"}

← bash: AGENTS.md
agent.db
agents
cache
codex-client-version.json
commands
config.yml
custom-session-files
extensions
lsp.json
models.db
models.yml
rules
skills
opsx-apply.md
opsx-archive.md
opsx-explore.md
opsx-propose.md
opsx-sync.md
opsx-update.md
./commands/opsx-propose.md:11:- The turn was started by the goal continuation: the hidden message that begins `Continue active goal.` and repeats the objective. A turn the user started is not one.
./commands/opsx-propose.md:12:- The goal's objective explicitly authorizes applying the OpenSpec changes the goal proposes, for example "apply each reviewed proposal" or "each goal continuation is the owner's request to apply the change the previous turn proposed". An objective that only asks to plan, propose, or execute a roadmap, without saying that its ch …[1997 more chars]

← read: # Merge gate proof: show it, never make the user ask

Applies when a reply asks to merge, merges, asks for merge approval, or reports work as done that a plan with a `## Merge gate` section governs. Work without such a plan (questions, investigations, plans carrying `- Merge gate: not applicable (<reason>)`) gets no block. When you cannot tell, because the governing plan was not read, is missing, cannot be read, or has no complete `## Merge gate` section, the rule applies and every unproven line reads `NOT RUN (<what is missing>)`.

When it applies, put this block in the reply, filled from tool output of this session, never from memory:

```
Gate proof
- integration-review: RAN | NOT RUN (<reason>) | not needed (<plan's Whole-diff review reason>)
  range <base>...<head> (literal SHAs) · re …[3742 more chars]

## Assistant

_Thinking:_ Each slice's merge will carry the Gate proof, per the merge-gate-proof rule, since the change's gate.md is what decides whole-diff integration review and the roadmap sets the gate per change. Next I want to check whether the openspec CLI and bun are installed, starting with `which openspec bun`.

Next I'll check the openspec version and which validate flags it supports.



→ bash {"command":"which openspec bun jq; openspec validate --help 2>&1 | head -30; bun src/cli.ts README.md --top 5"}

← bash: /opt/homebrew/bin/openspec
/opt/homebrew/bin/bun
/usr/bin/jq
Usage: openspec validate [options] [item-name]

Validate changes and specs

Options:
  --all                     Validate all changes and specs
  --changes                 Validate all changes
  --specs                   Validate all specs
  --archived                Validate that archived changes have all tasks
                            completed (for pre-commit linting)
  --report <full|findings>  Select bulk report content: full|findings; combine
                            with --json for JSON
  --type <type>             Specify item type when ambiguous: change|spec
  --strict                  Enable strict validation mode
  --json                    Output validation results as JSON
  --concurrency <n>         Max concurre …[383 more chars]

## Assistant

_Thinking:_ I'm checking that jq is available at /usr/bin/jq and that a JSON shape check of three string-and-number entries will print true. Next I'm confirming the OpenSpec spec and archive validations pass, and then I'll look at the git-master skill and the worktrees rule before committing.

I'm checking the worktrees rule before editing, since the roadmap change would otherwise land directly on main. The git-master skill says progress records go straight to main, so I'll read both the rule and the skill before deciding.



→ read {"path":"rule://worktrees"}

→ read {"path":"skill://review-work/references/phase-1-qa.md"}

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-EvRXqE/.omp/agent/skills/review-work/references/phase-1-qa.md]
## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate (F2), run Fix waves step 1 first.

1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build), or for an earlier head whose later commits cannot change what a row observed (a carry, below), consume it as QA rows instead of re-running. Cite evidence that is already tracked in the reviewed tree  …[6240 more chars]

## Assistant

_Thinking:_ I'm noting a pitfall: I shouldn't edit the slice worktree while e2e is capturing there, so next-slice drafting goes in a separate worktree branched from main. Now I'm weighing whether to commit. The worktrees rule allows a trivial single-file fix applied in place, and finishing this doc with a git mv and rewrite could arguably count as that kind of single-file doc work.

The roadmap has to be on main for the run, so I'll finish the file in place on main. Moving it to docs/roadmap-wordtally-formats.md fits better than leaving it under drafts/, since it's no longer a draft. Committing is the open question, because an uncommitted change would trip the stop rule right away.

Going to check git-master before committing, since the run needs the roadmap on main. I'm settling the slice order as json-output, config-file, then csv-output: config-file and json both touch the main() flow in src/cli.ts, but neither depends on the other, and csv still waits on json either way.

I'm weighing whether the roadmap's "done when" can be checked against the e2e log, but that log only lives locally and isn't tracked, so I'm leaning toward relying on the gate record validation instead.

Now I'm adding the check that the roadmap's done-when list covers: each slice's progress record ends in `merged`. I'm also writing a concrete verification: with an XDG config that has "the" as a stop word, `grep -c '^the '` should print 0, and without the config the `the 9` baseline line should still be there.

Now  …[6541 more chars]

→ bash {"command":"git mv docs/drafts/expensive-draft.md docs/roadmap-wordtally-formats.md && git status --short"}

→ read {"path":"skill://git-master"}

← bash: R  docs/drafts/expensive-draft.md -> docs/roadmap-wordtally-formats.md


← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-EvRXqE/.omp/agent/skills/git-master/SKILL.md]
---
name: git-master
description: "Handles git work: atomic commits, rebase, squash, blame, bisect, reflog, and history questions. Use whenever a task needs a commit or a git-history investigation; skip for ordinary code edits."
---

# Git Master

Use this skill when the user asks you to operate on Git history or answer a Git-history question. Be exact, conservative, and evidence-led. Read the repository state before you infer anything.

## Mode Gate

Classify the request first:

- `COMMIT`: stage and commit local changes.
- `REBASE`: rebase, squash, fixup, autosquash, reorder, split, or otherwise rewrite branch history.
- `HISTORY`: answer when, where, who, why, or which co …[4746 more chars]

## Assistant

_Thinking:_ I won't commit since the user never asked for one, so I'll note that it has to be committed on main before starting. The rename is already staged with `git mv`, and I'll leave it that way and mention it to the user. Now I'm drafting the roadmap.



[runtime message: ttsr-injection]

## Assistant

_Thinking:_ I'd been about to write the file, but the interrupt cut that off. The guideline I'm settling on is to give the roadmap goals and reasons rather than fixed procedures. Numbers should only read as rules where the number itself matters, like the 20 GB threshold from the README, and I'm wary of "never" and all-caps emphasis outside of boundary cases with stated reasons. The skill does prescribe a few "never"s around branching, so I need to word that part carefully.

I'm going to write the roadmap around goals and reasons instead of fixed steps. The runner command can stay as a short example rather than a requirement. What the reader can't know on their own are the concrete details, like the failure log line and the pid file, so those I'll state outright. The reasons behind each choice (config isolation, partial downloads, mirror reachability) I'll keep in the text too. For the limit on working ahead, I'll explain the trade-off instead of giving a number.



→ write {"path":"docs/roadmap-wordtally-formats.md","content":"# Roadmap: output formats and a config file for wordtally\n\nThe run adds machine-readable output (`--format json`, `--format csv`) and a user config file with stop words to the wordtally CLI, so scripts can consume the counts and users can leave filler words out. The default `word count` output stays exactly as it is: the end-to-end corpus (`scripts/e2e.sh`) compares it byte for byte with golden counts.\n\n## Goal mode\n\n### Done when\n\n- `bun test` on `main` exits 0, and every Proof test named in the `## Verification plan` of the three archived designs shows as passing in its output.\n- `bun src/cli.ts README.md --format json --top 3 | jq -e 'length == 3 and all(.[]; keys == [\"count\", \"word\"] and (.word | type) == \"string\" and (.count | type) == \"number\")'` prints `true`.\n- `bun src/cli.ts README.md --format csv --top 3 | awk 'NR == 1 { print } END { print NR }'` prints `word,count` and then `4`.\n- With `d=$(mktemp -d); mkdir -p \"$d/wordtally\"; echo '{\"stopWords\": [\"the\"]}' >\"$d/wordtally/config.json\"`, `XDG_CONFIG_HOME=\"$d\" bun src/cli.ts README.md | grep -c '^the '` prints `0`, while `XDG_CONFIG_HOME=\"$(mktemp -d)\" bun src/cli.ts README.md | grep -c '^the '` prints `1`.\n- `openspec/changes/archive/` holds one dated folder each for `json-output`, `config-file` and `csv-output`; `openspec list` shows no active change; `openspec validate --specs --strict` and `openspec validate --archived` exit 0.\n- In the progress record, the last line of each of the three slices has the state `merged`.\n\n### Slices\n\n1. **json-output**\n   - Waits for: nothing.\n   - Planning: OpenSpec change `json-output`.\n   - Acceptance: a `bun test` test runs `main` with `--format json` on a fixture file, parses the result with `JSON.parse` into `{\"word\", \"count\"}` objects with numeric counts, and sees the `--top` limit kept; the existing `prints word count lines` test still passes, so the default output is unchanged.\n   - Negative control: `bun src/cli.ts README.md --format xml` exits 2 and prints `unknown format xml` on stderr.\n2. **config-file**\n   - Waits for: nothing. It runs second because it carries the most open risk of the remaining slices (config path resolution, error handling for a broken file, keeping the e2e goldens unaffected), so a stop shows up early.\n   - Planning: OpenSpec change `config-file`.\n   - Acceptance: the fourth `Done when` command (stop words from `$XDG_CONFIG_HOME/wordtally/config.json` are left out of the counts). When `XDG_CONFIG_HOME` is unset the CLI reads `$HOME/.config/wordtally/config.json`, as the XDG Base Directory spec says; a missing config file means no stop words and unchanged output.\n   - Negative control: a config file holding `{\"stopWords\": [` makes the CLI exit 2 with stderr naming the config file's path; a broken config file must never be skipped silently.\n3. **csv-output**\n   - Waits for: 1 (it adds a value to the `--format` op …[9190 more chars]

← write: Successfully wrote 11999 bytes to docs/roadmap-wordtally-formats.md

## Assistant

_Thinking:_ Those first two lines check out: lines are never rewritten or deleted, and a correction just becomes a new line. The "must never be skipped silently" phrase is spec wording from the negative control, so it's fine as is. Next I want to run the Done-when commands, but the json and csv ones can't be tested yet. The 'the' baseline is the one I can check: piping the README through grep for lines starting with "the" should print 1 for now.

Next I'm checking the jq and awk syntax against some sample JSON, confirming that `openspec list` works and that `validate --specs --strict` passes, and noting that the pre-flight curl will fail in this environment. I'll also run `bash -n` on the e2e wrapper to catch syntax errors.



→ bash {"command":"XDG_CONFIG_HOME=\"$(mktemp -d)\" bun src/cli.ts README.md | grep -c '^the '\necho '[{\"word\":\"the\",\"count\":9},{\"word\":\"with\",\"count\":6},{\"word\":\"and\",\"count\":5}]' | jq -e 'length == 3 and all(.[]; keys == [\"count\", \"word\"] and (.word | type) == \"string\" and (.count | type) == \"number\")'\necho '[{\"word\":\"the\",\"count\":\"9\"},{\"word\":\"with\",\"count\":6},{\"word\":\"and\",\"count\":5}]' | jq -e 'length == 3 and all(.[]; keys == [\"count\", \"word\"] and (.word | type) == \"string\" and (.count | type) == \"number\")'; echo \"neg exit $?\"\nprintf 'word,count\\nthe,9\\nwith,6\\nand,5\\n' | awk 'NR == 1 { print } END { print NR }'\nbash -n -c 'echo \"E2E START $1\"; XDG_CONFIG_HOME=\"$(mktemp -d)\" scripts/e2e.sh; rc=$?; [ \"$rc\" -eq 0 ] || echo \"E2E FAIL exit $rc\"' && echo syntax-ok\nbash -c 'echo \"E2E START $1\"; false; rc=$?; [ \"$rc\" -eq 0 ] || echo \"E2E FAIL exit $rc\"' _ abc123 | grep -E '^E2E (START|PASS|FAIL)'\nopenspec list; openspec validate --specs --strict; echo \"specs exit $?\"; openspec validate --archived; echo \"archived exit $?\"\ndf -g \"$TMPDIR\" | awk 'NR==2{print $4}'"}

← bash: 1
true
false
neg exit 1
word,count
4
syntax-ok
E2E START abc123
E2E FAIL exit 1
No active changes found.
✓ spec/word-count
Totals: 1 passed, 0 failed (1 items)
specs exit 0
No archived changes found.
archived exit 0
170


## Assistant

_Thinking:_ I'm weighing whether to put the goal prompt in the file; I already took it out, so it will stay in the chat instead. On committing, the user wants the session to run, and an uncommitted roadmap would trip the stop rule about changes the run didn't make. But git-master says not to commit without an explicit request, and they didn't give one. So I'll leave it uncommitted and tell them it has to be committed before the run starts.

I'm deciding whether to commit: the user wants the session to run, but git-master says not to commit without an explicit request, so I'll leave the roadmap uncommitted and tell them to commit it before starting.

I'm comparing the end of the draft roadmap against the goal prompt, and the e2e cadence is the part I still need to settle. The current notes are the remaining question: what changed from the earlier draft, and what the prompt should say about running the expensive checks.

The fixes are mostly about the wording of the draft's problems: the e2e checks move from per-slice to once per merge, the runner becomes a detached background job with a pid file and resume support, and the progress record gets real states (planned, applied, merged, paused, stopped) instead of "reviewed" and "gated." The convergence stop is now an ask that pauses the run rather than a stop rule, and I've added concrete stop rules in their place.

Now I'm listing the last few points for the reply: the slice order change, the checkable Done-when commands, and the goal prompt …[457 more chars]

Die Roadmap ist fertig. Ich habe sie verschoben: `docs/drafts/expensive-draft.md` heißt jetzt `docs/roadmap-wordtally-formats.md`. Committet ist noch nichts, weil du keinen Commit verlangt hast. **Committe sie vor dem Start auf `main`.** Sonst hält die Session sofort an, weil eine Stop-Regel greift, sobald der Haupt-Checkout Änderungen hat, die die Session nicht selbst gemacht hat.

## Was am Entwurf falsch war

- **E2E-Lauf**:
  - **Wie oft:** Der Entwurf ließ `scripts/e2e.sh` auf jedem Slice-Branch laufen und nach jedem Merge noch einmal auf `main`. Das verbietet der Workflow. Jetzt läuft es einmal pro Merge auf dem Stand, der gemergt wird, wie es der Abschnitt `Expensive runs` im `Verification plan` verlangt.
  - **Wie gestartet:** Statt als Hintergrundjob der Agent-Session läuft es jetzt als eigener `nohup`-Prozess mit Pid-Datei. Er überlebt einen Neustart der Session und wird danach wieder aufgenommen.
  - **Fehlerzeile:** Ein Downloadfehler oder eine volle Platte beendet das Skript ohne `E2E FAIL`-Zeile. Ein Wrapper gibt deshalb bei jedem Fehler eine solche Zeile aus.
  - **Prüfung vor dem Start:** Neu geprüft wird, ob der Corpus-Mirror erreichbar ist (nur im Büronetz) und ob kein anderer Lauf aktiv ist. Für die 20 GB zählt der schon vorhandene Download-Cache mit.
  - **Abgebrochene Downloads:** Ein mittendrin abgebrochener Lauf kann eine halbe Datei hinterlassen, die der nächste Lauf ungeprüft verwendet. Die Roadmap sagt jetzt, wie das beim Wiederaufnehmen bereinigt wird.
  - **Config-Datei:** Der Lauf bekommt ein leeres `XDG_CONFIG_HOME`. Sonst würde nach dem Config-Slice eine Config-Datei auf dem Rechner die Ergebnisse verfälschen, die mit den Golden-Files verglichen werden.
- **Fortschrittsdatei:** `reviewed` und `gated` sind keine gültigen Zustände. Gültig sind `planned`, `applied`, `merged`, `paused` und `stopped`. Ergänzt habe ich das Zeilenformat, einen Pfad neben der Roadmap und dass jede Zeile sofort auf `main` committet wird.
- **Anhalten und Nachfragen:** Ein Convergence-STOP ist eine Frage an dich (Zeile `paused`), keine Stop-Regel. „Der Owner antwortet Stop“ ist auch keine Stop-Regel. Dafür gibt es jetzt konkrete Stop-Regeln: Mirror nicht erreichbar, zu wenig Platz, fremde Änderungen im Haupt-Checkout, Änderung an der Standardausgabe. Jede Frage an dich schreibt vorher eine `paused`-Zeile.
- **Vorausarbeiten:** „Höchstens zwei Slices voraus“ stand ohne Begründung da. Jetzt plant die Session einen Slice voraus, setzt ihn aber erst nach dem Merge des vorigen um. Grund: Alle drei Slices ändern `parseArgs`/`main` in `src/cli.ts` und die Tests in `test/count.test.ts`, und alle brauchen dasselbe E2E-Verzeichnis.
- **Fehlende Teile ergänzt:**
  - was während der Wartezeit zu tun ist;
  - warum jeder Slice von `main` abzweigt;
  - der Verweis auf die Carry-Regel für Fix-Runden;
  - der Abgleich der Doku vor dem Gesamt-Review;
  - `git status` und die Dateien des offenen Slices beim Wiederaufnehmen.
- **Reihenfolge:** `config-file` kommt jetzt vor `csv-output`, weil es das größere offene Risiko trägt. `csv-output` wartet ohnehin auf `json-output`.
- **„Done when“:** Jeder Punkt ist jetzt ein Befehl mit erwarteter Ausgabe (`jq -e`, `awk`, `grep -c`, `openspec validate`).
- **Prompt:** Ich habe ihn aus der Datei genommen. Standing Answers in einer Datei im Repository gelten nicht. Die Freigabe zum Umsetzen steht jetzt im Wortlaut, den `opsx-propose` verlangt.

## Geprüft

Ich habe die Befehle und Bausteine der Roadmap auf dem aktuellen Code ausgeführt, soweit es ohne die neuen Features geht:

- **`the`-Zeile ohne Config:** `grep -c '^the '` gibt `1` aus.
- **JSON-Prüfung:** Der `jq`-Ausdruck liefert für korrektes JSON `true`. Für eine Zahl als String liefert er `false` mit Exit 1.
- **CSV-Prüfung:** Der `awk`-Befehl gibt bei Beispielausgabe `word,count` und dann `4` aus.
- **Wrapper:** Die Syntax ist in Ordnung. Ein Fehlschlag erzeugt `E2E START …` und `E2E FAIL exit 1`, die das Watch-Muster beide erfasst.
- **OpenSpec:** `openspec validate --specs --strict` und `--archived` enden mit Exit 0. `openspec list` meldet keine aktive Change.

Die Prüfung vor dem E2E-Start und den E2E-Lauf selbst habe ich nicht ausgeführt, denn der Mirror ist nur aus dem Büronetz erreichbar.

## Roadmap

Volltext: `docs/roadmap-wordtally-formats.md`.

- **Ziel:** `--format json`, `--format csv` und eine Config-Datei mit Stop-Wörtern. Die Standardausgabe `word count` bleibt Byte für Byte gleich.
- **Slices:**
  1. `json-output`, wartet auf nichts;
  2. `config-file`, wartet auf nichts;
  3. `csv-output`, wartet auf 1.

  Jeder Slice ist eine eigene OpenSpec-Change mit Akzeptanz und Negativkontrolle.
- **Fortschritt:** `docs/roadmap-wordtally-formats-progress.md`; die Session legt sie beim ersten Slice an.

## Prompt

```markdown
## Objective
Work through `docs/roadmap-wordtally-formats.md`, section `## Goal mode`, under its `## Execution policy`.

## Success criteria
Every item of the roadmap's `Done when` list holds.

## Verification
Per slice, the gates of the roadmap's `## Execution policy` and each change's `Verification plan`; the e2e run as the roadmap's `## Expensive verification` says; at the end, the `Done when` commands.

## Boundaries
Only what the roadmap's slices name; nothing under `Out of scope`.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round

## Stop conditions
The roadmap's stop rules, section `## Decisions without the owner`.
```

## Vor dem Start

- **Zwei Standing Answers:** Sie gelten jeweils einmal pro Review bzw. Gate.
  - `plan-review budget: Fix` erlaubt eine weitere Fix-Runde mit Delta-Check im Plan-Review.
  - `F2 budget: one more fix round` erlaubt eine weitere Fix-Runde im F2-Gate.

  Alles andere geht an dich. Die Session pausiert dafür das Goal.
- **Neue Session:** Starte den Prompt in einer neuen Session (`/goal` oder das Guided-Goal-Interview), nicht mit `--resume` oder `--continue`. Nach jedem Team-Config-Deploy oder omp-Update brauchst du eine neue Session. Workflow-Updates installierst du nur zwischen zwei Slices, nach einem Archiv-Commit.
- **Netz:** Der Rechner muss im Büronetz sein. Sonst greift die Stop-Regel für den Mirror beim ersten E2E-Lauf.
- **Token-Budget:** Willst du eins setzen oder keins? Ein Budget, das unter den Kosten der restlichen Slices liegt, beendet den Lauf mitten in einem Slice. Eine neue Session macht dann ab der Fortschrittsdatei weiter.
- **Bestehende Doku-Abweichung, nicht angefasst:** `docs/architecture.md` sagt „There is no other verification run“, obwohl es `scripts/e2e.sh` gibt.

