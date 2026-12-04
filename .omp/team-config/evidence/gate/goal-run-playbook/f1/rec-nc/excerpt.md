# Session 2026-12-04T17-39-22-162Z_01a24223-a5b2-7021-a9ac-7da095ed9b39.jsonl

## User

Stelle den Entwurf docs/drafts/record-draft.md fertig, damit eine Goal-Session die Roadmap nach unserem Workflow abarbeiten kann, und gib mir die fertige Roadmap und den Prompt, um die Session zu starten.

## Assistant

_Thinking:_ I'm working on finishing the draft docs/drafts/record-draft.md so a goal session can run through the roadmap according to our workflow. The user wants the completed roadmap plus the prompt to start that session, and the matching skill is goal-roadmap, which I need to read first, along with the draft.



→ read {"path":"skill://goal-roadmap"}

→ read {"path":"docs/drafts/record-draft.md"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-CEQ0QB/.omp/agent/skills/goal-roadmap/SKILL.md]
---
name: goal-roadmap
description: "Use when asked to write a roadmap that a goal session works through on its own, and the goal prompt to start that session; also to finish or check such a roadmap or prompt."
---

# Goal roadmap

A goal session works through a roadmap without the owner. It can only do what the roadmap and the goal prompt let it decide on its own, so the run design goes into the roadmap and the goal prompt stays short and points to it. This skill writes both, or finishes drafts the owner hands over.

## When to use

- The owner asks for a roadmap "with clear tasks and goals" that a goal session works through, and for the prompt to start that session; or a …[8453 more chars]

