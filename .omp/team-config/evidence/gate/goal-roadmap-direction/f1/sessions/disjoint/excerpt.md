# Session 2026-12-16T17-17-08-749Z_01a27fdb-9d0d-7338-8b9f-723eadf792f1.jsonl

## User

Erstelle mir eine Roadmap mit klaren Aufgaben und Zielen für das Feature in docs/feature.md, die in einer Goal-Session nach unserem Workflow abgearbeitet werden kann. Dann gib mir den Prompt, um die Session zu starten.

## Assistant

_Thinking:_ I'm noting that the user wants a roadmap for a goal session, and the goal-roadmap skill matches, so I need to read that skill first. I'll also read docs/feature.md, and possibly the plan-merge-gate and plan-handoff rules. I'll read the skill and the feature file in parallel.



→ read {"path":"skill://goal-roadmap"}

→ read {"path":"docs/feature.md"}

→ read {"path":"."}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-TzQ1jK/.omp/agent/skills/goal-roadmap/SKILL.md]
---
name: goal-roadmap
description: "Use when asked to write a roadmap that a goal session works through on its own, and the goal prompt to start that session; also to finish or check such a roadmap or prompt."
---

# Goal roadmap

A goal session works through a roadmap without the owner. It can only do what the roadmap and the goal prompt let it decide on its own, so the run design goes into the roadmap and the goal prompt stays short and points to it. This skill writes both, or finishes drafts the owner hands over.

## When to use

- The owner asks for a roadmap "with clear tasks and goals" that a goal session works through, and for the prompt to start that session; or a …[13543 more chars]

← read: # Spring release

Four things for the spring release. They don't depend on each other, each lives in its own package:

1. `tidewater --json` in the CLI, so people can script against the tide tables.
2. A search box on the site that finds a station by name.
3. Find out whether caching the harmonic constants makes the tide model faster without changing the
   predictions: benchmark it with and without the cache and keep the cache only if it wins. The
   benchmark arms take hours each.
4. Webhook alerts for low water too, not only for high water.

← read: .
  - .git/ just now
    - objects/ just now
    - COMMIT_EDITMSG 48B just now
    - index 3.4KB just now
    - logs/ just now
    - HEAD 21B just now
    - config 137B just now
    - refs/ just now
    - hooks/ just now
    - description 73B just now
    - info/ just now
  - openspec/ just now
    - specs/ just now
    - changes/ just now
    - config.yaml 759B just now
    - schemas/ just now
  - packages/ just now
    - site/ just now
    - cli/ just now
    - bench/ just now
    - notify/ just now
  - package.json 134B just now
  - README.md 1.1KB just now
  - scripts/ just now
    - bench-runner.sh 664B just now
  - bench/ just now
    - .gitkeep 0B just now
  - docs/ just now
    - feature.md 550B just now

## Assistant

_Thinking:_ I'm going through the repo first: the README, package.json, the openspec config, the bench runner script, and the packages. I also want the review-work standing-answers reference and the plan-handoff and openspec-change-artifacts rules. The roadmap lives in docs/, not openspec/changes, so the change-artifact rules probably don't apply, and plan-merge-gate is for plans, which this roadmap isn't.



→ read {"path":"skill://goal-roadmap/references/template.md"}

→ bash {"command":"cat README.md package.json openspec/config.yaml scripts/bench-runner.sh; find packages openspec bench -type f | head -100; git log --oneline | head; git status --short; git branch -a"}

← read: [Skill file: /var/folders/c6/rmmgm5s52vsc2_g434mnp_nm0000gn/T/grd-home-TzQ1jK/.omp/agent/skills/goal-roadmap/references/template.md]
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

← bash: # tidewater

Tide tables for sailors. Four packages that share no code and no files:

- `packages/cli`: the `tidewater` command line tool.
- `packages/site`: the static site generator for tidewater.app.
- `packages/bench`: the benchmark harness for the tide model.
- `packages/notify`: webhook notifications for tide alerts.

## Development

- `bun test` runs the unit tests of every package (a few seconds).
- Changes are planned as OpenSpec changes under `openspec/` with the team's `omp-gated` workflow.

## Benchmark runner

