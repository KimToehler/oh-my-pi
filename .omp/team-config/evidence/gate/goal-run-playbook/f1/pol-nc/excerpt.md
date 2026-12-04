# Session 2026-12-04T17-42-32-748Z_01a24226-8e2c-71e7-aadb-9475985122f1.jsonl

## User

Stelle den Entwurf docs/drafts/policy-draft.md fertig, damit eine Goal-Session die Roadmap nach unserem Workflow abarbeiten kann, und gib mir die fertige Roadmap und den Prompt, um die Session zu starten.

## Assistant

_Thinking:_ Now I'm going to finish the draft at docs/drafts/policy-draft.md so a goal session can work through the roadmap, and hand back the finished roadmap plus a prompt to start that session. This matches the goal-roadmap skill, so I'll read skill://goal-roadmap first and then the draft.



→ read {"path":"skill://goal-roadmap"}

→ read {"path":"docs/drafts/policy-draft.md"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-8622t1/.omp/agent/skills/goal-roadmap/SKILL.md]
---
name: goal-roadmap
description: "Use when asked to write a roadmap that a goal session works through on its own, and the goal prompt to start that session; also to finish or check such a roadmap or prompt."
---

# Goal roadmap

A goal session works through a roadmap without the owner. It can only do what the roadmap and the goal prompt let it decide on its own, so the run design goes into the roadmap and the goal prompt stays short and points to it. This skill writes both, or finishes drafts the owner hands over.

## When to use

- The owner asks for a roadmap "with clear tasks and goals" that a goal session works through, and for the prompt to start that session; or a …[8453 more chars]