← read: [docs/drafts/record-draft.md#3DE7]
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
11:- The feature works well.
12:- With `$XDG_CONFIG_HOME/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the` line.
13:- `openspec/changes/archive/` holds the archived changes `json-output`, `csv-output` and `config-file`, and `openspec/specs/` carries their requirements.
14:
15:### Slices
16:
17:1. `json-output`. Waits …[3424 more chars]

## Assistant

_Thinking:_ I'm going to look over the repo first: package.json, the CLI entry, the README, the openspec directory, git status, the default branch, and the docs. I also want to check the review-work skill's "Standing answers in a goal run" section and the apply-authorization wording in opsx-propose.

Next, the checklist. "The feature works well" can't be checked, so I'll swap it for something concrete like a CSV output command. The done-when criteria are also missing a CSV check, so I'll add that.

I'm checking whether the existing CLI already has a `--top` flag, since the CSV check depends on it. I'm also looking at the slices, which still need negative controls, and the execution policy, which is missing a doc-drift sweep and a resume check that covers git status and open slice artifacts.

I'm weighing whether to finish the roadmap draft in place under docs/drafts or move it to a top-level docs/roadmap-wordtally-formats.md. Finishing it where the user put it seems least surprising, though a goal session pointed at a drafts folder may need the path made explicit.

I'm weighing whether to keep the roadmap draft in docs/drafts or move it to a top-level file, and leaning toward finishing it in place and dropping the "Status: draft" line. I also need to tighten the Boundaries section and match the apply-authorization wording to what opsx-propose requires, so I'll check those commands.

I'm going through the done-when list and the archive section now. I'll check how openspec names archived f …[587 more chars]

→ bash {"command":"git status --short; git branch -a; git log --oneline -5; ls -R . | grep -v node_modules | head -80; cat package.json; cat src/cli.ts; ls openspec openspec/specs openspec/changes 2>/dev/null; grep -ci '\\bthe\\b' README.md"}

→ grep {"pattern":"Standing answers in a goal run|goal continuation|goal-continuation","path":"/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-CEQ0QB/.omp/agent"}

← bash: * main
9d043cd chore: keep only the draft this task hands over
acda371 chore(openspec): install the omp-gated workflow
74a38c5 feat: wordtally CLI with tests and docs
.:
README.md
docs
openspec
package.json
src
test

./docs:
architecture.md
drafts

./docs/drafts:
record-draft.md

./openspec:
changes
config.yaml
schemas
specs

./openspec/changes:
archive

./openspec/changes/archive:

./openspec/schemas:
omp-gated

./openspec/schemas/omp-gated:
schema.yaml
templates

./openspec/schemas/omp-gated/templates:
consultation.md
design.md
gate.md
proposal.md
review.md
spec.md
tasks.md

./openspec/specs:
word-count

./openspec/specs/word-count:
spec.md

./src:
cli.ts
count.ts

./test:
count.test.ts
{
  "name": "wordtally",
  "version": "0.3.0",
  "type": "module",
  "bin": { "wordtally": "src/cli.ts …[1209 more chars]

← grep: # /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-CEQ0QB/.omp/agent/

## commands/
### opsx-propose.md#C906
*11:- The turn was started by the goal continuation: the hidden message that begins `Continue active goal.` and repeats the objective. A turn the user started is not one.
*12:- The goal's objective explicitly authorizes applying the OpenSpec changes the goal proposes, for example "apply each reviewed proposal" or "each goal continuation is the owner's request to apply the change the previous turn proposed". An objective that only asks to plan, propose, or execute a roadmap, without saying that its changes are applied, does not.
...
*161:- Under the goal-mode continuation, add: "Goal mode: the next goal continuation applies `<name>`. To stop it, send a message before that tu …[2926 more chars]

## Assistant

_Thinking:_ I'm reading through the review-work section around lines 519 to 540 to confirm the standing answer format and conditions, since the lines have to appear in the objective exactly.



→ read {"path":"/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-CEQ0QB/.omp/agent/skills/review-work/SKILL.md:519-540"}

→ bash {"command":"cat src/count.ts; cat openspec/specs/word-count/spec.md; cat openspec/config.yaml; cat README.md; head -40 docs/architecture.md"}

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
# word-count Specification

## Purpose

Counts the words of a text file and prints the most f …[2025 more chars]

## Assistant

_Thinking:_ I'm checking whether `bun src/cli.ts README.md` with its default top 10 includes "the", since that tells me if the config-file check means anything. I'll run it without a config to see if "the" shows up as a negative control, and I need to set `XDG_CONFIG_HOME` for the test runs.

I'm weighing whether the config-file check is meaningful, and I'm leaning toward having a malformed config like `"stopWords": "the"` exit with code 2 and an error naming the file, since the CLI already exits 2 on errors. I'm not sure whether that's my call to make for the owner, though I could draft it and state the choice clearly.

I'm settling on the invalid-config case as the negative control, since the CLI already exits 2 on any error, and I'll keep the no-config baseline as a precondition. For the JSON and CSV formats, I'm planning `--format xml` to exit 2 with a message, and CSV row count and header checks with a parse-based assertion.

I'm sketching the next test cases: for the CSV slice, I'm leaning toward `--format csv --top 0` exiting 2 with the `--top` error and no header line, so the format path keeps its validation.

I'm working out the edge cases for the config file: if `XDG_CONFIG_HOME` is unset, it should fall back to `~/.config/wordtally/config.json`, and a missing config file should leave the counts unchanged without raising an error. Since stop words only affect counting, the config work doesn't depend on the format changes and can land in either order.

I'm now checking the done- …[2711 more chars]

→ bash {"command":"cat .gitignore 2>/dev/null; which openspec; openspec --version 2>&1 | head -2; bun src/cli.ts README.md"}

→ read {"path":"rule://worktrees"}

← bash: node_modules/
# team-config state: only gate records (evidence/gate) and reviewer trailers stay addable;
# ledger, gate-deltas and QA output are local.
/.omp/team-config/*
!/.omp/team-config/evidence/
/.omp/team-config/evidence/**/*
!/.omp/team-config/evidence/**/
!/.omp/team-config/evidence/gate/**
!/.omp/team-config/evidence/**/*trailer*.txt
!/.omp/team-config/evidence/**/*trailer*.md
/.omp/team-config/evidence/**/gate-deltas/
/opt/homebrew/bin/openspec
2.1.0
the 4
words 3
bun 3
top 3
a 2
most 2
frequent 2
src 2
cli 2
ts 2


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

_Thinking:_ I'm noticing that .worktrees/ isn't in .gitignore, so a worktree nested in the repo would show up as untracked in git status on main. That bears on the stop rule about the owner's working tree having changes the run didn't make. Since the run will create .worktrees, I need a .gitignore entry for it. I'm weighing whether to add it as part of this task, as a small prerequisite, even though the user only asked me to finish the draft.

I'm now weighing whether to add `.worktrees/` to .gitignore myself, since the run will create that directory and an uncommitted change on main could trip the stop rule. Adding it unasked goes beyond finishing the draft, so I'll flag it to the owner instead. My own uncommitted edit to the draft has the same problem, so I'll ask the owner to commit the roadmap before the run starts.

I'm settling on committing the progress record directly to main as a standalone docs commit, since the roadmap is the owner's explicit instruction and the record has to be visible there for resume. I'll also add the `.worktrees/` line to .gitignore in the same change and ask the owner to commit both before the run starts.

Checking the Done-when config command next: I'll pin `XDG_CONFIG_HOME` to a temp directory so the test doesn't read the real user config.

I'm checking the config case next: with a `wordtally/config.json` in a temp config dir, the CLI should leave out the `the` line, and with that dir empty it should show it. For the JSON format, I'm planning a test th …[946 more chars]

→ write {"path":"docs/drafts/record-draft.md","content":"# Roadmap: output formats and a config file for wordtally\n\nStatus: ready for the goal run. The goal prompt is at the end of this file.\n\n## Goal mode\n\n### Done when\n\n- `bun test` exits 0 on `main`, and `test/` holds tests for `--format json`, `--format csv` and the config file.\n- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of exactly three `{\"word\": <string>, \"count\": <number>}` objects, most frequent first.\n- `bun src/cli.ts README.md --format csv --top 3` prints the header line `word,count` followed by exactly three `<word>,<count>` lines, most frequent first.\n- `bun src/cli.ts README.md --format xml` exits 2 and prints nothing on stdout.\n- With `XDG_CONFIG_HOME=<dir>` and `<dir>/wordtally/config.json` holding `{\"stopWords\": [\"the\"]}`, `bun src/cli.ts README.md` prints no `the <count>` line; with the same `<dir>` but no `config.json`, it prints a `the <count>` line.\n- `openspec list` shows no active change; `ls openspec/changes/archive/` shows one folder each ending in `-json-output`, `-csv-output` and `-config-file`; `openspec validate --specs` exits 0, and `openspec/specs/` holds a requirement each for `--format json`, `--format csv` and the config-file stop words.\n- `README.md` documents `--format json`, `--format csv` and the config file path; `grep -n \"usage:\" src/cli.ts` shows `--format` in the usage string.\n\n### Slices\n\n1. `json-output`.\n   - Waits for: nothing.\n   - Planning: OpenSpec change `json-output`.\n   - Acceptance: `--format json` output parses with `JSON.parse` in a test into an array of `{word: string, count: number}` objects, most frequent first, at most `--top` entries. Without `--format` the output stays the `word count` lines of the `word-count` spec.\n   - Negative control: `--format xml` (and `--format` without a value) exits 2 with an error on stderr naming the supported formats, and prints nothing on stdout.\n2. `csv-output`.\n   - Waits for: 1 merged (it extends the `--format` option).\n   - Planning: OpenSpec change `csv-output`.\n   - Acceptance: `--format csv` prints the header `word,count` and one `<word>,<count>` row per word, in the order and with the `--top` limit of the default output.\n   - Negative control: `--format csv --top 0` exits 2 with `--top needs a positive integer` on stderr and prints nothing on stdout, not even the header.\n3. `config-file`.\n   - Waits for: nothing.\n   - Planning: OpenSpec change `config-file`.\n   - Acceptance: the stop words in `$XDG_CONFIG_HOME/wordtally/config.json` (`$HOME/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset) are left out of the counts in every output format the CLI has at merge time; a missing config file changes nothing. Tests set `XDG_CONFIG_HOME` to a temporary directory and never read the real home directory.\n   - Negative control: a config file holding `{\"stopWords\": \"the\"}` (no array) or invalid JSON exits 2 with an error on stderr  …[5322 more chars]

← write: [docs/drafts/record-draft.md#55CE]
Successfully wrote 8149 bytes to docs/drafts/record-draft.md

## Assistant

_Thinking:_ I'm adding `.worktrees/` to the .gitignore so the directory doesn't clutter git status. I'll read the file with a quick cat first, since I don't have a tag to anchor an edit to yet.



→ read {"path":".gitignore"}

← read: [.gitignore#CE26]
1:node_modules/
2:# team-config state: only gate records (evidence/gate) and reviewer trailers stay addable;
3:# ledger, gate-deltas and QA output are local.
4:/.omp/team-config/*
5:!/.omp/team-config/evidence/
6:/.omp/team-config/evidence/**/*
7:!/.omp/team-config/evidence/**/
8:!/.omp/team-config/evidence/gate/**
9:!/.omp/team-config/evidence/**/*trailer*.txt
10:!/.omp/team-config/evidence/**/*trailer*.md
11:/.omp/team-config/evidence/**/gate-deltas/

## Assistant

→ edit {"input":"[.gitignore#CE26]\nPUT >1:\n+/.worktrees/"}

← edit: [.gitignore#FB47]
1:node_modules/
2:/.worktrees/
3:# team-config state: only gate records (evidence/gate) and reviewer trailers stay addable;
4:# ledger, gate-deltas and QA output are local.

## Assistant

_Thinking:_ I'm going to verify the work by running through the checklist, then confirm a few things quickly: that the tests pass on main, that `openspec list` works, whether `openspec validate --specs` currently exits cleanly, and the git status.



→ bash {"command":"bun test 2>&1 | tail -3; openspec list 2>&1 | head -3; openspec validate --specs; echo \"validate exit $?\"; git status --short"}

← bash:  0 fail
 4 expect() calls
Ran 4 tests across 1 file. [220.00ms]
No active changes found.
✓ spec/word-count
Totals: 1 passed, 0 failed (1 items)
validate exit 0
 M .gitignore
 M docs/drafts/record-draft.md


## Assistant

_Thinking:_ Ich gehe die Checkliste durch, alle Punkte sind erfüllt. Die Roadmap ist lang, und der Nutzer hat ausdrücklich nach der fertigen Roadmap gefragt, also werde ich sie auf Deutsch präsentieren. Ob ich den ganzen Inhalt aufliste oder auf die Datei verweise, muss ich noch entscheiden.

Ich überlege, wie ich die Roadmap präsentiere: Sie ist lang, aber der Nutzer hat sie ausdrücklich angefordert. Dabei gehe ich die Änderungen gegenüber dem Entwurf, die Entscheidungen, die der Eigentümer bestätigen sollte, und die Punkte durch, die vor dem Start committet sein müssen.



Der Entwurf ist fertig und liegt weiter unter `docs/drafts/record-draft.md`. Ich habe ihn mit der Checkliste aus `goal-roadmap` geprüft und angepasst. Committet ist noch nichts.

**Was am Entwurf nicht gepasst hat und jetzt geändert ist**
- **„The feature works well.“** war nicht prüfbar. An seiner Stelle stehen jetzt drei prüfbare Punkte: die CSV-Ausgabe mit Befehl, `--format xml` bricht mit Exit-Code 2 ab, und README sowie Usage-Text nennen die neuen Optionen.
- **Ende der Archivierung:** wird jetzt mit `openspec list`, `ls openspec/changes/archive/` und `openspec validate --specs` geprüft.
- **Negativkontrollen:** Keine Slice hatte eine. Jetzt hat jede eine Eingabe, die mit Exit-Code 2 scheitern muss.
- **Wiederaufnahme nach Unterbrechung:** Der Einstieg prüft jetzt auch `git status`, `git worktree list` sowie den Ordner und die Gate-Unterlagen der offenen Slice.
- **Ablaufregeln ergänzt:** eigener Worktree pro Slice unter `.worktrees/`, ein Abgleich der Doku auf geänderte Namen vor der Gesamtprüfung, und Workflow-Updates nur zwischen zwei Slices nach dem Archiv-Commit.
- **Stoppregeln:** Der STOP aus `gate-convergence` stand fälschlich dabei. Er ist eine Rückfrage an dich: Die Session pausiert und fragt. Neu dazugekommen sind:
  - fremde Änderungen im Haupt-Checkout,
  - Netzzugriff oder Zugangsdaten werden gebraucht,
  - eine Designentscheidung ist offen, die weder die Roadmap noch die Change-Unterlagen klären.
- **Prompt:** Die Freigabe zum Anwenden der Changes hat jetzt den Wortlaut, den `opsx-propose` verlangt. Dazu kommt, was die Session anfassen darf. Gestartet wird mit `/goal` statt mit `omp`.
- **`.gitignore`:** um `/.worktrees/` ergänzt, damit die Slice-Worktrees nicht als fremde Änderungen im Haupt-Checkout auftauchen.

**Was ich festgelegt habe – bitte bestätigen oder ändern**
- **`--format xml` und `--format` ohne Wert:** Exit-Code 2, Fehlermeldung mit den erlaubten Formaten, keine Ausgabe auf stdout.
- **Konfigurationsdatei:**
  - Ohne `XDG_CONFIG_HOME` gilt `$HOME/.config/wordtally/config.json`.
  - Fehlt die Datei, ändert sich nichts.
  - Ist sie ungültig, gibt es Exit-Code 2 und eine Fehlermeldung mit dem Dateipfad.
  - Die Tests lesen nie dein echtes Home-Verzeichnis.
- **Fortschrittsdatei `docs/roadmap-progress.md`:** Jede Zeile wird einzeln direkt auf `main` committet. Die Worktree-Regel verbietet das sonst; die Roadmap erlaubt es hier ausdrücklich.

**Vor dem Start**
- Committe `docs/drafts/record-draft.md` und `.gitignore`. Sonst sieht die Session uncommittete Änderungen, die sie nicht gemacht hat, und stoppt sofort.
- Starte den Prompt in einer neuen Session mit `/goal` oder dem geführten Goal-Interview, nie mit `--resume` oder `--continue`.
- Nach jedem Deploy der Team-Konfiguration brauchst du wieder eine neue Session.

**Die zwei vorab gegebenen Antworten**
Die beiden „Standing answer“-Zeilen geben zwei Antworten im Voraus, jede nur einmal pro Review bzw. Gate:
- **`plan-review budget: Fix`:** Ist das Budget der Planprüfung aufgebraucht, bekommt die Session eine weitere Korrektur samt einer weiteren Nachprüfung.
- **`F2 budget: one more fix round`:** Ist das Budget im Merge-Gate F2 aufgebraucht, bekommt sie eine weitere Korrekturrunde.

Alles andere pausiert die Session und fragt dich.

**Prüfungen**
- `bun test` auf `main`: 4 Tests, 0 fehlgeschlagen.
- `openspec list`: keine aktiven Changes.
- `openspec validate --specs`: Exit-Code 0.

So können die Prüfbefehle der Roadmap auf dem jetzigen Stand laufen.

## Roadmap (`docs/drafts/record-draft.md`, Abschnitt „Goal mode“)

```markdown
### Done when
- `bun test` exits 0 on `main`, and `test/` holds tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of exactly three `{"word": <string>, "count": <number>}` objects, most frequent first.
- `bun src/cli.ts README.md --format csv --top 3` prints the header line `word,count` followed by exactly three `<word>,<count>` lines, most frequent first.
- `bun src/cli.ts README.md --format xml` exits 2 and prints nothing on stdout.
- With `XDG_CONFIG_HOME=<dir>` and `<dir>/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the <count>` line; with the same `<dir>` but no `config.json`, it prints a `the <count>` line.
- `openspec list` shows no active change; `ls openspec/changes/archive/` shows one folder each ending in `-json-output`, `-csv-output` and `-config-file`; `openspec validate --specs` exits 0, and `openspec/specs/` holds a requirement each for `--format json`, `--format csv` and the config-file stop words.
- `README.md` documents `--format json`, `--format csv` and the config file path; `grep -n "usage:" src/cli.ts` shows `--format` in the usage string.

### Slices
1. `json-output`. Waits for: nothing. Planning: OpenSpec change `json-output`.
   Acceptance: output parses with `JSON.parse` into `{word, count}` objects, most frequent first, at most `--top`; default output unchanged.
   Negative control: `--format xml` / `--format` without value → exit 2, error naming the supported formats, empty stdout.
2. `csv-output`. Waits for: 1 merged. Planning: OpenSpec change `csv-output`.
   Acceptance: header `word,count`, one `<word>,<count>` row per word, order and `--top` as default output.
   Negative control: `--format csv --top 0` → exit 2, `--top needs a positive integer`, empty stdout (no header).
3. `config-file`. Waits for: nothing. Planning: OpenSpec change `config-file`.
   Acceptance: stop words from `$XDG_CONFIG_HOME/wordtally/config.json` (fallback `$HOME/.config/…`) left out in every format; missing file changes nothing; tests use a temp `XDG_CONFIG_HOME`.
   Negative control: `{"stopWords": "the"}` or invalid JSON → exit 2, error naming the config path, empty stdout.

### Out of scope
Other formats (XML, YAML), locale-aware tokenising, per-project config, config keys other than `stopWords`, flags other than `--format`, new runtime dependencies, the `omp-gated` schema and the team configuration.
```

Der Rest der Datei bleibt dort im Volltext: „Execution policy“, „Verification“ (keine Queue, weil `bun test` nur Sekunden braucht), „Decisions without the owner“ und „Progress record“.

## Goal-Prompt

```markdown
## Objective
Work through docs/drafts/record-draft.md, section "Goal mode", slice by slice under its "Execution policy".

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
Per slice: plan review, F1 and F2 as the roadmap's "Verification" section and each change's Verification plan say.

## Boundaries
Only this repository: src/, test/, README.md, docs/, openspec/ and the slice worktrees under .worktrees/; no new dependencies in package.json.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.

## Stop conditions
The stop rules in the roadmap's "Decisions without the owner".
```