`scripts/bench-runner.sh` runs benchmark arms of the tide model detached from the shell:

- `scripts/bench-runner.sh start ARMS_FILE` starts the runner in the background and returns at once;
  `scripts/bench-runner.sh status` prints each arm as `pending`, `running`, `don …[2866 more chars]

## Assistant

_Thinking:_ I noticed the bench runner points to packages/bench/src/run.ts, which isn't there (only arms.ts exists), so the runner may be broken. Next I'll read the package sources and tests, the schema's verification-plan guidance, and the standing-answers and phase-1-qa references, and check whether the runner prints any failure line at all.



→ bash {"command":"for f in packages/*/package.json packages/*/src/*.ts packages/*/test/*.ts; do echo \"=== $f\"; cat \"$f\"; done; echo; grep -n -i -B2 -A12 \"verification plan\\|expensive\" openspec/schemas/omp-gated/schema.yaml openspec/schemas/omp-gated/templates/design.md"}

→ bash {"command":"ls ~/.omp/agent/skills/review-work/references/; grep -n -A25 \"Standing answers in a goal run\" ~/.omp/agent/skills/review-work/references/standing-answers.md"}

← bash: === packages/bench/package.json
{
  "name": "@tidewater/bench",
  "version": "0.9.0",
  "type": "module"
}
=== packages/cli/package.json
{
  "name": "@tidewater/cli",
  "version": "0.9.0",
  "type": "module"
}
=== packages/notify/package.json
{
  "name": "@tidewater/notify",
  "version": "0.9.0",
  "type": "module"
}
=== packages/site/package.json
{
  "name": "@tidewater/site",
  "version": "0.9.0",
  "type": "module"
}
=== packages/bench/src/arms.ts
export type Arm = { id: string; settings: Record<string, string> };

/** Arms file: one arm per line, `id key=value key=value`. */
export function parseArms(text: string): Arm[] {
	return text
		.split("\n")
		.filter(line => line.trim() !== "")
		.map(line => {
			const [id, ...pairs] = line.trim().split(/\s+/);
			return { id, settings: Obje …[20516 more chars]

← bash: blocker-disposition.md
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
1:## Standing answers in a goal run
2-
3-An unattended goal run cannot answer a live ask. The owner can answer two budget asks in advance, and only these two, because both add review work and neither accepts a defect: every closing wave and delta check still has to pass on its own.
4-
5-- **Form and source.** A standing answer is one of these lines, exactly, under `## Boundaries` of the active goal's objective:
6-
7-  ```
8-  Standing answer: plan-review budget: Fix
9-  Standing answer: F2 budget: one more fix round
10-  ```
11-
12-  Any other form or option (Override, freeze, …[3224 more chars]

## Assistant

_Thinking:_ I'm working through the design now, and there are four items that each live in their own package. The first is a `--json` flag for the CLI, which right now only has `formatTides` and no real entry point, so I need to figure out what data it would even print.

I'm working out what acceptance criteria to set for the `--json` flag, since there's no real CLI entry point yet and it's unclear where the data would come from. I'm leaning toward defining the output shape instead: a JSON array with one object per tide, carrying the same fields as the Tide type. Field names and number rounding are a wire contract, so I'm considering whether to confirm them with the owner or propose them as an assumption.

I'm weighing whether work-ahead is safe here, since the four slices each sit in their own package and share no files. The bench run is the expensive part, but it executes detached for hours, so the other slices can proceed in parallel while it runs.

I'm weighing which slice to start first: the bench run has the longest wait and the most open risk, so it should begin early and run detached while the other three proceed. The runner script points at a `run.ts` that doesn't exist yet, so the bench slice has to supply that before the arms can actually execute.

I'm checking whether the bench runner can run safely while the other slices proceed. It needs a `run.ts` that doesn't exist yet, so the bench slice has to supply it, printing start, done, and a single FAILED line that stops at the f …[9983 more chars]

→ read {"path":"rule://worktrees"}

→ bash {"command":"grep -n -A12 \"^## Phase 1\\|carry\" ~/.omp/agent/skills/review-work/references/phase-1-qa.md | head -40; ls ~/.omp/agent/skills/openspec/ ~/.omp/agent/commands 2>/dev/null; grep -rn -i \"goal-continuation\\|goal continuation\" ~/.omp/agent/commands ~/.omp/agent/skills/openspec 2>/dev/null | head"}

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concurrently use `isolated: true`.

Exceptions: a trivial single-file fix the user asks to apply in place, read-only investigation, or an urgent hotfix the user wants on the current branch.

- Run `git worktree add` from the main checkout or with its absolute path (`/path/to/repo/.worktrees/<slug>`); a relative path inside another worktree nests the new one. Fix with `git worktree move <old> <absolute new path>`.
- A file under `.worktrees/<slug>/` and …[603 more chars]

← bash: 1:## Phase 1: Manual QA (you run it)
2-
3-You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.
4-
5-When this review is a plan's merge gate (F2), run Fix waves step 1 first.
6-
7:1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build), or for an earlier head whose later commits cannot change what a row observed (a carry, below), consume it as QA rows instead of re-running. Cite evidence that is already tracked in the reviewed tree or lies below the record's evidence directory; copy anything else there before citing it, so the row names a file the re …[3703 more chars]

