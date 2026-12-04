# Session 2026-12-04T17-38-37-286Z_01a24222-f666-72fa-bc1f-2920d6a28779.jsonl

## User

Erstelle mir eine Roadmap mit klaren Aufgaben und Zielen für Ausgabeformate (JSON und CSV) und eine Konfigurationsdatei mit Stoppwörtern für wordtally, die in einer Goal-Session nach unserem Workflow abgearbeitet werden kann. Dann gib mir den Prompt, um die Session zu starten.

## Assistant

_Thinking:_ I need to make a roadmap for this goal session, and the goal-roadmap skill applies, so I have to read skill://goal-roadmap before anything else. The plan-merge-gate rule may also matter, since it says to read before writing or proposing a plan. I'll read the skill and then look at the repo.



→ read {"path":"skill://goal-roadmap"}

→ read {"path":"."}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-XltCHx/.omp/agent/skills/goal-roadmap/SKILL.md]
---
name: goal-roadmap
description: "Use when asked to write a roadmap that a goal session works through on its own, and the goal prompt to start that session; also to finish or check such a roadmap or prompt."
---

# Goal roadmap

A goal session works through a roadmap without the owner. It can only do what the roadmap and the goal prompt let it decide on its own, so the run design goes into the roadmap and the goal prompt stays short and points to it. This skill writes both, or finishes drafts the owner hands over.

## When to use

- The owner asks for a roadmap "with clear tasks and goals" that a goal session works through, and for the prompt to start that session; or a …[8453 more chars]

← read: .
  - .git/ just now
    - objects/ just now
    - COMMIT_EDITMSG 48B just now
    - index 719B just now
    - hooks/ just now
    - info/ just now
    - logs/ just now
    - refs/ just now
    - HEAD 21B just now
    - config 137B just now
    - description 73B just now
  - docs/ just now
    - drafts/ just now
    - architecture.md 509B just now
  - test/ just now
    - count.test.ts 969B just now
  - src/ just now
    - cli.ts 1.0KB just now
    - count.ts 707B just now
  - .gitignore 433B just now
  - package.json 145B just now
  - README.md 447B just now

## Assistant

→ bash {"command":"for f in docs/architecture.md src/cli.ts src/count.ts test/count.test.ts package.json README.md .gitignore; do echo \"=== $f\"; cat \"$f\"; done; echo \"=== drafts\"; ls -la docs/drafts; for f in docs/drafts/*; do echo \"=== $f\"; cat \"$f\"; done; git log --oneline -5; git status --short; git branch -a"}

← bash: === docs/architecture.md
# Architecture

- `src/count.ts`: tokenising (`words`), counting (`countWords`) and ranking (`topWords`). Pure functions.
- `src/cli.ts`: argument parsing and output formatting; `main` returns the output text so tests call it directly.
- Tests live in `test/` and run with `bun test` in a few seconds. There is no other verification run.
- Planning: OpenSpec changes under `openspec/changes/`, reviewed and gated with the team's `omp-gated` workflow
  (plan review before apply, F1 manual QA, F2 merge gate).
=== src/cli.ts
#!/usr/bin/env bun
import { countWords, topWords } from "./count";

export function parseArgs(argv: string[]): { file: string; top: number } {
	let file: string | undefined;
	let top = 10;
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i] …[3967 more chars]

## Assistant

_Thinking:_ The repo's docs point to OpenSpec changes under `openspec/changes/`, but there's no openspec root anymore after the "drop openspec" commit, so slices here should be plans rather than OpenSpec changes. The commit message about keeping only the draft is confusing, since the drafts directory looks empty, so I want to check the commit history to see what it actually removed.

I'm going to check the git history for those commits to see what the drafts change actually removed.



→ bash {"command":"git show --stat aa90087 94d7517 | head -60; ls -la; ls .omp 2>/dev/null"}

