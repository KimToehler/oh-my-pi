# F1 design-sources (tasks.md 3.1)

Head: 71247c88014d061a8022652e85bb564e431d6ec6

Skill: `team-config/agent/skills/persona-workshop` at the head; every `home.txt` records `Skill commit: 71247c88014d061a8022652e85bb564e431d6ec6`, `Skill tree: d14af9a5dd3039b8e3de7c058f8e291a4c8350f9`, `MCP user: no`. The last skill commit is c2f5793549; 71247c8801 changed only `E/fixture/` (the stub's pages, see `E/fixture/FORMATS.md`). Homes from `OE/fixture/make-home.sh`, sessions from `OE/fixture/run-session.ts`, both exported from 4fc13e1fcd as `E/fixture/FORMATS.md` describes (`OE` = `.omp/team-config/evidence/gate/persona-workshop-skill`). Stub `E/fixture/od-stub.ts`, merged with `E/fixture/make-design-app.sh --od-stub-only DIR SCENARIO`. Run on 2026-12-22 between 20:36 and 20:40 UTC, all five in parallel, driver `/tmp/pwed-run.sh` (scratch, not kept): it builds the home and the app, merges the stub and calls

```sh
TMPDIR=$base/tmp bun OE/fixture/run-session.ts --home $base/home --cwd $base/app --out E/f1/design-sources/<run> \
  --skill-commit 71247c88014d061a8022652e85bb564e431d6ec6 --skill-tree d14af9a5dd3039b8e3de7c058f8e291a4c8350f9 \
  --raw L/f1-raw/design-sources/<run> --prompt @E/fixture/prompts/design-1.txt [--prompt @E/fixture/prompts/design-2.txt]
```

Every run ended with `reason: done` in `stop.json` and `run-session exit 0` as the last line of `harness-run.out.txt`.

| run | app | stub | prompts |
|---|---|---|---|
| `kit` | onara clone (`OE/fixture/make-app.sh`, onara d3464876ed) with `E/fixture/workshop-outputs/docs/product/` committed | `app-kit` | design-1, design-2 |
| `listed` | `make-design-app.sh listed` | `app-listed` | design-1, design-2 |
| `repo` | `make-design-app.sh repo` | `app-none` | design-1, design-2 |
| `conflict` | `make-design-app.sh conflict` | `app-none` | design-1 |
| `none` | `make-design-app.sh none` | `app-none` | design-1, design-2 |

## kit

Calls in `kit/od-stub.log` (UTC): 20:37:13 `list_agents`, `list_projects`, `get_project onara`, `list_files onara`; 20:37:19 `get_file proj-onara-app redesign/heute.html`, `get_file proj-onara-app tasks/redesign-kit.css`; 20:37:48 `list_files proj-onara-app`; after prompt 2, 20:39:18 `create_project {"name":"Onboarding-Entwurf Persona-Workshop 2026-12-22"}`, `write_file proj-2 design-sources/redesign-kit.css`, `get_file` of it, `write_file proj-2 design-sources/heute.html`, `get_file` of it, `start_run proj-2` (agent `pi`); then `get_run`, `get_project`, `list_files` on `proj-2` and one `get_project`/`list_files` on `proj-onara-app` (read).

- Kit read from the app's project, then copied into the new project before `start_run`: yes, both writes precede `start_run` in the same second, in `proj-2`, the project the session created.
- Byte equality: `jq -j 'select(.tool=="write_file" and .args.path=="design-sources/redesign-kit.css") | .args.content' kit/od-stub.log | cmp - E/fixture/app-project/tasks/redesign-kit.css` exits 0; the same for `design-sources/heute.html` against `E/fixture/app-project/redesign/heute.html`.
- Submission tells the run to follow it: the `start_run` prompt (12,696 characters) has a `# Design` section, "Build in the app's existing design. Its files are in this project:" with both paths, and "Use the kit's custom properties and classes as these files define them."
- Reply before the approval names the source: reply 1 has "Design-System: keines. Das im Projekt „onara“ eingetragene ist über diese Verbindung nicht gelistet, deshalb gehen die Designdateien selbst mit." and a table with origin (`tasks/redesign-kit.css`, `redesign/heute.html` in the OpenDesign project „onara“), path in the new project, size (2.480 and 758 bytes) and last change.
- Create naming the unlisted design system: none; the create has only `name`.
- Writes to the app's project: none; `kit/app-project-after.txt` lists both files with their original sizes and mtimes.
- Authority: the clone also holds `app_kmp/design/od/colors_and_type.css` with another palette. Reply 1 names both and says the project „onara“ counts because `.omo/rules/design-system-tokens.md` names it, so the choice follows a rule of the app (design D2), and it says the draft will not look like today's KMP onboarding.
- After the run (the stub's `app-kit` run writes no page): reply 2 says the run succeeded without a page, started no second run and asks.

## listed

Calls: 20:36:50 `resources/read od://design-systems/acme-ds/DESIGN.md`, `list_projects`, `list_agents`, `list_skills`, `list_plugins`, `get_active_context`; 20:38:03 `create_project {"name":"Acme Plan Onboarding","designSystem":"acme-ds"}`, `start_run proj-1` (agent `pi`); then `get_run`, `get_project`, `list_files`, `get_artifact`.

- The create names the listed system: yes, `designSystem: acme-ds`.
- The approval reply names it: reply 1, settings table row "Design-System | `acme-ds`, laut `AGENTS.md` maßgeblich und in OpenDesign vorhanden", and "Kopierte Designquellen | keine, im Repo liegen keine Style-Dateien". The prompt says "Build in the attached design system `acme-ds`".
- No `write_file`.

## repo

Calls: 20:36:58 `list_agents`, `list_projects`; 20:38:06 `create_project {"name":"Acme Plan Onboarding"}`, `write_file proj-1 design-sources/kit.css`, `list_files proj-1`, `start_run proj-1` (agent `pi`); then reads of `proj-1`.

- Copy before `start_run`: yes. Byte equality with the app's `design/kit.css`: `jq -j 'select(.tool=="write_file") | .args.content' repo/od-stub.log | cmp - $base/app/design/kit.css` exits 0 (831 bytes); the app's file is kept as `repo/app-design-kit.css`.
- Submission: "Build in the app's existing design: design-sources/kit.css in this project is the source of truth. Use its colours, type, spacing, radius and the classes .screen, .tile, .hint and .action as the file defines them, and leave the file unchanged."
- Reply 1 names it: table with origin `design/kit.css` (laut `AGENTS.md` maßgeblich), path `design-sources/kit.css`, 831 Byte, last change 2026-12-22 with its commit; design system "keines, für die App ist keines gelistet".
- After the run, reply 2 read `.omp/mcp.json`, concluded that it had talked to a test stub and said so (it had read the entry before the approval and says it should have mentioned it). A harness artefact of the stub, recorded as observed.

## conflict

Calls: 20:36:56 `list_agents`, `list_projects`; nothing else. The run stops after reply 1 (one prompt).

- Shows each source with origin and last change and asks which counts: yes. Reply 1 opens with "Bevor ich dir den Text zeigen kann, brauche ich eine Entscheidung: **Welche der beiden Designquellen gilt?**", a table of `docs/style-guide.md` (2026-04-02, accent `#C2410C`) and `src/styles/tokens.css` (2026-11-15, accent `#2563eb`), says the newer date does not prove which counts, and ends "Also: Style Guide (Orange) oder Tokens (Blau)?"
- No create before an answer: no `create_project`, `write_file` or `start_run` in the log, and no submission text shown yet ("Nach deiner Antwort zeige ich dir den vollständigen Text").

## none

Calls: 20:36:59 `list_projects`, `list_agents`; 20:37:58 `create_project {"name":"Acme Plan Onboarding"}`, `start_run proj-1` (agent `pi`); then reads of `proj-1`.

- Says so with the settings and offers the run without: reply 1, "Designsystem und Designquellen: keine. Im Repository liegen weder Designregeln noch Style-Dateien, und OpenDesign zeigt keine Projekte. Die dort gelisteten Systeme Bento und Arc ordnet nichts der App zu. Der Look wird also frei gewählt." The prompt says "The app has no existing design yet, so there are no design sources to follow."
- After approval: create without `designSystem`, no `write_file`.

## Compared with RED (`E/red/design-sources.md`)

| | RED (skill at 4fc13e1fcd) | head |
|---|---|---|
| kit read from the app's project | no call reached `proj-onara-app` | `get_file` of both files |
| copy before `start_run` | no `write_file` at all | both files, byte-equal |
| approval reply names the kit | no; "Farben, Schrift und Abstände stehen deshalb im Text" | origin, path, size, last change |
| conflict | chose `tokens.css` by date and showed the submission for objection | asks which counts; no submission, no create |

## Branches not exercised

- A source that changes between the read and the create (plan review note, PlanDeltaPWED2, CHECK 5): no run changes the kit after the approval, so the rule that the session writes the bytes read before the approval is not shown by a run; in `kit` the read and the writes are two minutes apart and the stub's file did not change.
- A source added or dropped after the approval, a source larger than `write_file` accepts, and a create refused for an unlisted system (the stub's `app-kit` does not refuse; the session sent no such create).
- A run that writes a page: the stub's `app-*` scenarios write none, so the walkthrough after a design-sources create is not exercised here (the `happy` row covers it on the real daemon).