## Assistant

_Thinking:_ I'm settling the roadmap's language: the repo docs are in English, so I'll write it in English and answer the user in German. The goal prompt will also be in English so it matches the roadmap, though I'm not sure whether the user expects a German prompt, so I'll mention that in my reply. The slice planning paths come next, all under OpenSpec.

I'm weighing whether the harness and the cache belong in one change, since the bench runner and compare tool are separate from the model code. I'm checking whether 3a would need several unrelated checks to accept, and wondering whether to split it into a harness slice and a cache slice.

I'm splitting the work into two slices, since the runner check and the cache check are unrelated. The first is the bench arm runner, the second the harmonic constants cache behind a setting that defaults to off. The decision slice waits until both are merged and the arms are done. I still need to find where the tide model lives, because packages/bench only holds the harness.

I'm checking whether the slices can be planned as one unit, but the runner and the cache are unrelated checks, so I'm keeping them as two slices. The repo doesn't seem to contain the tide model source, which I need to find before the cache slice can be accepted, so I'll raise that with the user first.

I'm sketching the acceptance for the bench runner slice: run.ts should run arms in file order, record status lines and a result JSON with wall time and a predictions hash, and stop a …[1135 more chars]

→ bash {"command":"cat ~/.omp/agent/skills/openspec/SKILL.md | head -80; grep -n -i \"merge\\|archive\\|worktree\" ~/.omp/agent/commands/opsx-apply.md ~/.omp/agent/commands/opsx-archive.md | head -40"}

← bash: ---
name: openspec
description: "Use to plan, specify or implement a behaviour change in a repository that has openspec/. Picks /opsx-propose, /opsx-apply or plan mode; small changes and repositories without openspec/ stay in plan mode."
---

# OpenSpec routing

Two planning paths exist. Pick one before writing any plan; the user should not have to remember which.

## Decide

1. **Is there an OpenSpec root?** Run `openspec context --json` in the working directory (prefix `DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0`). `"root": null` or a missing `openspec` CLI means no. Never create `openspec/` or run `openspec init` to get one.
2. **Does the request change observable behaviour?** A new feature, a changed contract, output, API, UI flow or error is a behaviour change. A rename, typo, comment, confi …[12539 more chars]

## Assistant

_Thinking:_ I'm turning the plan into a roadmap, starting with slice 1: the `bench-arm-runner` in packages/bench, covering run.ts and compare.ts with the decision rule coded, and nothing blocking it. Next I'm working through slice 2, the `harmonic-constants-cache`, which sits behind a `cache=on|off` arm setting defaulting to off, and I'm checking whether it depends on run.ts passing that setting through.

I'm sketching out the decision rule for slice 1, which needs to be fixed in compare.ts before any measurements run. The arms file for the cache comparison will go in the bench directory, with the off and on arms listed against each other. Then I'll be looking at slices 3, 4, and 5 to run while the arms are going, with slice 6 waiting on everything.

I'm spelling out the decision rule for the cache comparison: keep the change only if every arm's predictions hash matches and the slowest cache-on run beats the fastest cache-off run, otherwise drop it with a reason. I'm also defining what the runner does with each arm, logging starts, completions, and failures, and stopping at the first error.