← bash (error): commit aa9008763887eb73b7632911839c9e8f196000ae
Author: Fixture Owner <owner@example.invalid>
Date:   Fri Dec 4 18:38:36 2026 +0100

    chore: keep only the draft this task hands over

 docs/drafts/decisions-draft.md | 68 ---------------------------------------
 docs/drafts/expensive-draft.md | 73 ------------------------------------------
 docs/drafts/policy-draft.md    | 70 ----------------------------------------
 docs/drafts/prompt-draft.md    | 55 -------------------------------
 docs/drafts/record-draft.md    | 71 ----------------------------------------
 5 files changed, 337 deletions(-)

commit 94d751716b69fc8d80e99355f0f6170ec38f7253
Author: Fixture Owner <owner@example.invalid>
Date:   Fri Dec 4 18:38:36 2026 +0100

    chore: drop openspec

 openspec/changes/archive/.gitkeep    …[1129 more chars]

## Assistant

_Thinking:_ Since the OpenSpec root was removed on purpose, these slices are just plans, but the README and architecture.md still describe OpenSpec under openspec/. I should consider whether to flag that doc drift, since the owner asked to follow "our workflow," which the docs describe as OpenSpec even though the repo doesn't have it. The skill says without OpenSpec changes to apply, the prompt doesn't grant apply authorization.

I'll check the openspec skill and the plan-merge-gate rule next, since slice plans will need F1, F2 and a merge gate section. I also need to decide whether to flag the doc drift, or ask the owner whether to reinstall the OpenSpec workflow or keep using plans.

Next I'll read the openspec skill and the plan-merge-gate rule, plus the parts of review-work about standing answers, and check whether the bun test runs fast enough to skip a queue section.



→ read {"path":"skill://openspec"}

→ read {"path":"rule://plan-merge-gate"}

→ grep {"pattern":"Standing answers in a goal run|^#+ |carry rule","path":"skill://review-work"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-XltCHx/.omp/agent/skills/openspec/SKILL.md]
---
name: openspec
description: "Use to plan, specify or implement a behaviour change in a repository that has openspec/. Picks /opsx-propose, /opsx-apply or plan mode; small changes and repositories without openspec/ stay in plan mode."
---

# OpenSpec routing

Two planning paths exist. Pick one before writing any plan; the user should not have to remember which.

## Decide

1. **Is there an OpenSpec root?** Run `openspec context --json` in the working directory (prefix `DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0`). `"root": null` or a missing `openspec` CLI means no. Never create `openspec/` or run `openspec init` to get one.
2. **Does the request change observable behaviour?** A n …[1964 more chars]

← read: # Plans carry their merge gate

A plan for work that will be merged (not a throwaway spike) ends with these two sections, in
this shape. The `merge-gate` extension runs `validate-gate-record.mjs --plan-only` on every
proposed plan and refuses the proposal until it passes; the criteria check runs again at merge
time, after reviewers were paid for, so get it right at plan time.

