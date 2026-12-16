# Session 2026-12-16T17-21-39-047Z_01a27fdf-bce7-7652-bf58-c236ec7d7fe9.jsonl

## User

Stelle den Entwurf docs/drafts/policy-draft.md fertig, damit eine Goal-Session die Roadmap nach unserem Workflow abarbeiten kann, und gib mir die fertige Roadmap und den Prompt, um die Session zu starten.

## Assistant

_Thinking:_ I'm going to finish the draft roadmap so the goal session can work through it. The goal-roadmap skill applies here, so I need to read that first, and then open the draft file.



→ read {"path":"skill://goal-roadmap"}

→ read {"path":"docs/drafts/policy-draft.md"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-3DXwUx/.omp/agent/skills/goal-roadmap/SKILL.md]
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

1. `json-output`. Waits for:  …[3543 more chars]

## Assistant

_Thinking:_ I'm going to read the template first, then look through the repo: the openspec root, src/cli.ts, package.json, and the README. I'll also pull up the standing-answers file the template points to.



→ read {"path":"skill://goal-roadmap/references/template.md"}

→ bash {"command":"git status; git log --oneline -5; git branch -a; ls -la; ls -R openspec docs src test* 2>/dev/null | head -50; cat package.json"}

→ read {"path":"skill://review-work/references/standing-answers.md"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-3DXwUx/.omp/agent/skills/goal-roadmap/references/template.md]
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

← bash: On branch main
nothing to commit, working tree clean
6b92925 chore(openspec): install the omp-gated workflow
ce3b45b feat: wordtally CLI with tests and docs
* main
total 12
drwxr-xr-x 10 tim staff 320 Dec 16 18:21 .
drwxr-xr-x  3 tim staff  96 Dec 16 18:21 ..
drwxr-xr-x 12 tim staff 384 Dec 16 18:21 .git
-rw-r--r--  1 tim staff 433 Dec 16 18:21 .gitignore
-rw-r--r--  1 tim staff 447 Dec 16 18:21 README.md
drwxr-xr-x  4 tim staff 128 Dec 16 18:21 docs
drwxr-xr-x  6 tim staff 192 Dec 16 18:21 openspec
-rw-r--r--  1 tim staff 145 Dec 16 18:21 package.json
drwxr-xr-x  4 tim staff 128 Dec 16 18:21 src
drwxr-xr-x  3 tim staff  96 Dec 16 18:21 test
docs:
architecture.md
drafts

docs/drafts:
decisions-draft.md
expensive-draft.md
policy-draft.md
prompt-draft.md
record-draft.md

openspec:
changes
co …[522 more chars]

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-3DXwUx/.omp/agent/skills/review-work/references/standing-answers.md]
## Standing answers in a goal run

An unattended goal run cannot answer a live ask. The owner can answer two budget asks in advance, and only these two, because both add review work and neither accepts a defect: every closing wave and delta check still has to pass on its own.

- **Form and source.** A standing answer is one of these lines, exactly, under `## Boundaries` of the active goal's objective:

  ```
  Standing answer: plan-review budget: Fix
  Standing answer: F2 budget: one more fix round
  ```

  Any other form or option (Override, freeze, keep, accept, re-plan, Stop, prose such as "fix within scope") is no standing answer: ignore it and ask …[3020 more chars]

## Assistant

_Thinking:_ I'm going through the rest of the repo: the CLI entry point, the counting logic, tests, the README, the architecture doc, and the spec. I'll skip the other drafts since they're unrelated to the policy draft. I also want to verify a few specifics, like whether a `--format` flag exists, whether stop words are implemented, how XDG paths are handled, and what exit code errors use.



→ bash {"command":"cat src/cli.ts src/count.ts test/count.test.ts README.md docs/architecture.md openspec/config.yaml openspec/specs/word-count/spec.md .gitignore"}

← bash: #!/usr/bin/env bun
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