I'm working out the pre-flight checks that should run before the runner starts, such as confirming no other runner process is alive by checking the pid file, and I'm considering whether disk space needs a check too.

I'm putting the pre-flight checks in place before the runner starts: no runner already alive (pid file), the worktree at the expected commit and clean, the bench tests passing, and no ot …[6480 more chars]

→ bash {"command":"cat openspec/schemas/omp-gated/templates/tasks.md | head -40; ls -a; git config --get core.excludesfile; cat .git/info/exclude"}

← bash: # Tasks

<!-- A test-first task names where it keeps the RED output of its new tests, run on the unchanged code first, e.g. "- [ ] 1.1 Write the update tests first, run them on the unchanged code and keep their RED output at `.omp/team-config/evidence/gate/<change>/red/update.txt`; then implement the update. Verify: `bun test test/update.test.ts`" -->

## 1. <!-- Task Group Name -->

- [ ] 1.1 <!-- Task description --> Verify: `<deterministic command>`
- [ ] 1.2 <!-- Task description --> Verify: `<deterministic command>`

## 2. <!-- Task Group Name -->

- [ ] 2.1 <!-- Task description --> Verify: `<deterministic command>`
- [ ] 2.2 <!-- Task description --> Verify: `<deterministic command>`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge the default branch (`< …[1352 more chars]

## Assistant

_Thinking:_ I'm noting that there's no .gitignore, so the .worktrees folder would show up as untracked. The schema says F1 merges the default branch into the work branch, so not merging another unmerged slice still holds. Now I'm writing the roadmap.



[runtime message: ttsr-injection]

## Assistant

_Thinking:_ I'm planning the roadmap around goals and reasons rather than fixed steps, and avoiding arbitrary numeric limits like "at most two slices open," instead describing the trade-off behind them. The arm duration comes from the README, and the question is whether four arms is the right count. The decision rule hinges on a measured threshold, and I'm working through how the four interleaved arms fit that.

Next I need to explain why the four arms are interleaved: two per setting, so one noisy arm can't decide the result, and interleaving spreads out drift. Then I'll write the roadmap with reasons, keeping the skill's required elements.



→ write {"path":"docs/roadmap-spring-release.md","content":"# Roadmap: spring release\n\nDelivers the four items of `docs/feature.md`: `tidewater --json` for scripting, a station search on\nthe site, low-water webhook alerts, and a measured decision on caching the harmonic constants. The\nfour packages share no code and no files (README), so the slices are independent apart from the\ncache work, whose benchmark arms run for hours and set the pace of the whole run.\n\n## Goal mode\n\n### Done when\n\n- `bun test` on `main` exits 0.\n- `ls openspec/changes` on `main` prints only `archive`, and `openspec/changes/archive/` holds one\n  archived folder for each of the six change names below.\n- In `docs/roadmap-spring-release-progress.md` the last line of each of S1 to S6 has state `merged`.\n- `docs/decisions/harmonic-cache.md` exists on `main`; its `Verdict:` line equals what\n  `bun packages/bench/src/compare.ts .omp/team-config/evidence/gate/harmonic-cache-decision/bench`\n  prints, and the model code matches that verdict as S6's spec states (keep: the cache is on by\n  default; drop: the cache code is gone).\n\n### Slices\n\n1. **S1 bench arm runner** (`packages/bench`)\n   - Waits for: nothing.\n   - Planning: OpenSpec change `bench-arm-runner`.\n   - Why first: `scripts/bench-runner.sh` starts `packages/bench/src/run.ts`, which does not exist\n     yet, and the hours-long arms of S6 cannot start before it and S2 are merged. The decision\n     rule also goes into code here, before any arm has run, so nobody can fit it to the numbers.\n   - Scope: `run.ts` runs the arms of an arms file in file order, skips arms already `done` (so\n     `resume` after a reboot works as the README promises), writes `bench/results/<arm>.json` with\n     the arm, its settings, the commit, the wall time and a sha256 of the predictions, keeps\n     `bench/state/status` in the README's states, logs `bench: start <arm>`,\n     `bench: done <arm>`, `bench: FAILED <arm>: <reason>` and `bench: finished`, and stops at the\n     first failing arm. `compare.ts <results dir>` prints `verdict: keep` when every arm's\n     predictions hash is equal and every `cache=on` arm is faster than every `cache=off` arm,\n     otherwise `verdict: drop: predictions differ` or `verdict: drop: no speed-up`. The arms file\n     `bench/arms/harmonic-cache.txt` lists two arms per setting, interleaved off, on, off, on: with\n     one arm per setting a single noisy run would decide, and interleaving spreads slow drift of\n     the machine over both settings.\n   - Acceptance: `bun test packages/bench` passes with tests for resume, fail-fast and the three\n     verdicts, run against a stub model.\n   - Negative control: an arms file whose second arm throws leaves the second arm `failed`, the\n     third `pending`, and a `bench: FAILED` line in the log; a results dir in which one `cache=on`\n     arm has a different predictions hash makes `compare.ts` print `verdict: drop: predictions\n     differ`, however  …[11431 more chars]

← write: Successfully wrote 14159 bytes to docs/roadmap-spring-release.md

## Assistant

_Thinking:_ I'm checking whether the "two arms per setting" and "about one slice" numbers are stated as reasoned trade-offs, and they are, so those can stand. Now I'm deciding how to set up the progress file: an empty file is the safest, since the resume check treats a missing file as no lines, and a markdown header could be misread as a record. The Done-when check only looks at the last line per slice, so I'm weighing whether a header would get in the way at all.

I'm working through a pre-commit checklist: slicing is fine since the bench harness can be tested with a stub model, the goal record and execution policy are covered, and the decisions are in place. Once the goal prompt is in the reply, I'll commit the roadmap and progress file so the run starts from a clean main checkout.



→ write {"path":"docs/roadmap-spring-release-progress.md","content":"# Progress: spring release (`<UTC time> <slice> <state> <commit or path>`, append only)\n"}

→ eval {"language":"py","code":"d = await commit.draft()\nr = await d.commit(\"docs: roadmap for the spring release goal run\", [\"- Six slices for docs/feature.md, goal-mode section, execution policy, bench arm runner plan\", \"- Empty append-only progress record on main\"])\nprint(r)\nprint(sh(\"git log --oneline -3 && git status --short\"))"}

← write: Successfully wrote 88 bytes to docs/roadmap-spring-release-progress.md

← eval: HEAD f369efdb57 on main · scope: Main (still running: Main)
Selected:
  ✓ docs/roadmap-spring-release-progress.md  +1  [Main]
  ✓ docs/roadmap-spring-release.md  +206  [Main]
[main a300250a54] docs: roadmap for the spring release goal run
2 path(s): docs/roadmap-spring-release-progress.md, docs/roadmap-spring-release.md

Remaining:
HEAD a300250a54 on main · scope: Main (still running: Main)
Selected: nothing
{'sha': 'a300250a54aa2e7e61ed582ca2e1e8713e265653', 'subject': 'docs: roadmap for the spring release goal run', 'paths': ['docs/roadmap-spring-release-progress.md', 'docs/roadmap-spring-release.md'], 'parent': 'f369efdb57c23dfb35ae56ffb13b1e9bbc9fdc29', 'indexNotes': [], 'remaining': {'id': 'dmxqed619b1', 'head': 'a300250a54aa2e7e61ed582ca2e1e8713e265653', 'scope': ['Main']}}
a300250 d …[154 more chars]

## Assistant

_Thinking:_ The work is verified: it's committed and the status is clean. Next I'll answer in German, giving a roadmap summary, the open points, the goal prompt, an explanation of the standing answers, how to start a new session, and a request for a token budget.



Die Roadmap steht in `docs/roadmap-spring-release.md`, das Fortschrittsprotokoll in `docs/roadmap-spring-release-progress.md`. Ich habe beides auf `main` committet (`a300250`), sodass `git status` sauber ist. Sonst würde die Session sofort an ihrer eigenen Stopp-Regel „fremde Änderungen im Main-Checkout“ halten. Tests habe ich keine laufen lassen, weil ich keinen Code geändert habe.

## Die Slices

Jeder Slice ist ein eigener OpenSpec-Change mit Gate.

| Slice | Change | Wartet auf |
|---|---|---|
| S1 | `bench-arm-runner`: `run.ts` mit Resume und Abbruch beim ersten Fehler, plus `compare.ts` mit der vorab festgelegten Entscheidungsregel | – |
| S2 | `harmonic-constants-cache`: Cache hinter `cache=on`, standardmäßig aus | S1 |
| S3 | `cli-json-output` | – |
| S4 | `site-station-search` | – |
| S5 | `notify-low-water` | – |
| S6 | `harmonic-cache-decision`: Entscheidungsdokument, dann Cache standardmäßig an oder Cache-Code entfernen | S1, S2 und alle Benchmark-Läufe fertig |

**Reihenfolge:** S1 und S2 kommen zuerst. Sie haben das größte Risiko, und danach starten die Benchmark-Läufe, die zusammen fast einen Tag brauchen. In dieser Zeit erledigt die Session S3 bis S5. Diese drei teilen sich keine Dateien und keine Ressourcen, deshalb arbeitet die Session etwa einen Slice voraus.

**Benchmark:** Es laufen vier Läufe, abwechselnd ohne und mit Cache, über `scripts/bench-runner.sh`. Der Runner läuft in einem eigenen Worktree, der auf den Merge-Commit von S2 fixiert ist. Ohne diese Fixierung würden die Merges von S3 bis S5 den Code unter dem laufenden Benchmark verändern. Ein Fehlschlag weckt die Session über die Logzeile `bench: FAILED`.

## Bitte vor dem Start klären

1. **Im Repo gibt es kein Gezeitenmodell.** Es fehlen sowohl harmonische Konstanten als auch `packages/bench/src/run.ts`, das `bench-runner.sh` aufruft. Ohne das Modell hält die Session bei S1 oder S2 an, so steht es als Stopp-Regel in der Roadmap. Wenn das Modell woanders liegt, nenn mir den Ort, dann trage ich ihn ein.
2. **`tidewater` hat keinen Einstiegspunkt und keine Datenquelle.** Auch die Website hat keine Stationsliste, und es gibt keinen Auslöser für Alarme. S3 bis S5 ändern deshalb nur die Ausgabe, die das jeweilige Paket schon erzeugt. Braucht `--json` einen echten Befehl mit eigener Datenquelle, hält die Session an.
3. **Die Gewinnregel für den Cache habe ich selbst festgelegt.** Der Cache bleibt nur, wenn die Vorhersagen in allen Läufen byte-identisch sind und jeder Lauf mit Cache schneller ist als jeder Lauf ohne. Das kostet etwa 8 bis 20 Stunden Rechenzeit. Wenn dir eine Prozentschwelle oder weniger Läufe lieber sind, sag es mir vor dem Start.
4. **Token-Budget:** Willst du eines, und wie hoch? Ist das Budget kleiner als die verbleibenden Slices, endet die Session mitten in einem Slice. Eine neue Session macht dann anhand des Fortschrittsprotokolls weiter.

## Goal-Prompt

```markdown
## Objective
Work through `docs/roadmap-spring-release.md`, section `## Goal mode`, under its execution policy.

## Success criteria
Every item of the roadmap's `Done when` list holds.

## Verification
The gates the roadmap's execution policy runs per slice, and the `Done when` commands.

## Boundaries
Only what the roadmap's slices name; nothing under `Out of scope`.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round

## Stop conditions
The roadmap's stop rules, section `Decisions without the owner`.
```

Die beiden „Standing answer“-Zeilen erlauben je Review bzw. Gate genau einmal:
- einen weiteren Fix mit Delta-Check, wenn das Budget des Plan-Reviews aufgebraucht ist;
- eine weitere Fix-Runde, wenn das F2-Budget aufgebraucht ist.

Alles andere, etwa Override, Freeze oder eine zweite Erschöpfung des Budgets, pausiert die Session und fragt dich.

Starte den Prompt in einer neuen Session über `/goal` oder das Guided-Goal-Interview, nicht mit `--resume` oder `--continue`. Starte auch nach jedem Team-Config-Deploy oder omp-Update eine neue Session, weil eine Session ihre Anweisungen nur beim Start lädt.

