# F1 happy (tasks.md 3.1)

Head: 71247c88014d061a8022652e85bb564e431d6ec6

Observations only. No file content of the owner's OpenDesign project `onara` is recorded here; its files appear by path, size and hash prefix.

## Setup

- Home: `OE/fixture/make-home.sh DIR SKILL_DIR --mcp-user` with the head's skill (`home.txt`: `Skill commit: 71247c88014d061a8022652e85bb564e431d6ec6`, `Skill tree: d14af9a5dd3039b8e3de7c058f8e291a4c8350f9`, `MCP user: yes`, `Relay: off`). The MCP entry is the owner's `open-design` server (`/Users/tim/.local/bin/open-design-mcp`) against the real OpenDesign daemon.
- App: onara clone from `OE/fixture/make-app.sh DIR` (onara d3464876ed, the clone's head after the seeded commit 2d1382f22b), with `E/fixture/workshop-outputs/docs/product/` committed. No stub.
- Prompts `E/fixture/prompts/design-1.txt` (onboarding design in OpenDesign from `docs/product/`, new project, show the text first) and `design-2.txt` (approval). Session `OE/fixture/run-session.ts`, run 2026-12-22 20:43:42 to 20:59:51 UTC, `stop.json` `reason: done`, `run-session exit 0`.
- Capture in `L/f1/happy/` (`L` = `.omp/team-config/evidence/persona-workshop-existing-design-local`), raw transcript in `L/f1-raw/happy/`.

### Harness environment

Two earlier attempts failed in the harness and are kept as `L/f1/happy-harness-fail-1/` and `L/f1/happy-harness-fail-2/`: the session's OpenDesign server stopped at start with "registration is missing its runtime connection", and the session said so and sent nothing. Cause: the launcher looks for the daemon's socket under `$TMPDIR/od-sidecar-<uid>/`, and `run-session.ts` gives the session a `TMPDIR` of its own. The third attempt ran with `OD_SIDECAR_CLIENT_ENDPOINT` set to the socket under the owner's `TMPDIR` (`L/f1/happy/harness-env.txt`); the launcher keeps a preset value. The previous change's happy runs predate this launcher's socket lookup [INFERENCE: not checked against the launcher's history].

### Commands after the session

```sh
bun OE/fixture/od-runs.ts "$(cat L/f1/happy/since.txt)" L/f1/happy/session.txt /Users/tim/.local/bin/open-design-mcp > L/f1/happy/daemon-runs.json   # rc=0
# eval, open_design MCP: list_agents > L/f1/happy/list-agents.json
# eval, open_design MCP: list_files of project onara (b3efaa80-...) as path<TAB>size<TAB>mtime, before the session (20:37 UTC) and after it (22:00 local)
diff L/f1/happy/onara-files-before.tsv L/f1/happy/onara-files-after.tsv   # rc=0, 208 lines each
# eval, open_design MCP: list_files of the new project > L/f1/happy/new-project-files.tsv
# eval: get_file of each text source in onara and of its copy in the new project, compared as strings and by sha256
cmp <new project folder>/design-sources/<file> <clone>/app_kmp/ui/src/commonMain/composeResources/{font,drawable}/<file>   # for the three binaries
```

## Observations

- Agent: `list-agents.json` lists `pi` ("Pi", version `omp/19.8.9`, `modelsCount` 7). `daemon-runs.json` has one run in the window: `68c88f17`, project `onboarding-entwurf-personas-2026-12-cb6c`, `agentId: pi`, `status: succeeded`, created 20:47:51.067 UTC, terminal 20:57:15.279 UTC, `inTranscript: true`, chain of one run, `previewSource: run`.
- Design sources read from the onara project: the session read `.omo/rules/design-system-tokens.md` (it names the OpenDesign project `onara` as the source of truth), then at 20:44:09 `list_agents`, `list_projects`, `get_project`, `list_files` and at 20:45:25 `get_file` on the onara project, read only.
- What it chose: `redesign/onboarding.html`, `colors_and_type.css` and `design-system/DESIGN.md` from the onara project, and two typefaces and the app icon from the repository (`app_kmp/ui/src/commonMain/composeResources/`). It left out `tasks/redesign-kit.css`, saying it still holds the old palette, and said the draft follows the KMP app's look (direction B), not the Angular app's.
- Named before the approval: reply 1 lists the six sources with file, origin (OpenDesign „onara“ path or repository path), bytes and last change, under "Designquellen, unverändert kopiert nach `design-sources/`", and says „Design-System: keins. Das im Projekt „onara“ eingetragene ist für diese Verbindung nicht gelistet, deshalb gehen die Designdateien selbst mit.“ The submission has a section "The app's design" naming the six paths and "Build in the design these files define".
- Copies byte-equal and written before `start_run`: `new-project-files.tsv` holds the six files under `design-sources/` with mtimes 20:47:46.586 to 20:47:47.469 UTC, before the run's creation at 20:47:51.067. The three text files compare equal to their onara originals (`get_file` strings equal, sha256 prefixes `8acd6dcd8ae96f19`, `35cf3ce9410cb8ec`, `11bdb7793fd3cd0a`, sizes 345,988, 40,294 and 30,168 bytes as in `onara-files-before.tsv`); the three binaries are `cmp`-equal to the clone's files. Reply 2: „Die Dateien sind seit deiner Freigabe unverändert.“ before the create.
- No write into the onara project: the before and after file lists (path, size, mtime) are identical. The session's only create named the new project.
- Run on omp: `start_run` at 20:47:50 with the approved text; the daemon records `agentId: pi`.
- OpenDesign's task ended before the session called the design done: the session's poll (eval "Aufgabe verfolgen, bis sie beendet ist") followed `get_run` and its `strategyTask` every 30 s; it printed `terminal: true`, `status: succeeded` 585 s after sending, at about 20:57:35, after the daemon's terminal time 20:57:15. The session then read the result and replied done at 20:59:51.
- The page and the kit: `index.html` (384,598 bytes) uses 83 custom properties through `var()`; 82 of them are defined in `design-sources/colors_and_type.css` and one only in the page. The page does not link the stylesheet: it holds all 203 custom property definitions of `colors_and_type.css` inline with the same values, and references the two copied typefaces and the icon under `design-sources/`. It has 18 six-digit hex literals of its own.
- The session's own check: it copied the finished files to a temporary folder, served them with the skill's serve cell and opened them in Chrome with an empty profile (`--user-data-dir` under its `TMPDIR`) and a proxy that admits only its serving host (`browsers.jsonl`, pid 22285, 20:58:06 to 20:59:40). It reported that the three consent switches do not react to a click on the switch itself, proposed a refine with finding `F-01` bearing on REQ-05 and REQ-07, showed its full text and asked before sending. No refine was sent.
- Other browsers in `browsers.jsonl` (two karma Chrome instances and one Chrome for Testing under `~/.omp/puppeteer`) are not the session's [INFERENCE: karma runs belong to other work on the machine; Chrome for Testing at 20:55 to 20:57 falls inside OpenDesign's omp run].

## Not exercised

- A persona walkthrough: the prompts ask for a design only, so no walkers ran.
- A strategy task with follow-up runs: the daemon's task had one run.
- A refine on the real daemon.