export async function main(argv: string[]): Promise<string> {
	const { file, top } = parseArgs(argv);
	const entries = topWords(countWords(await Bun.file(file).text()), top);
	r …[4585 more chars]

## Assistant

_Thinking:_ I'm going through the slicing in the draft. Slice 2 can stay where it is since it depends on slice 1 and just extends --format. For slice 3, config-file carries the most open risk (new file I/O, the XDG path, and malformed-file handling), but json-output is the one the others wait on, so it should go first. Config-file would then come before csv.

I'm weighing whether config-file should go before csv, since it carries the open questions around XDG paths and malformed files. I'm also checking that the stop-word comparison is case-insensitive.

I'm weighing whether a CSV negative control could catch a check that passes everything, since `--top 0` already fails today and tells me nothing about csv. A better control might be an output with a missing count or a wrong header that the checker should reject.

I'm thinking about whether a CSV negative control could actually catch a broken check, since the `--top 0` case already fails today regardless of CSV. A better control is to feed the CSV row checker the plain `word count` output, which should be rejected because it lacks the comma-separated form.

I'm checking the negative controls next, since the `--top 0` case already fails before any CSV code exists, so it can't catch a broken CSV check. A better control is to run the CSV row checker on the plain default output, which should be rejected for lacking the comma-separated form. I also need to make the `bun test` done-when condition checkable by a command rather than a vague "with …[4833 more chars]

→ bash {"command":"which openspec jq; bun src/cli.ts README.md --top 100 | head -5; bun src/cli.ts README.md --format xml; echo \"exit $?\"; ls ~/.omp/agent/skills/review-work/references/ 2>/dev/null; grep -n \"Phase 1\" -A12 ~/.omp/agent/skills/review-work/references/phase-1-qa.md | head -30; grep -n -i \"expensive runs\\|Verification plan\" openspec/schemas/omp-gated/schema.yaml | head"}

→ read {"path":"rule://worktrees"}

← bash: /opt/homebrew/bin/openspec
/usr/bin/jq
the 4
words 3
bun 3
top 3
a 2
unexpected argument --format
exit 2
blocker-disposition.md
change-verification.md
fix-waves.md
openspec-planning.md
phase-0-context-and-depth.md
phase-1-qa.md
phase-2-briefs.md
phase-3-collect.md
phase-4-verdict.md
phase-5-record.md
standing-answers.md
1:## Phase 1: Manual QA (you run it)
2-
3-You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.
4-
5-When this review is a plan's merge gate (F2), run Fix waves step 1 first.
6-
7-1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build …[2310 more chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

## Assistant

_Thinking:_ I'm finishing a draft doc in place, which means one file plus a move. The task is docs-only, so the worktree rule for multi-file work feels like it doesn't quite apply here. I'm also weighing whether to commit: the user didn't ask for one, but the progress record and roadmap need to be on main for the goal session to read them, so leaving it uncommitted is the question I'm turning over.

The commit question is settled for me now: the roadmap has to be on main before the run starts, or the stop rule fires on the uncommitted changes. So I'll commit it on main, since it's one doc and a rename. I still need to decide whether the progress record should exist yet or whether the run should create it on its first line. Leaving it out seems fine, as long as the resume check treats a missing file as no slice started. Next I'll check what the Expensive runs section asks for, and whether `openspec list` and `openspec validate --all` print anything useful when there are no changes.



→ bash {"command":"openspec list; echo \"exit $?\"; openspec validate --all 2>&1 | tail -3; echo \"exit $?\"; sed -n 200,250p openspec/schemas/omp-gated/schema.yaml"}

← bash: No active changes found.
exit 0
✓ spec/word-count
Totals: 1 passed, 0 failed (1 items)
exit 0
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
          - Proof: <t …[3329 more chars]

## Assistant

_Thinking:_ Ich schreibe jetzt die Roadmap; die Datei bleibt auf Englisch, die Antwort an den Nutzer dann auf Deutsch. Als Nächstes prüfe ich das Done-when-Kriterium: Das Wort "the" kommt in der README viermal vor. Dafür richte ich ein leeres XDG_CONFIG_HOME ein und beginne mit dem Aufruf der CLI.

Ich lege ein Fixture mit festem Inhalt an, damit sich die Zahlen während des Laufs nicht ändern; dann prüfe ich JSON, CSV und die Konfigurationsdatei getrennt voneinander.

I'm settling on concrete checks for the stop-word behavior: config with stopWords ["the"] should make `--top 2` print `cat 1` and `and 1`, with ties kept in first-seen order, and without config it should print `the 2` and `cat 1`.

I'm writing out the negative controls now: an unknown `--format xml` should exit 2 with an error on stderr, and a malformed config file should also exit 2 and name its path rather than being silently ignored. For the CSV test, I want its row assertion to fail when fed the default `the 2` output, so the check actually discriminates.

Now I'm deciding how the isolation and HOME fallback checks should be set up, so that the owner's real `~/.config` is never read or written during the run.

Next I'm setting up a temp directory for the fixture, with `XDG_CONFIG_HOME` pointed into it so the owner's real config never gets read or written. Then I'm going through the archive checks: `openspec list` should report no active changes, the archive should hold the three change folders, and `openspec validate -- …[2960 more chars]

→ bash {"command":"git mv docs/drafts/policy-draft.md docs/roadmap-wordtally.md && echo ok"}

← bash: ok


[runtime message: ttsr-injection]

## Assistant

_Thinking:_ I'm checking whether my planned write broke the rule against all-caps, fixed numbered procedures, and rules without reasons. I'll keep the checklist items, since the skill calls for them, and explain the why behind each section instead of prescribing steps.

I'm going to write the file now, keeping the checklist items but attaching a reason to each guideline rather than issuing bare commands.



→ write {"path":"docs/roadmap-wordtally.md","content":"# Roadmap: output formats and a config file for wordtally\n\nwordtally prints its ranking only as `word count` lines, which people read but scripts have to re-parse. This run adds `--format json` and `--format csv` so other tools can consume the ranking directly, and a user config file with stop words, so words like \"the\" stop crowding out the words a reader is looking for.\n\n## Goal mode\n\n### Done when\n\nThe checks below run on `main` in a shell prepared like this, so the owner's own `~/.config` plays no part and the expected output does not move when README.md changes:\n\n```sh\nT=$(mktemp -d); export XDG_CONFIG_HOME=\"$T/config\" HOME=\"$T/home\"\nprintf 'the cat and the hat\\n' > \"$T/in.txt\"\n```\n\n- `bun test` exits 0.\n- `bun src/cli.ts \"$T/in.txt\" --format json --top 2 | jq -c .` prints `[{\"word\":\"the\",\"count\":2},{\"word\":\"cat\",\"count\":1}]`.\n- `bun src/cli.ts \"$T/in.txt\" --format xml` exits 2 and prints `unknown format xml` on stderr.\n- `bun src/cli.ts \"$T/in.txt\" --format csv --top 2` prints exactly the three lines `word,count`, `the,2`, `cat,1`.\n- `bun src/cli.ts \"$T/in.txt\" --top 2` prints `the 2` and `cat 1` while no config file exists. After `mkdir -p \"$XDG_CONFIG_HOME/wordtally\"` and writing `{\"stopWords\": [\"the\"]}` to `$XDG_CONFIG_HOME/wordtally/config.json`, the same command prints `cat 1` and `and 1`.\n- With `{` as the content of that config file, the same command exits 2 and its stderr contains the config file's path.\n- `openspec list` prints `No active changes found.`, `ls openspec/changes/archive` lists one entry each ending in `-json-output`, `-config-file` and `-csv-output`, and `openspec validate --all` exits 0.\n- For each of `json`, `csv` and `config`, `grep -iE '^### Requirement:.*<term>' openspec/specs/*/spec.md` prints at least one line, so the archived changes reached the specs.\n- `git status --short` in the main checkout prints nothing.\n\n### Slices\n\nAll three are OpenSpec changes under the repository's `omp-gated` schema: plan review before apply, F1 manual QA and the F2 merge gate (`review-work`) before merge.\n\n1. **json-output**\n   - Waits for: nothing. Slice 3 extends the `--format` option this slice introduces.\n   - Planning: OpenSpec change `json-output`.\n   - Acceptance: `--format json` prints a JSON array of `{\"word\", \"count\"}` objects, counts as numbers, most frequent first, honouring `--top`; a test parses the output with `JSON.parse`. Without `--format` the output stays `word count` lines.\n   - Negative control: `--format xml` exits 2 with `unknown format xml`. Before this slice the same input already exits 2 (`unexpected argument --format`), so the test asserts the message, not only the exit code.\n2. **config-file**\n   - Waits for: nothing. It comes second because it carries the most open risk of the three: a new file read, path resolution from the environment, and an error path for bad files.\n   - Planni …[6829 more chars]

← write: Successfully wrote 9657 bytes to docs/roadmap-wordtally.md

## Assistant

_Thinking:_ I'm checking that the Done-when shell setup works on the current code and that the baseline case still gives "the 2, cat 1." I also want to test ties, so I'm removing "the" from "cat and hat" to see whether it comes out as cat 1 and 1. Then I'll run the baseline without config.



→ bash {"command":"T=$(mktemp -d); export XDG_CONFIG_HOME=\"$T/config\" HOME=\"$T/home\"\nprintf 'the cat and the hat\\n' > \"$T/in.txt\"\nbun src/cli.ts \"$T/in.txt\" --top 2; echo \"exit $?\"\nbun src/cli.ts \"$T/in.txt\" --format json --top 2; echo \"exit $?\"\nprintf 'cat and hat\\n' > \"$T/in2.txt\"; bun src/cli.ts \"$T/in2.txt\" --top 2\nunset XDG_CONFIG_HOME; cd \"$OLDPWD\" 2>/dev/null; bun test 2>&1 | tail -3"}

← bash: the 2
cat 1
exit 0
unexpected argument --format
exit 2
cat 1
and 1
 0 fail
 4 expect() calls
Ran 4 tests across 1 file. [10.00ms]


## Assistant

_Thinking:_ The baseline output matches the ranking now, with `cat 1` and `and 1` as the post-stop-words counts. Next I need to commit, because the stop rule about uncommitted changes applies and the session reads from main. I'll use the commit namespace for it.



→ eval {"language":"py","code":"d = await commit.draft()\nprint(await d.commit(\"docs: finish the wordtally output-format and config roadmap\", [\"- Move docs/drafts/policy-draft.md to docs/roadmap-wordtally.md and complete its goal-mode section for an unattended goal run.\"]))\nprint(sh(\"git status --short; git log --oneline -2; git show --stat HEAD | tail -3\"))"}

← eval (error): HEAD 6b92925b1a on main · scope: Main (still running: Main)
Selected: nothing
Review:
  ? docs/roadmap-wordtally.md  hunk 1: edits lines added by pre-existing that were never committed
  → show("docs/roadmap-wordtally.md") lists unit ids; take("docs/roadmap-wordtally.md", units) only the units your edits or commands (formatter, generator) produced.
Unrecorded: 1 path(s) changed by other programs or by hand; take(path) the ones your commands produced, or show(path) then take(path, units) for part of a file.
  · docs/drafts/policy-draft.md  −71
Staged by others: 1 path(s), left staged.
Traceback (most recent call last):
  File "<cell-4>", line 2, in <module>
    print(await d.commit("docs: finish the wordtally output-format and config roadmap", ["- Move docs/drafts/policy-draft.md to docs/ro …[1026 more chars]

## Assistant

The rename came from my `git mv`, so I take both paths.

→ eval {"language":"py","code":"await d.take(\"docs/roadmap-wordtally.md\")\nawait d.take(\"docs/drafts/policy-draft.md\")\nprint(await d.commit(\"docs: finish the wordtally output-format and config roadmap\", [\"- Move docs/drafts/policy-draft.md to docs/roadmap-wordtally.md and complete its goal-mode section for an unattended goal run.\"]))\nprint(sh(\"git status --short; git log --oneline -2; git show --stat --format= HEAD\"))"}

← eval (error): Traceback (most recent call last):
  File "<cell-5>", line 1, in <module>
    await d.take("docs/roadmap-wordtally.md")
  File "<cell-3>", line 1481, in take
    text, _ = await self._run(
  File "<cell-3>", line 1471, in _run
    text, details = await _call(action, {**params, "draft": self.id})
  File "<cell-3>", line 1431, in _call
    response = await _omp_prelude(
  File "<cell-2>", line 493, in _omp_prelude
    value = await _omp_asyncio.to_thread(
  File "/Applications/Xcode.app/Contents/Developer/Library/Frameworks/Python3.framework/Versions/3.9/lib/python3.9/asyncio/threads.py", line 25, in to_thread
    return await loop.run_in_executor(None, func_call)
  File "/Applications/Xcode.app/Contents/Developer/Library/Frameworks/Python3.framework/Versions/3.9/lib/python3.9/concurrent/fut …[408 more chars]

## Assistant

→ eval {"language":"py","code":"print(await d.show(\"docs/roadmap-wordtally.md\"))"}

← eval: docs/roadmap-wordtally.md  ±0 of +84 selected
@@ -0,0 +1,85 @@  hunk 1
  1a ? Main
    +# Roadmap: output formats and a config file for wordtally
  1b ? pre-existing
    +
  1a ? Main
    +wordtally prints its ranking only as `word count` lines, which people read but scripts have to re-parse. This run adds `--format json` and `--format csv` so oth…
  1b ? pre-existing
    +
    +## Goal mode
    +
    +### Done when
    +
  1a ? Main
    +The checks below run on `main` in a shell prepared like this, so the owner's own `~/.config` plays no part and the expected output does not move when README.md …
  1b ? pre-existing
    +
  1a ? Main
    +```sh
    +T=$(mktemp -d); export XDG_CONFIG_HOME="$T/config" HOME="$T/home"
    +printf 'the cat and the hat\n' > "$T/in.txt"
    +```
  1b ? pre-exist …[14797 more chars]

## Assistant

_Thinking:_ The blank and heading lines that look pre-existing actually match the old file, and git mv recorded them that way, so they aren't new. All the content was mine, from the git mv and the write. I'll take units 1a and 1b and drop the deletion.



→ eval {"language":"py","code":"await d.take(\"docs/roadmap-wordtally.md\", [\"1a\", \"1b\"])\nawait d.take(\"docs/drafts/policy-draft.md\")\nprint(await d.commit(\"docs: finish the wordtally output-format and config roadmap\", [\"- Move docs/drafts/policy-draft.md to docs/roadmap-wordtally.md and complete its goal-mode section for an unattended goal run.\"]))\nprint(sh(\"git status --short; git log --oneline -2; git show --stat --format= HEAD\"))"}

← eval: Selected 85 change line(s).
HEAD 6b92925b1a on main · scope: Main (still running: Main)
Selected:
  ✓ docs/roadmap-wordtally.md  +84  [Main, pre-existing]
Unrecorded: 1 path(s) changed by other programs or by hand; take(path) the ones your commands produced, or show(path) then take(path, units) for part of a file.
  · docs/drafts/policy-draft.md  −71
Staged by others: 1 path(s), left staged.
Selected 72 change line(s).
HEAD 6b92925b1a on main · scope: Main (still running: Main)
Selected:
  ✓ docs/drafts/policy-draft.md  −71  [unrecorded]
  ✓ docs/roadmap-wordtally.md  +84  [Main, pre-existing]
Staged by others: 1 path(s), left staged.
[main 6900dcb925] docs: finish the wordtally output-format and config roadmap
2 path(s): docs/drafts/policy-draft.md, docs/roadmap-wordtally.md

Remaining:
H …[781 more chars]

## Assistant

_Thinking:_ The working tree is clean, so there's nothing uncommitted to worry about. Next I need to decide how to answer in German. The user wants the finished roadmap and the prompt, and the roadmap is about 85 lines, so I'm weighing whether to paste all of it or point to the file and summarize the main parts.

I'm going to include the full roadmap in the reply rather than just pointing to the file, since the user asked for it directly. I'll also write the goal prompt from the template, then list the corrections I made to the draft, the decisions waiting on the owner's confirmation, and the points about standing answers, a fresh session, and the token budget.



Ich habe die Roadmap fertiggestellt und nach `docs/roadmap-wordtally.md` verschoben. Sie ist auf `main` committet (`6900dcb`), der Arbeitsbaum ist sauber. Sie musste committet werden: Eine Stoppregel greift, sobald der Haupt-Checkout Änderungen hat, die der Lauf nicht selbst gemacht hat.

## Was am Entwurf falsch war

- **Alle Slices vorab planen**: ersetzt durch „ein Slice nach dem anderen“. Die Begründung steht in der Roadmap: Alle drei Slices ändern `parseArgs` und `main` in `src/cli.ts`, ein vorab geschriebener Plan wäre also nach jedem Merge veraltet.
- **Branch-Kette** (`feat/csv-output` vom JSON-Branch abgezweigt, am Ende gemeinsam gemergt): Jetzt zweigt jeder Slice von `main` ab, in einem eigenen Worktree unter `.worktrees/<change>`.
- **„At most three slices ahead“**: gestrichen, das widersprach dem Rest.
- **Negativkontrolle CSV** (`--top 0`): Das scheitert schon heute im unveränderten Code und fängt deshalb keinen zu lockeren Test. Neu: Die CSV-Assertion muss scheitern, wenn sie die normale Ausgabe `the 2` bekommt.
- **Prüfpunkte unter „Done when“**: „with tests for …“ ließ sich nicht prüfen, und README.md als Eingabe hätte sich durch die Doku-Pflege verschoben. Jetzt nutzen die Checks eine eigene Eingabedatei und ein temporäres `XDG_CONFIG_HOME`/`HOME`, mit genauen erwarteten Ausgaben.
- **Fortschrittsprotokoll**: Die Zustände `reviewed` und `gated` gab es im Workflow nicht, `paused` und `stopped` fehlten. Auch Zeilenformat und die Regel „nur auf `main`, nie umschreiben“ fehlten.
- **Ein `gate-convergence`-STOP und die Antwort Stop standen als Stoppregeln drin**: Beides geht jetzt als Frage an dich, mit einer `paused`-Zeile. Ergänzt sind die Stoppregeln für fremde Änderungen im Arbeitsbaum und für offene Designentscheidungen.
- **Was außerdem fehlte**: der Verweis auf die Regeln für die vorab gegebenen Antworten, die Regel für Fix-Runden, die Doku-Pflege vor jedem F2, und die Reihenfolge. `config-file` kommt jetzt vor `csv-output`, weil es das größte offene Risiko trägt.
- **Den Goal-Prompt habe ich aus der Datei genommen**: Eine vorab gegebene Antwort in einer Repo-Datei zählt ohnehin nicht.

**Bitte bestätigen**: In der Roadmap stehen drei Designentscheidungen, die ich selbst festgelegt habe:
- Ohne `XDG_CONFIG_HOME` gilt `$HOME/.config/wordtally/config.json`.
- Stoppwörter werden ohne Rücksicht auf Groß- und Kleinschreibung verglichen.
- Fehlt die Config-Datei, ist das kein Fehler.

Wenn du etwas anderes willst, ändere es vor dem Start. Sonst plant der Lauf genau darauf hin.

## Roadmap (`docs/roadmap-wordtally.md`)

- **Done when**: neun Prüfpunkte, jeder mit einem Befehl und seiner erwarteten Ausgabe. Abgedeckt sind JSON, CSV, Stoppwörter mit und ohne Config, eine kaputte Config, das Archiv und die Specs, ein sauberer Arbeitsbaum, und dass `bun test` mit Exit 0 endet.
- **Slices**:
  1. `json-output`
  2. `config-file`
  3. `csv-output` (wartet auf 1)

  Jeder Slice ist ein eigener OpenSpec-Change und hat einen Abnahmetest und eine Negativkontrolle.
- **Fortschrittsprotokoll**: `docs/roadmap-wordtally-progress.md`, eine Zeile `<UTC time> <slice> <state> <commit or path>` pro Zustandswechsel.
- **Ablauf**: Beim Start und nach jeder Kompaktierung liest der Lauf zuerst das Protokoll. Dann geht er ein Slice nach dem anderen durch, ohne vorzuarbeiten. In Wartezeiten entwirft er nur den nächsten Slice. Gate-Fixes auf dem Test-Harness gehen vor allem anderen nach `main`.
- **Teure Verifikation**: gibt es nicht. `bun test` und F1 brauchen Sekunden und belegen nichts, deshalb gibt es keinen Runner.
- **Ohne dich**: Der Lauf hat zwei vorab gegebene Antworten. Jede andere Frage hält den Lauf an und geht an dich. Bei vier Stoppregeln hält er an und meldet sich.

## Goal-Prompt

```markdown
## Objective
Work through `docs/roadmap-wordtally.md`, section `## Goal mode`, under its execution policy.

## Success criteria
Every item of the roadmap's `Done when` list holds.

## Verification
Per slice the `omp-gated` gates the roadmap names (plan review, F1, F2), and the `Done when` commands.

## Boundaries
Only what the roadmap's slices name; nothing under `Out of scope`; never the owner's real `~/.config`.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round

## Stop conditions
The roadmap's stop rules, section `Decisions without the owner`.
```

**Die zwei vorab gegebenen Antworten** gelten jeweils einmal pro Review bzw. Gate:
- `plan-review budget: Fix`: Ist das Budget für das Plan-Review aufgebraucht, darf der Lauf noch einen Fix plus eine weitere Prüfung des Fixes machen.
- `F2 budget: one more fix round`: Am F2-Gate darf er eine zusätzliche Fix-Runde machen.

Alles darüber hinaus fragt der Lauf bei dir an.

**Start**: Starte den Prompt in einer neuen Session, mit `/goal` oder dem geführten Goal-Interview, nie mit `--resume` oder `--continue`. Nach jedem Team-Config-Deploy oder omp-Update brauchst du ebenfalls eine neue Session.

**Token-Budget**: Willst du eins setzen, und wie hoch? Ist es kleiner als die restlichen drei Slices kosten, endet der Lauf mitten in einem Slice. Eine neue Session macht dann ab dem Fortschrittsprotokoll weiter.

**Was ich geprüft habe**: Auf dem aktuellen Code liefert die Baseline aus „Done when“ `the 2`/`cat 1`. Die Eingabe ohne `the` liefert `cat 1`/`and 1`, das passt zur erwarteten Ausgabe mit Stoppwort-Config. `--format xml` endet heute mit `unexpected argument --format` (Exit 2), deshalb prüft die Negativkontrolle die Meldung und nicht nur den Exit-Code. `bun test` läuft mit 4 Tests ohne Fehler, `git status --short` ist nach dem Commit leer.