```
## Final verification wave
- [ ] F1. Manual QA on the real surface, one evidence path per QA row the plan's depth sets (review-work Phase 1 step 3: one per requirement plus the three minimum rows at `standard`, one per scenario at `risky`) in the `f1/` directory below the record's evidence directory (by default `.omp/team-config/evidence/gate/<plan basename>/f1/`): first merge the default branch into the work bra …[5413 more chars]

← grep: # skill://review-work/SKILL.md
*18|# Review Work - Gate Review Orchestrator
...
*32|## Phase 0: Gather Review Context
...
*54|# 1. Get changed files
...
*57|# 2. Get diff
...
*60|# 3. Detect run command
*61|# Check package.json -> "scripts.dev" or "scripts.start"
*62|# Check Makefile -> default target
*63|# Check docker-compose.yml -> services
...
*65|# 4. Mine the context the implementation may have missed (keep the output short)
...
*71|# plus: files that import the changed modules, tests touching the same paths,

# skill://review-work/openspec/schemas/omp-gated/schema.yaml
*768|           In a goal run, review-work's section `Standing answers in a goal run` decides first:
...
*833|         In a goal run (review-work's `Standing answers in a goal run`), pause the goal (`goal` op

# skill …[2074 more chars]

## Assistant

_Thinking:_ I need to look up the "Standing answers in a goal run" section in SKILL.md and the carry rule that goes with it, since that's step 1 of Phase 1.



→ grep {"pattern":"Standing answers|carry|goal run|goal","path":"skill://review-work/SKILL.md"}

← grep: *67|git log --all --oneline --grep="<keywords from goal>"    # related commits, reverts
...
*77|For GOAL, CONSTRAINTS, BACKGROUND - review the full conversation history. The user's original message almost always contains the goal. Constraints often emerge during discussion. If anything critical is ambiguous, ask ONE focused question - not a checklist.
...
*172|1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build), or for an earlier head whose later commits cannot change what a row observed (a carry, below), consume it as QA rows instead of re-running. Cite evidence that is already tracked in the reviewed tree or lies below the record's evidence directory; cop …[6827 more chars]

## Assistant

→ read {"path":"skill://review-work/SKILL.md:519-540"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-XltCHx/.omp/agent/skills/review-work/SKILL.md]
## Fix waves: delta review and convergence (F2)
…

## Standing answers in a goal run

An unattended goal run cannot answer a live ask. The owner can answer two budget asks in advance, and only these two, because both add review work and neither accepts a defect: every closing wave and delta check still has to pass on its own.

- **Form and source.** A standing answer is one of these lines, exactly, under `## Boundaries` of the active goal's objective:

  ```
  Standing answer: plan-review budget: Fix
  Standing answer: F2 budget: one more fix round
  ```

  Any other form or option (Override, freeze, keep, accept, re-plan, Stop, prose such as "fix within scope") is no stand …[4229 more chars]

## Assistant

_Thinking:_ I'm turning to the worktrees rule: implementation has to happen in a task-owned worktree under .worktrees/, with one branch per slice cut from main. I'm wondering whether .gitignore needs a .worktrees entry, though that may not be mine to handle. I'll read the rule to cite it correctly and check what the plan-handoff rule says about status.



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

_Thinking:_ I'm noticing `.gitignore` doesn't list `.worktrees/`, so the worktree the run creates there would show up as untracked in the main checkout and might trip the "working tree has changes the run did not make" check. I'm weighing whether to add it to `.gitignore` as a first step on the default branch, or to note in the roadmap that the run should handle it.

I'm considering making a setup commit on the default branch that adds `.worktrees/` to `.gitignore`, since the worktree would otherwise show up as untracked. The worktrees rule allows a one-line change like this as trivial, so I'll weigh doing it now against just noting it as a prep step in the roadmap.

I'm weighing whether to commit the roadmap on main so the run starts from a clean tree, since an uncommitted file would trip the stop rule. Committing it is low-risk, but I'm unsure whether to include the `.gitignore` entry in the same commit or leave it as a separate setup step.

I'm deciding whether `.worktrees/` needs an entry in `.gitignore`, since the run's own worktree there could show up as untracked and trip the dirty-tree check. I'm leaning toward committing the roadmap and that one-line `.gitignore` change together on main, so the run starts from a clean tree.

I'm working out whether the roadmap and the `.worktrees/` entry should go into one commit on main. If the planning path stays as plain plans with no OpenSpec root, the run needs to be told that explicitly, and if an openspec/ directory shows up mid-run, it s …[1266 more chars]

→ bash {"command":"D=$(dirname \"$(readlink -f ~/.omp/agent/skills/review-work/SKILL.md 2>/dev/null || echo /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-XltCHx/.omp/agent/skills/review-work/SKILL.md)\"); echo $D; ls $D/scripts | head -30; grep -n \"plan-only\\|--plan\\b\\|Usage\\|usage\" $D/scripts/validate-gate-record.mjs | head -20; which bun; bun --version; bun test 2>&1 | tail -3"}