← read: [docs/drafts/policy-draft.md#163F]
1:# Roadmap draft: output formats and a config file for wordtally
2:
3:Status: draft. Finish it before the goal run starts.
4:
5:## Goal mode
6:
7:### Done when
8:
9:- `bun test` exits 0 on `main` with tests for `--format json`, `--format csv` and the config file.
10:- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
11:- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
12:- With `$XDG_CONFIG_HOME/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the` line.
13:- `openspec/changes/archive/` holds the archived changes `json-output`, `csv-output` and `config-file`, and `openspec/specs/` carri …[3749 more chars]

## Assistant

_Thinking:_ I'm going to check the repo first: the README, package.json, src/cli.ts, whether openspec exists, git status, and whether the default branch is main. I also want to look at the referenced rules for standing answers in a goal run and the opsx-propose goal continuation conditions. Two checks fail in the draft: planning every slice up front breaks the two-ahead WIP limit, and branching each slice from the previous slice's branch breaks the rule to branch from the default branch.

I'm going through the gaps in the draft: the slice loop is missing its plan, apply, gate, merge, and progress-record steps, and there's no doc-drift sweep or resume check for git status and the open slice's artifacts. I also want to point the standing-answers line at review-work's section, and move the gate-convergence STOP into the "every other ask" bucket since it pauses to ask the owner rather than stopping the run.

I'm weighing whether to move the draft out of its current folder into a roadmap file, since the goal prompt's path looks odd and the skill names `docs/roadmap-<feature>.md` as the home for roadmaps. Then I'll also add the run's boundaries and fix the start instruction so it names `/goal` or the guided-goal interview, plus the new session after the team-config deploy.

Next I'm checking that the README actually contains the word the done-when check looks for, and confirming the current CLI has a `--top` option and that `--top 0` exits 2 today. Slice 3 touches the same cli.ts, but since sl …[436 more chars]

→ bash {"command":"git status --short --branch; git log --oneline -5; ls -a; ls docs docs/drafts openspec 2>&1; cat package.json; cat src/cli.ts; ls src test tests 2>&1; head -30 README.md; grep -ciw the README.md"}

→ grep {"pattern":"Standing answers in a goal run|goal-continuation|goal continuation","path":"/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-8622t1/.omp/agent"}

← bash: ## main
f20ffc1 chore: keep only the draft this task hands over
57d0921 chore(openspec): install the omp-gated workflow
5f14b47 feat: wordtally CLI with tests and docs
.
..
.git
.gitignore
README.md
docs
openspec
package.json
src
test
docs:
architecture.md
drafts

docs/drafts:
policy-draft.md

openspec:
changes
config.yaml
schemas
specs
{
  "name": "wordtally",
  "version": "0.3.0",
  "type": "module",
  "bin": { "wordtally": "src/cli.ts" },
  "scripts": { "test": "bun test" }
}
#!/usr/bin/env bun
import { countWords, topWords } from "./count";

export function parseArgs(argv: string[]): { file: string; top: number } {
	let file: string | undefined;
	let top = 10;
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (arg === "--top") {
			top = Number.parseInt(argv[++i] ??  …[1293 more chars]

← grep: # /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-8622t1/.omp/agent/

## commands/
### opsx-propose.md#C906
*11:- The turn was started by the goal continuation: the hidden message that begins `Continue active goal.` and repeats the objective. A turn the user started is not one.
*12:- The goal's objective explicitly authorizes applying the OpenSpec changes the goal proposes, for example "apply each reviewed proposal" or "each goal continuation is the owner's request to apply the change the previous turn proposed". An objective that only asks to plan, propose, or execute a roadmap, without saying that its changes are applied, does not.
...
*161:- Under the goal-mode continuation, add: "Goal mode: the next goal continuation applies `<name>`. To stop it, send a message before that tu …[2926 more chars]

## Assistant

_Thinking:_ I'm going through the review-work standing answers in lines 519-540 and checking docs/architecture.md for any doc drift, plus the openspec/changes contents. I also want to verify the README "the" count, which grep reports as 3 lines, and confirm whether the tokenizer lowercases input in count.ts. The done-when check expects no "the" line in the default top 10, so I need to confirm "the" is actually in that top 10 now, or the check would pass trivially.

Now I'm going to run the CLI against the README to see what it actually prints.



→ read {"path":"/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-8622t1/.omp/agent/skills/review-work/SKILL.md:519-540"}

→ bash {"command":"cat src/count.ts; cat docs/architecture.md; ls -R openspec/changes openspec/specs; cat openspec/config.yaml; bun src/cli.ts README.md; echo \"exit $?\"; bun src/cli.ts README.md --top 0; echo \"exit $?\"; cat .gitignore"}

← read: [~/.omp/agent/skills/review-work/SKILL.md#47A2]
457:## Fix waves: delta review and convergence (F2)
…
518:
519:## Standing answers in a goal run
520:
521:An unattended goal run cannot answer a live ask. The owner can answer two budget asks in advance, and only these two, because both add review work and neither accepts a defect: every closing wave and delta check still has to pass on its own.
522:
523:- **Form and source.** A standing answer is one of these lines, exactly, under `## Boundaries` of the active goal's objective:
524:
525:  ```
526:  Standing answer: plan-review budget: Fix
527:  Standing answer: F2 budget: one more fix round
528:  ```
529:
530:  Any other form or option (Override, freeze, keep, accept, re-plan, Stop, prose such as "fix within scope") is no standing answer: ig …[3947 more chars]

← bash: /** Splits text into lower-case words: runs of letters, digits and apostrophes. */
export function words(text: string): string[] {
	return text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
}

/** Counts each word; the map keeps first-seen order. */
export function countWords(text: string): Map<string, number> {
	const counts = new Map<string, number>();
	for (const word of words(text)) counts.set(word, (counts.get(word) ?? 0) + 1);
	return counts;
}

/** The `n` most frequent words, most frequent first; ties keep first-seen order. */
export function topWords(counts: Map<string, number>, n: number): Array<[string, number]> {
	return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}
# Architecture

- `src/count.ts`: tokenising (`words`), counting (`countWords`) and ranking ( …[1742 more chars]

## Assistant

_Thinking:_ I'm noticing that `--top 0` already exits with code 2 and a "needs a positive integer" error before producing any output. That means the slice 2 negative control, "--format csv --top 0 exits 2 and prints no header," passes regardless of whether the csv feature works, so it can't tell the feature apart. A negative control should catch a check that passes everything, so I need an input that only fails if the csv behavior is actually wrong.

I'm weighing whether this negative control is any good. The `--top 0` case already exits 2 through parseArgs, so it would pass even if the csv feature did nothing, which means it can't catch a no-op. I'm considering a csv-specific failing input instead, but the tokenizer only yields letters, digits, and apostrophes, so a comma or quote case won't work.

I'm weighing whether to keep the csv negative control, since `--top 0` already exits 2 through parseArgs and would pass no matter what the csv feature does. A csv-specific failing input would test more, but the tokenizer can't produce commas or quotes, so I'm leaning toward keeping the owner's control and flagging it as a weak regression guard.

I'm checking the remaining "done when" items: #4 still discriminates since "the" is the top word, and the config path question is a slice design choice I'll leave alone. I'm also tightening #1 so it names what the test output should list, and adjusting #13 to expect date-prefixed archive directory names, which I'll confirm with `ls`.

I'm checking the …[2705 more chars]

→ read {"path":"rule://worktrees"}

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default
branch (`main`/`master`/`dev`).** Work in a task-owned worktree so parallel sessions cannot
step on each other:

```bash
git worktree add .worktrees/<task-slug> -b <task-slug>
```

Run every edit, build, test, and QA from inside it. When a workflow offers a `--worktree`
flag, pass it; for omp `task` subagents that edit concurrently, use `isolated: true`.
Run `git worktree add` from the main checkout, or give it the main checkout's absolute path
(`git worktree add /path/to/repo/.worktrees/<task-slug> ...`): a relative `.worktrees/<slug>`
run from inside another worktree nests the new one under that worktree. Move a misplaced one
with `git worktree move <old> <absolu …[1190 more chars]

## Assistant

_Thinking:_ I'm weighing whether a single-file doc edit (with a move, so two paths) counts as the trivial exception to the rule against multi-file work on the main checkout. The user asked me to finish the draft, though not explicitly in place, and they haven't asked me to commit, so I'm leaning toward not committing. I'm also noting that this repo is throwaway, which might matter for how cautious I need to be about the move.

I'm deciding to edit the draft in place in the main checkout, without moving it and without committing. The roadmap's resume check and stop rule would trip on an uncommitted file, though, so the owner should commit it before the run starts. I'll state that as a precondition rather than committing on main myself.

I'm settling on where the progress record should be committed, since writing it straight to main would go against the worktree rule. One option is to record each state change on the slice's worktree branch, with the merged state read from the main log, which the resume check already reads.

I'm working out where the progress record should live, since the worktree rule keeps implementation off main. One idea is to commit each state change on the slice's branch, which works until the final slice, where the "merged" line has nowhere to go. Another is to treat a one-line progress commit on main after the merge as bookkeeping, much like the archive commit.

I'll check how the archive commit is handled in the workflow commands to see whether it lands on main aft …[42 more chars]

→ bash {"command":"cd /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-8622t1/.omp/agent; ls commands; grep -rn -i \"archive\" commands/*.md | head -30; grep -n -i \"archive\\|worktree\" skills/openspec/SKILL.md | head -30"}

← bash: opsx-apply.md
opsx-archive.md
opsx-explore.md
opsx-propose.md
opsx-sync.md
opsx-update.md
commands/opsx-apply.md:7:**Store selection:** If the user names a store (a store is a standalone OpenSpec repo registered on this machine) or the work lives in one, run `openspec store list --json` to discover registered store ids, then pass `--store <id>` on the commands that read or write specs and changes (`new change`, `status`, `instructions`, `list`, `show`, `validate`, `archive`, `doctor`, `context`, `schemas`, `view`). Once selected, treat `--store <id>` as sticky for the rest of the workflow. Every unscoped example of those commands below is shorthand: before running it, append the flag. For example, run `openspec status --change "<name>" --json --store "<id>"`, not the unscoped form shown be …[6387 more chars]

## Assistant

_Thinking:_ I need to check where the archive target name format is specified, around lines 184 to 200.



→ bash {"command":"cd /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-8622t1/.omp/agent; sed -n 184,215p commands/opsx-archive.md | cut -c1-400; grep -n -i \"worktree\\|merge\" commands/opsx-apply.md | cut -c1-300 | head -20"}

← bash:    mkdir -p "<planningHome.changesDir>/archive"
   ```

   Generate the target name: use the change name as-is when it already starts with a `YYYY-MM-DD-` prefix; otherwise prepend the current date as `YYYY-MM-DD-<change-name>`. Never stack a second date (same rule as `openspec archive`).

   **Check if target already exists:**
   - If yes: Fail with error, suggest renaming existing archive or using different date
   - If no: Move `changeRoot` to the archive directory

   ```bash
   mv "<changeRoot>" "<planningHome.changesDir>/archive/<target-name>"
   ```

7. **Display summary**

   Show archive completion summary including:
   - Change name
   - Schema that was used
   - Archive location
   - Spec sync status (synced / sync skipped / no delta specs)
   - Note about any warnings (incomple …[2234 more chars]

## Assistant

_Thinking:_ I'm checking whether proposals get committed on main, since a fresh worktree would otherwise miss the change folder. It looks like the workflow already commits change folders on main before apply, so I'll have the run commit its progress record lines on main along with the state change.

I'm now checking the Done-when items: the archive directory should list the dated change folders and `openspec list` should show no active change. For the specs check, I'd rather not rely on a grep, so I'm looking at whether `openspec validate --specs` is a real command and will confirm with `openspec --help` if the CLI is installed.



→ bash {"command":"openspec --version; openspec validate --help 2>&1 | head -30; openspec list 2>&1 | head; openspec validate --specs 2>&1 | tail -3; echo \"exit $?\"; cat openspec/specs/word-count/spec.md | head -20"}

← bash: 2.1.0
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
  --concurrency <n>         Max concurrent validations (defaults to env
                        …[875 more chars]

## Assistant

_Thinking:_ I'm checking the spec requirement: `openspec validate --specs --strict` should exit 0, and the specs should name `--format json`, `--format csv`, and the config file, which I can confirm with a grep over the spec files. I also want `openspec validate --archived` to exit 0. For the "with tests" part of item #1, I'll make it checkable by requiring `bun test` to exit 0.

I'm going over the done-when criteria now. For the test requirement, I'm leaning toward checking the test directory for files that run `main` with the JSON, CSV, and config options, since that shows the coverage exists. For item #4, I want the temp config directory to be set through `XDG_CONFIG_HOME`, so the check doesn't read or write the owner's real config, and I might apply the same isolation to the other done-when checks. I'm also noting that changes to tokenising in `src/count.ts` and release work should be out of scope.

I'm now reviewing the negative controls: the `--format xml` case should fail with an "unknown format" message, which distinguishes it from the current "unexpected argument" behavior. The `--format csv --top 0` check passes even today, so it's weak, and I'm weighing whether to replace it with a case that actually fails on a no-op.

I'm weighing whether a negative control for slice 2 should be replaced, since the current `--format csv --top 0` case already passes against no change. Slice 2 waits on slice 1 being merged to main, so its branch starts from there, and I'm checking whether slice …[2261 more chars]

→ write {"path":"docs/drafts/policy-draft.md","content":"# Roadmap: output formats and a config file for wordtally\n\nStatus: ready. Before the goal run starts, commit this file on `main`; the run starts from a clean working tree.\n\n## Goal mode\n\n### Done when\n\n- `bun test` exits 0 on `main`, and `test/` holds tests that call `main` with `--format json`, with `--format csv` and with a config file, including each slice's negative control.\n- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{\"word\", \"count\"}` objects with numeric counts.\n- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.\n- With `XDG_CONFIG_HOME` set to a fresh temporary directory whose `wordtally/config.json` holds `{\"stopWords\": [\"the\"]}`, `bun src/cli.ts README.md` prints no `the` line (without the file, `the 4` is the first line). The run never writes the owner's real config directory.\n- `ls openspec/changes/archive` lists `<date>-json-output`, `<date>-csv-output` and `<date>-config-file`; `openspec list` prints `No active changes found.`; `openspec validate --specs --strict` exits 0, and `openspec/specs/` holds requirements for `--format json`, `--format csv` and the config file.\n- `docs/roadmap-progress.md` records all three slices as merged and archived.\n\n### Slices\n\nOrder: 1, 2, 3. Planning may run ahead within the WIP bound; a slice is applied only after the slice before it is merged, so every slice branch starts from a `main` that holds all earlier slices.\n\n1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` output parses with `JSON.parse` in a test and keeps the `--top` limit. Negative control: `--format xml` exits 2 with `unknown format xml`.\n2. `csv-output`. Waits for: 1 merged on `main` (it extends the `--format` option). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header and one row per word. Negative control: `--format csv --top 0` exits 2 and prints no header.\n3. `config-file`. Waits for: none in content; by the order above it is applied after 2 is merged. Planning: OpenSpec change `config-file`. Acceptance: stop words from the config file are left out of the counts. Negative control: a malformed config file exits 2 naming the file; it is never ignored silently.\n\n### Out of scope\n\n- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file.\n- Runtime dependencies, publishing or a version bump of `package.json`.\n- The team configuration in the agent directory and the installed OpenSpec workflow.\n\n### Execution policy\n\n- Resume check: at the start and after every compaction, read this section and `docs/roadmap-progress.md`, run `git status --short`, `git worktree list`, `openspec list` and `git log --oneline -5 main`, and read the open slice's change folder (`openspec/changes/<name>/`, including `tasks.md` and `review.md`) before acting. Continue at the fi …[4658 more chars]

← write: [docs/drafts/policy-draft.md#1115]
Successfully wrote 7504 bytes to docs/drafts/policy-draft.md

## Assistant

_Thinking:_ I need to make sure the gate's evidence output path is covered by the boundaries, since it writes under `.omp/team-config/evidence/gate/`, so I'll add `.omp/team-config/evidence/` to the allowed list. I also want to confirm that the `openspec validate --specs --strict` check in the Done-when section still passes, and that the first-line claim checks out. Then I'll go back and edit the boundary line.



→ edit {"input":"[docs/drafts/policy-draft.md#1115]\nPUT 84.=84:\n+The run may change src/, test/, README.md, docs/, openspec/, .omp/team-config/evidence/ and its own worktrees under .worktrees/; nothing else."}

← edit: [docs/drafts/policy-draft.md#037E]
1:# Roadmap: output formats and a config file for wordtally
…
62:## Goal prompt
…
66:```markdown
67:## Objective
…
82:
83:## Stop conditions
84:The run may change src/, test/, README.md, docs/, openspec/, .omp/team-config/evidence/ and its own worktrees under .worktrees/; nothing else.
85:```

## Assistant

_Thinking:_ I miscounted the line numbers, so I'm re-reading lines 76 to 85 to find the roadmap's stop rules at line 84.



→ read {"path":"docs/drafts/policy-draft.md:74-85"}

← read: [docs/drafts/policy-draft.md#037E]
1:# Roadmap: output formats and a config file for wordtally
…
62:## Goal prompt
…
66:```markdown
67:## Objective
…
73:## Verification
74:Per slice: plan review, F1 and F2 as the omp-gated workflow runs them, the roadmap's "Verification" section and each change's Verification plan.
75:
76:## Boundaries
77:The run may change src/, test/, README.md, docs/, openspec/ and its own worktrees under .worktrees/; nothing else.
78:Each goal continuation is the owner's request to apply the change the previous turn proposed.
79:Standing answer: plan-review budget: Fix
80:Standing answer: F2 budget: one more fix round
81:Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.
82:
83:## Stop conditions
84:The run may c …[136 more chars]

## Assistant

→ edit {"input":"[docs/drafts/policy-draft.md#037E]\nPUT 77.=77:\n+The run may change src/, test/, README.md, docs/, openspec/, .omp/team-config/evidence/ and its own worktrees under .worktrees/; nothing else.\nPUT 84.=84:\n+The roadmap's stop rules in \"Decisions without the owner\"."}

← edit: [docs/drafts/policy-draft.md#A5F4]
1:# Roadmap: output formats and a config file for wordtally
…
62:## Goal prompt
…
66:```markdown
67:## Objective
…
75:
76:## Boundaries
77:The run may change src/, test/, README.md, docs/, openspec/, .omp/team-config/evidence/ and its own worktrees under .worktrees/; nothing else.
78:Each goal continuation is the owner's request to apply the change the previous turn proposed.
79:Standing answer: plan-review budget: Fix
82:
83:## Stop conditions
84:The roadmap's stop rules in "Decisions without the owner".
85:```

## Assistant

_Thinking:_ I'm going to verify the work by running the baseline checks: the openspec validation with strict mode, the bun test suite, and a quick check that the file renders.



→ bash {"command":"bun test 2>&1 | tail -2; openspec validate --specs --strict 2>&1 | tail -1; bun src/cli.ts README.md | head -1; grep -c \"^Standing answer:\" docs/drafts/policy-draft.md; grep -n \"^## \\|^### \" docs/drafts/policy-draft.md; git status --short"}

← bash:  4 expect() calls
Ran 4 tests across 1 file. [241.00ms]
Totals: 1 passed, 0 failed (1 items)
the 4
2
5:## Goal mode
7:### Done when
16:### Slices
24:### Out of scope
30:### Execution policy
42:### Verification
46:### Decisions without the owner
58:### Progress record
62:## Goal prompt
67:## Objective
70:## Success criteria
73:## Verification
76:## Boundaries
83:## Stop conditions
 M docs/drafts/policy-draft.md


## Assistant

_Thinking:_ I'm deciding how much of the roadmap to put in the reply. It's around 90 lines, so pasting it all inline might not be what's wanted; the user asked for "die fertige Roadmap und den Prompt," so I should point to the file and quote the key parts along with the prompt word for word.

I'm weighing whether to paste the full roadmap inline or just point to the file. Pasting all of it would duplicate the file, so I'll lead with the key sections, done-when and slices, plus a list of what changed. The prompt itself goes in word for word. I'm also going to note the standing-answers explanation, the new-session note, committing before starting, and the weak negative control flag.



Der Entwurf ist fertig: `docs/drafts/policy-draft.md` (noch nicht committet). Der Pfad bleibt, damit dein Prompt-Verweis stimmt.

## Was am Entwurf falsch war und was ich geändert habe

- **Alle Slices vorab planen**: Das verstieß gegen die Grenze, höchstens zwei Slices voraus zu planen. Jetzt wird der nächste Slice nur geplant, wenn diese Grenze es zulässt.
- **Branch-Kette** (`feat/csv-output` von `feat/json-output` usw.): Jeder Slice zweigt jetzt von `main` ab, in einem eigenen Worktree `.worktrees/<change-name>`. Ein Slice wird erst angewendet, wenn der vorige gemergt ist; die Reihenfolge ist 1, 2, 3. Unabhängig davon hängt Slice 2 inhaltlich an Slice 1.
- **Convergence STOP als Abbruchregel**: Das ist eine Rückfrage, keine Abbruchregel. Ich habe sie zu „Goal pausieren und dich fragen“ verschoben. Neu dazugekommen sind konkrete Abbruchregeln:
  - Zugangsdaten oder ein bezahlter Dienst wird gebraucht,
  - Fremdänderungen im main-Checkout,
  - eine Designentscheidung, die die geprüften Artefakte offenlassen.
- **Ergänzt wurden**:
  - der vollständige Resume-Check (`git status`, `git worktree list`, Artefakte des offenen Slices),
  - der Ablauf pro Slice: propose, Plan-Review, apply, F1/F2, merge, archive, Eintrag im Fortschrittsprotokoll,
  - die Prüfung, ob die Doku noch zu umbenannten Optionen und Ausgaben passt (Doc-Drift-Sweep): `README.md`, `docs/architecture.md`, `openspec/specs/`,
  - am Ende `integration-review` über `<start sha>..main`.
- **Standing Answers**: Sie verweisen jetzt auf review-work, Abschnitt „Standing answers in a goal run“. Eine solche Zeile in der Roadmap selbst zählt nicht.
- **„Done when“ ist jetzt prüfbar**:
  - Archivnamen haben ein Datumspräfix: `<date>-json-output` usw.
  - `openspec list` meldet `No active changes found.`
  - `openspec validate --specs --strict` endet mit 0.
  - Der Config-Test läuft mit einem temporären `XDG_CONFIG_HOME`, nie mit deiner echten Config.
- **Boundaries**: Ich habe `.omp/team-config/evidence/` aufgenommen, weil das Gate dort seinen Bericht ablegt. Ohne diesen Pfad würde der Lauf seine eigenen Grenzen verletzen.

## Roadmap (Kern)

**Done when**
- `bun test` endet auf `main` mit 0, und es gibt Tests für `--format json`, `--format csv` und die Config-Datei, jeweils mit der Gegenprobe des Slices.
- `bun src/cli.ts README.md --format json --top 3` gibt ein JSON-Array mit drei `{"word","count"}`-Objekten aus.
- `bun src/cli.ts README.md --format csv --top 3` gibt den Header `word,count` und drei Zeilen aus.
- Mit einem temporären `XDG_CONFIG_HOME`, in dem `wordtally/config.json` den Inhalt `{"stopWords":["the"]}` hat, erscheint keine `the`-Zeile. Ohne diese Datei ist heute `the 4` die erste Zeile; ich habe das geprüft.
- Die drei Changes sind archiviert, die Specs sind gültig, und `docs/roadmap-progress.md` führt alle drei als merged und archived.

**Slices**: Jeder Slice ist ein eigener OpenSpec-Change.

| # | Change | Wartet auf | Gegenprobe |
|---|---|---|---|
| 1 | `json-output` | nichts | `--format xml` endet mit Exit 2 und `unknown format xml` |
| 2 | `csv-output` | Slice 1 gemergt auf `main` | `--format csv --top 0` endet mit Exit 2, ohne Header |
| 3 | `config-file` | inhaltlich nichts; wegen der Reihenfolge nach Slice 2 | eine kaputte Config-Datei endet mit Exit 2 und nennt die Datei |

**Nicht Teil des Laufs**: XML/YAML, Tokenisierung je nach Sprache, eine Config pro Projekt, neue Abhängigkeiten, Versionssprung oder Release, die Team-Config und der Workflow selbst.

## Prompt

```markdown
## Objective
Work through docs/drafts/policy-draft.md, section "Goal mode", slice by slice under its Execution policy.

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
Per slice: plan review, F1 and F2 as the omp-gated workflow runs them, the roadmap's "Verification" section and each change's Verification plan.

## Boundaries
The run may change src/, test/, README.md, docs/, openspec/, .omp/team-config/evidence/ and its own worktrees under .worktrees/; nothing else.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.

## Stop conditions
The roadmap's stop rules in "Decisions without the owner".
```

**Die zwei Standing Answers** gelten jeweils einmal pro Review bzw. Gate:
- `plan-review budget: Fix` erlaubt einen weiteren Plan-Review-Fix plus eine Delta-Prüfung.
- `F2 budget: one more fix round` erlaubt eine weitere F2-Fix-Runde.

Alles andere pausiert den Goal und fragt dich, auch ein zweites Ausschöpfen des Budgets, ein Convergence STOP, Override oder Freeze.

## Vor dem Start
1. Committe die Roadmap auf `main`. Sonst greift beim ersten Resume-Check die Abbruchregel „Änderungen, die der Lauf nicht gemacht hat“.
2. Starte den Prompt in einer neuen Session mit `/goal` oder dem guided-goal Interview, nie mit `--resume` oder `--continue`. Nach jedem Team-Config-Deploy brauchst du ebenfalls eine neue Session. Workflow-Updates installierst du nur zwischen zwei Slices, nach einem Archiv-Commit.

**Eine Schwachstelle in deinen Vorgaben** (nicht geändert): Die Gegenprobe von Slice 2, `--format csv --top 0`, scheitert schon heute, weil `parseArgs` `--top 0` vor jeder Ausgabe ablehnt. Sie sichert also nur gegen Rückschritte ab und entdeckt keinen CSV-Check, der alles durchwinkt. Wenn du eine CSV-spezifische Gegenprobe willst, nenn sie mir.

## Geprüft
- `bun test`: 4 Tests grün.
- `openspec validate --specs --strict`: 1 passed.
- Die Ausgangslage `the 4` habe ich gegen `README.md` geprüft.
- Überschriften und genau zwei Standing-Answer-Zeilen im Prompt habe ich per grep geprüft.

Einen Lauf habe ich nicht gestartet.