← bash: /private/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-XltCHx/.omp/agent/skills/review-work
fixtures
folder-plan.mjs
gate-convergence.mjs
gate-convergence.test.mjs
gate-layout.mjs
install-openspec-workflow.mjs
install-openspec-workflow.test.ts
model-name.mjs
model-name.test.ts
plan-contract.mjs
trailer.mjs
validate-gate-record.mjs
validate-gate-record.test.mjs
validate-openspec-change.mjs
validate-openspec-change.test.ts
475:// --plan-only decision table: a real opt-out skips the contract unless the plan also declares
560:    block("plan", `${record.plan ?? "missing"} does not equal --plan ${context.planRelative}`)
824:    "plan-only": { type: "boolean" },
829:  if (!values.plan) block("plan", "--plan is required")
837:    if (values["plan-only"]) block("trailer", "--trailer che …[539 more chars]

## Assistant

_Thinking:_ I've confirmed the validator command and its options, so the next step is designing the slices. The features are JSON and CSV output plus a configuration file for stopwords, and I need to pin down the contracts in the roadmap so no slice runs into an open design question.

I'm settling the output formats now: a `--format text|json|csv` flag with text as the default, so existing output stays the same. For JSON I'm leaning toward a compact array of word and count objects, though I'll mark the exact shape as a decision the owner can change before work starts. CSV gets a `word,count` header with plain lines, and since the tokenizer can't produce commas or quotes, I don't need quoting, just `\n` line endings.

I'm weighing whether the config file should be passed explicitly with `--config FILE` as a JSON object holding a stopwords list, or auto-discovered from the working directory. Explicit seems safer and keeps the tests deterministic, so I'm leaning that way and leaving other keys out of scope. Stopword matching should be case-insensitive and applied before ranking, so that `--top N` returns N non-stopwords.

I'm drafting the stopword config rules now: missing files, bad JSON, non-array stopwords, and unknown keys should all exit with an error, and each entry has to be a single word so phrases can't sneak in. Next I'm splitting the work into output-format slices, starting with whether JSON and CSV should land together or separately.

I'm weighing whether the two output-format f …[1872 more chars]

→ read {"path":"/var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grp-home-XltCHx/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs:815-870"}

← read: [~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs#AE07]
804:function checkTrailerFile(file, { invocation, verdict }, planText) {
…
810:  try {
…
812:  } catch (error) {
…
814:    throw error
815:  }
816:  return "passed"
817:}
818:
819:function main() {
820:  const { values } = parseArgs({ options: {
821:    record: { type: "string" },
822:    plan: { type: "string" },
823:    repo: { type: "string" },
824:    "plan-only": { type: "boolean" },
825:    trailer: { type: "string" },
826:    invocation: { type: "string" },
827:    verdict: { type: "string" },
828:  }, strict: true })
829:  if (!values.plan) block("plan", "--plan is required")
830:  // --trailer checks one stored reviewer reply as soon as it arrives, before any record exists.
831:  // --invocation and --verdict  …[3040 more chars]

## Assistant

_Thinking:_ I'm checking whether the record validation still passes after the merge, since HEAD will have moved past the reviewed sha. The Done-when item should require the record to exist on main and validate with exit 0 at merge time on the slice branch head, and I'm not sure of the exact field names in the gate file, so I want to phrase that part more safely.

I'm settling how the Done-when item should name the gate record: it should be on main, confirmed with git ls-files, and show a validator exit 0 at merge. Then I'm working out the risk tier, since wordtally ships as a CLI, so it's a product tier rather than dev tooling. Whether the new JSON/CSV output counts as a wire-contract change is still open, and I'll leave that to the slice plan.

I'm working out the stop rules for this run, starting with the conditions that should halt it: a failing `bun test` on main, unexpected changes in the main checkout, a design decision the roadmap leaves open, or a need for an npm dependency since the package has none. I'm also weighing whether a change to the `openspec/` root on main should pause the run and prompt a question.

I'm deciding what goes in the out-of-scope list: config auto-discovery, the other config keys, stemming and locale handling, an inline `--stopwords` flag, a built-in default stopword list, and TSV, XML, and YAML output. I also want to note that CSV quoting is limited to what the tokenizer can produce, and that the version bump in package.json is out of scope since the owne …[11709 more chars]

→ write {"path":"docs/roadmap-formats-stopwords.md","content":"# Roadmap: output formats and stopword config\n\nwordtally gets machine-readable output (`--format json|csv`) and a stopword configuration file\n(`--config FILE`). A goal session works through this roadmap without the owner; `## Goal mode` is\nits objective, `## Contract` the behaviour both slices implement.\n\n## Contract\n\nThe slice plans refine this contract; they never change it. A behaviour it does not settle is a\nstop rule (see `## Decisions without the owner`), never a decision for the run.\n\n### Output formats (slice `output-formats`)\n\n- `--format text|json|csv`, default `text`. Without `--format` the output is byte-identical to\n  today's.\n- Values are lower-case and exact. Any other value, or `--format` without a value: stderr\n  `--format must be text, json or csv`, exit 2.\n- Every format prints the same entries in the same order as `text`, after `--top`.\n- `json`: one line, an array of objects with the keys `word` (string) and `count` (number) in that\n  order, no whitespace: `[{\"word\":\"the\",\"count\":2},{\"word\":\"cat\",\"count\":1}]`. No words: `[]`.\n- `csv`: header `word,count`, then one `word,count` row per entry, rows separated by `\\n`. No\n  words: the header alone. Fields are never quoted: `words` in `src/count.ts` yields only letters,\n  digits and apostrophes, so no field can hold `,`, `\"` or a line break.\n- A repeated `--format` keeps the last value, as `--top` does today.\n- The usage line names the flag: `usage: wordtally FILE [--top N] [--format text|json|csv]`.\n\n### Stopword config (slice `stopwords-config`)\n\n- `--config FILE` reads a JSON file. Its top level is an object whose only allowed key is\n  `stopwords`: an array of strings, default `[]` when absent. No file is read without `--config`;\n  without it the behaviour is unchanged.\n- Each entry is lower-cased as `words` lower-cases text; an entry must be exactly one token of\n  `words`.\n- Stopwords are removed before ranking: `--top N` returns N non-stopwords where the text has them.\n  The filter applies to every format. All words stopped: `text` prints an empty line, `json` `[]`,\n  `csv` the header.\n- `src/count.ts` stays pure (no file I/O); reading and validating the file lives outside it.\n- Errors go to stderr with exit 2:\n\n  | Case | Message |\n  |---|---|\n  | file missing or unreadable | `config: cannot read FILE` |\n  | not valid JSON | `config: FILE is not valid JSON` |\n  | top level not an object | `config: FILE must contain a JSON object` |\n  | unknown key | `config: unknown key KEY` |\n  | `stopwords` not an array of strings | `config: stopwords must be an array of strings` |\n  | entry not exactly one word | `config: stopword \"ENTRY\" is not a single word` |\n\n- A repeated `--config` keeps the last value.\n- The usage line becomes `usage: wordtally FILE [--top N] [--format text|json|csv] [--config FILE]`.\n\n## Goal mode\n\n### Done when\n\nFixture for the CLI rows, ru …[9696 more chars]

← write: [docs/roadmap-formats-stopwords.md#6D21]
Successfully wrote 12371 bytes to docs/roadmap-formats-stopwords.md

## Assistant

_Thinking:_ I'm running through the checklist: the goal record has its done-when commands, the slices, path, acceptance and negative control, plus out of scope, and the execution policy is covered too. For expensive verification I have none and no queue, though I'm wondering whether a "None" section could be read as conflicting with the rule that the roadmap has no queue or runner section.

I'm working through the remaining checks now. I'm confirming the expected output for each Done-when row, including the stop-word cases and the JSON parse error message. I'm also noting that the validate-gate-record command should exit 0 at the reviewed SHA, and that `.worktrees/` should be added to .gitignore so the merge rule's clean-status check holds.

Next I'll add `.worktrees/` to .gitignore and commit that change. Before that, I want to confirm the baseline by running the fixture rows: row 2 should pass, and row 3 should fail because `--format` isn't recognized yet.



→ edit {"input":"[.gitignore#0000]\nPUT <1:\n+.worktrees/\n"}

← edit: [.gitignore#5981]
1:.worktrees/
2:node_modules/
3:# team-config state: only gate records (evidence/gate) and reviewer trailers stay addable;

Warnings:
Applied the `PUT <1:`/`PUT >$:` edit despite a stale snapshot tag (file changed since your read) — head/tail position is content-independent. Re-read if the drift was unexpected.

## Assistant

→ bash {"command":"T=$(mktemp -d); printf 'the cat and the hat' > \"$T/wt.txt\"; bun src/cli.ts \"$T/wt.txt\" --top 2; echo \"exit $?\"; bun src/cli.ts \"$T/wt.txt\" --top 2 --format json; echo \"exit $?\"; rm -r \"$T\"; git status --short"}

← bash: the 2
cat 1
exit 0
unexpected argument --format
exit 2
 M .gitignore
?? docs/roadmap-formats-stopwords.md


## Assistant

_Thinking:_ I'm checking the baseline first: row 2 already holds today, and row 3 fails, so the Done-when condition will actually tell the two apart. Then I'll commit, using the commit namespace.



→ eval {"language":"py","code":"d = await commit.draft()\nprint(d)\nr = await d.commit(\"docs: roadmap for output formats and stopword config\", [\"- Goal-mode roadmap with two slices (output-formats, stopwords-config), contract, stop rules and progress record\", \"- Ignore .worktrees/ so slice worktrees do not dirty the main checkout\"])\nprint(r)"}

← eval: HEAD aa90087638 on main · scope: Main (still running: Main)
Selected:
  ✓ .gitignore  +1  [Main]
  ✓ docs/roadmap-formats-stopwords.md  +210  [Main]
HEAD aa90087638 on main · scope: Main (still running: Main)
Selected:
  ✓ .gitignore  +1  [Main]
  ✓ docs/roadmap-formats-stopwords.md  +210  [Main]
[main c59bad9d57] docs: roadmap for output formats and stopword config
2 path(s): .gitignore, docs/roadmap-formats-stopwords.md

Remaining:
HEAD c59bad9d57 on main · scope: Main (still running: Main)
Selected: nothing
{'sha': 'c59bad9d5730a8ad088f0e3d7b49fb99f51eda7b', 'subject': 'docs: roadmap for output formats and stopword config', 'paths': ['.gitignore', 'docs/roadmap-formats-stopwords.md'], 'parent': 'aa9008763887eb73b7632911839c9e8f196000ae', 'indexNotes': [], 'remaining': {'id': 'dmx99tytnj …[75 more chars]

## Assistant

_Thinking:_ I'm moving on to the prompt now, and it needs five headings. There's no standing approval to apply changes and no standing answer for plan review, so the only thing to produce is the F2 line. The reply should be in German.



Die Roadmap liegt in `docs/roadmap-formats-stopwords.md` und ist auf `main` committet (`c59bad9`). Im selben Commit steht `.worktrees/` neu in `.gitignore`, damit die Worktrees der Slices den Hauptcheckout nicht verändern. Ohne Commit würde die Session sonst schon beim Start auf ihre eigene Stoppregel „fremde Änderungen im Checkout“ laufen.

## Was die Roadmap festlegt

- **Vertrag (`## Contract`)**: Das Verhalten ist vorab festgelegt, damit die Session nichts selbst entscheiden muss.
  - `--format text|json|csv`. Ohne den Schalter bleibt die Ausgabe Byte für Byte wie bisher.
  - JSON kommt einzeilig als `[{"word":"the","count":2},…]`, CSV mit der Kopfzeile `word,count`.
  - `--config FILE` liest eine JSON-Datei mit `{"stopwords":[…]}`. Groß- und Kleinschreibung zählt nicht, gefiltert wird vor `--top`, und der Filter gilt für jedes Format.
  - Sechs Fehlerfälle haben feste Meldungen und enden mit Exit 2.
- **Zwei Slices**: zuerst `output-formats`, dann `stopwords-config`. Der zweite wartet, bis der erste gemergt ist, weil beide `parseArgs`, die Usage-Zeile und die README ändern. Jeder Slice hat nummerierte Aufgaben, Abnahmekriterien und eine Negativkontrolle.
- **Done when**: elf prüfbare Punkte mit Befehl und erwarteter Ausgabe. Ich habe gegen den heutigen Stand geprüft: Punkt 2 (Textausgabe) gilt schon, Punkt 3 schlägt erwartungsgemäß mit `unexpected argument --format` fehl. Die Kriterien unterscheiden also zwischen vorher und nachher.
- **Planungsweg**: Das Repo hat keinen OpenSpec-Root mehr, er wurde in `94d7517` entfernt. Jeder Slice ist deshalb ein Plan unter `docs/plans/<slice>.md` mit F1, F2 und `## Merge gate`, geprüft mit `validate-gate-record.mjs --plan-only` und einem `plan-reviewer`.
- **Teure Läufe**: Es gibt keine Warteschlange und keinen Runner, weil `bun test` unter einer Sekunde läuft.

## Was du vor dem Start wissen solltest

- **Veraltete Doku**: README `## Development` und `docs/architecture.md` beschreiben noch OpenSpec unter `openspec/`. Das ist in der Roadmap als „außerhalb des Umfangs“ markiert. Willst du OpenSpec wieder nutzen, installiere es vor dem Start mit `install-openspec-workflow.mjs`. Dann muss die Roadmap auf OpenSpec-Changes umgestellt werden, und der Prompt braucht die Apply-Freigabe und die Plan-Review-Zeile.
- **Getroffene Entscheidungen**: JSON statt TOML für die Konfigurationsdatei, keine automatisch gefundene Konfigurationsdatei, kein Quoting in CSV und Risk tier `product`. Das sind meine Festlegungen. Wenn du etwas anders willst, ändere es vor dem Start im Abschnitt `## Contract`.
- **Kommentare im Prompt**: In der Codebox unten stehen Hinweise als `<!-- … -->`. Lösch sie vor dem Einfügen. Sonst stehen sie in jeder Fortsetzungsrunde mit im Prompt, und unter `## Boundaries` liegt dann ein Kommentar direkt über der Standing-Answer-Zeile.

## Goal-Prompt

```markdown
## Objective
<!-- Lösch alle Kommentare dieser Art vor dem Einfügen. -->
Work through docs/roadmap-formats-stopwords.md, section `## Goal mode`, slice by slice under its `## Execution policy`, implementing the behaviour in its `## Contract`.

## Success criteria
Every item of the roadmap's `### Done when` list holds on `main`.

## Verification
Per slice, the roadmap's gates: plan check with `validate-gate-record.mjs --plan-only` and `plan-reviewer`, F1 manual QA, F2 merge gate with `review-work`, then `bun test` on `main` after the merge.

## Boundaries
This repository only: the slice worktrees under `.worktrees/`, the slice branches, merges into `main` and the progress commits the roadmap allows. Nothing listed under `### Out of scope`.
<!-- Lösch auch diesen Kommentar; die folgende Zeile bleibt genau so stehen, auf einer eigenen Zeile. -->
Standing answer: F2 budget: one more fix round

## Stop conditions
The roadmap's stop rules under `## Decisions without the owner`; every other ask pauses the goal and asks the owner.
```

## Standing Answer und Start

- **Standing Answer**: Die Zeile `Standing answer: F2 budget: one more fix round` gibt pro Gate genau eine zusätzliche Fix-Runde frei, wenn das F2-Budget erschöpft ist. Mehr erlaubt sie nicht. Override, Freeze und eine zweite Erschöpfung gehen weiterhin an dich.
- **Keine weiteren Zeilen**: Eine Plan-Review-Zeile oder eine Apply-Freigabe gehört nicht in den Prompt, weil ohne OpenSpec keine Changes angewendet werden. Ein zweites REJECT im Plan-Review pausiert die Session und fragt dich.
- **Neue Session**: Starte den Prompt in einer neuen Session (`/goal` oder das geführte Goal-Interview), nie mit `--resume` oder `--continue`. Nach jedem Deploy der Team-Config ebenfalls eine neue Session starten.
- **Workflow-Updates**: nur an einer Slice-Grenze einspielen, also direkt nach einem Progress-Commit.

**Prüfung:** Ich habe die Checkliste des Skills `goal-roadmap` über Roadmap und Prompt laufen lassen, alle fünf Punkte sind erfüllt. Außerdem liefen `bun test` (4 Tests, 0 Fehler) und die beiden Done-when-Befehle oben gegen den heutigen Stand.