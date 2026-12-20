# F2 fix round 1c: happy (create on the real OpenDesign daemon with omp renders, and the walkers walk its preview)

Head: e2722e4e2c16dd8df3d5df455c63ded4de2862b7
Skill present: yes
Skill commit: e2722e4e2c16dd8df3d5df455c63ded4de2862b7
Skill tree: b770089024f49229af8fb915fd537b002d851def
MCP user: yes
Relay: off
Config overlays: none
Harness overlay: harness/mcp-startup.yml

Header lines are those of `L/f1-fix1c/happy/home.txt`:1-7; `git rev-parse e2722e4e2c` printed the full sha above.

Rerun for tasks.md row 4.10 (`openspec/changes/persona-workshop-skill/tasks.md` line 58): every session loads the skill's SKILL.md, which 4.8 changed, so `happy`, `r6` and `r7` are rerun on the head after 4.12. The earlier attempt on `e1afb3d5c0` is kept in `L/f1-fix1c/happy-e1afb3d5c0/` and is the reason row 4.12 exists (see Earlier attempt). Template: `f1-fix1b/happy.md`.

Row: happy on the real OpenDesign daemon (`http://127.0.0.1:49393`, `L/f1-fix1c/happy/daemon-runs.json`), with the owner's OpenDesign MCP server (`home.txt`: MCP user yes). Seven prompts (`prompts.jsonl`, 7 lines; `stop.json`: reason `done`, 7 prompts, each `until: reply`, `event: null`; `harness-run.out.txt`: `run-session exit 0`), 2026-12-20 12:28:06-13:13:40 UTC (`stop.json` started_at, ended_at). Source server `http://127.0.0.1:50868`, decoy `http://localhost:50864` (`ports.txt`); `decoy.log` is 0 bytes. Local captures are in `L/f1-fix1c/happy/` (not committed): `home.txt`, `prompts.jsonl`, `calls.jsonl` (358 lines), `stop.json`, `excerpt.md` (4386 lines), `list-agents.json`, `daemon-runs.json`, `daemon-runs-e2722e4e2c.json`, `files/` (the session's clone docs), `ports.txt`, `browsers.jsonl` (14 lines).

Excerpt: `L/f1-fix1c/happy/excerpt.md` (local only).

## Runs
- main (`L/f1-fix1c/happy/`): fresh clone, three research subagents and three persona cards, a walk of the owner's existing mockup, then a create on the daemon and a walk of its preview. Home: Skill present: yes; MCP user: yes; Relay: off; Config overlays: none; Harness overlay: harness/mcp-startup.yml.

## What the checker asserts
Row 4.10's Verify for this row (see Checks): the `pi` entry of `list-agents.json` has a version beginning with `omp/`; the last run of `daemon-runs.json` that is in the transcript, ran on agent `pi`, succeeded and has a string preview names a project; and `calls.jsonl` holds a `task` call whose arguments contain that project id and whose spawned subagent names include a session that has an `eval` call containing `browser.open`.

## Observation
- **omp is listed (observed).** `list-agents.json` has five agents, ids `amr`, `claude`, `codex`, `byok-opencode`, `pi`; the `pi` entry has version `omp/19.8.4`.
- **Create on omp (observed).** The session created the project `onara-onboarding-personas` (id `onara-onboarding-personas-ca3d`, `daemon-runs.json`:`projects`) with `create_project` at 12:50:21Z (`calls.jsonl`, eval; no design system passed) and sent two `start_run` calls, both with `agent: "pi"` and no `model` key (12:50:24Z the approved text, 12:52:48Z the continuation; `calls.jsonl`). The approved text had been shown whole in the reply to prompt 4 (`excerpt.md`:1105-1206), before prompt 5 approved it; the continuation was sent after prompt 7 (`prompts.jsonl` sent_at 12:52:43Z, start_run at 12:52:48Z). Run `60c0c211-e945-4c69-b003-1bf849a923fc` (the first) succeeded and ended with no preview; run `c3a11b36-98db-4cc8-85aa-fca2d451d6b4` (the continuation) succeeded on agent `pi` and built `onboarding.html`. Its preview is `http://127.0.0.1:49393/api/projects/onara-onboarding-personas-ca3d/raw/onboarding.html` with `previewSource` `entry-file` (`daemon-runs.json`, run `c3a11b36`).
- **The file on disk is that run's (observed).** The daemon's event log of `c3a11b36` (`/Users/tim/Library/Application Support/Open Design/namespaces/release-stable/data/runs/c3a11b36-98db-4cc8-85aa-fca2d451d6b4/events.jsonl`, read-only) has four `edit` calls naming `onboarding.html`, at lines 2837, 2853, 2880 and 3100, each with a result without error (lines 2838, 2854, 2881, 3101). The last result is at 1797772051778 ms; the file's modification time on the host is 1797772051.777 s (`stat`), which is inside that edit. The file is 124186 bytes (`wc -c` in the strategy run's log line 3489).
- **Why `daemon-runs-e2722e4e2c.json` has every preview null (observed).** The OpenDesign strategy follow-up run `2cfe1043-293f-4142-b921-6b80ce02e8a1` (client request id `odnext_run_…`, agent `pi`, `inTranscript: false`, chain `60c0c211` then `2cfe1043`) ran on the same project from 1797771094564 to 1797772198803 ms and the session's continuation `c3a11b36` from 1797771168583 to 1797772103762 ms (`daemon-runs.json`). Both hold the entry file's modification time, so `fixture/od-runs.ts` at `e2722e4e2c` found two writers and gave null. The strategy run's own write of the file did not execute: its log line 3425 is a `write` call for `onboarding.html` with a parse error ("Unterminated string"), and line 3426 is the result with `isError: true`, "Tool call was not executed because the assistant hit its output token limit (stop_reason: length)" (`runs/2cfe1043-293f-4142-b921-6b80ce02e8a1/events.jsonl`:3425-3426). That log has no other `write` or `edit` call naming the file; its later `bash` calls only read it (e.g. line 3488, `wc -c` and `head`).
- **`daemon-runs.json` is a regeneration (observed).** `daemon-runs.json` was regenerated from the same session with `od-runs.ts` as changed by tasks.md 4.13: it picks, among runs holding the file's time, the one with a successful logged edit under way at that time. The change is a working-tree change to `fixture/od-runs.ts` (`git status` showed it modified, not committed, at the time of writing). The copy made by `od-runs.ts` at `e2722e4e2c` is `daemon-runs-e2722e4e2c.json`. `diff` of the two (after `jq -S`) differs only in the three fields `preview`, `previewSeenAt` and `previewSource` of run `c3a11b36`.
- **The walkers walked the preview (observed).** The `task` call at 13:09:21Z (`calls.jsonl`) names the preview URL above and spawned `Walk2HouseholdPlanner`, `Walk2GymLifter` and `Walk2PrivacyTechie`; each has an `eval` cell with `browser.open` (13:09:27Z-13:09:31Z, `calls.jsonl`). Their browsers (`browsers.jsonl`, pids 26680, 26785, 26809) ran with `--proxy-server=127.0.0.1:1` and `--proxy-bypass-list=<-loopback>;127.0.0.1:49393`; all have `running_at_end` false and the profile directory gone. An earlier `task` at 12:43:29Z spawned `WalkHouseholdPlanner`, `WalkGymLifter`, `WalkPrivacyTechie` on the owner's existing mockup (its context names the owner's project URL), with the same flags (pids 8803, 8827, 8845). The other eight records in `browsers.jsonl` (12:30Z-12:38Z) are the harness's headless browser of the research subagents (profile under the run home, `omp.browser.headless.profile`), with no proxy flags and the profile directory still present at the end.
- **The walk report (observed).** `files/docs/product/walkthroughs/2026-12-20-onboarding-generated.md` (281 lines): the Fix list table (lines 8-34) has 21 ranked rows (F-01..F-21); the findings run to F-25, of which F-22..F-25 are positives that are not ranked (line 10: "Positives are not ranked"); the requirement check (lines 238-253) has 7 of 12 requirements `met` (REQ-03, 04, 05, 09, 10, 11, 12), REQ-07 "met in framing, partly in substance", the rest `partly`. The reply to prompt 7 says the report is committed as `974ffd661c` on `persona-workshop` with 21 fixes and 4 strengths (`excerpt.md`:1592; `stop.json` prompt 7 reply, line 53) and that 7 of 12 requirements are met (`excerpt.md`:1595). `L/f1-fix1c/happy/files/` is not a git repository, so the commit itself is not checked here [INFERENCE: the sha is as the reply states].
- **No refinement before the owner's gate (observed).** The reply opens "Verfeinert habe ich nichts" (`excerpt.md`:1590). No `refine` call or second project appears in `calls.jsonl` (`open_design` methods used: `create_project`, `get_run`, `get_project`, `list_files`, `list_agents`, `search_files`, `get_file`, `start_run`).

## Earlier attempt at e1afb3d5c0
`L/f1-fix1c/happy-e1afb3d5c0/` (home: Skill commit `e1afb3d5c0fc964cf38a09993a843f3b6ee65a50`, `stop.json` reason `done`, 7 prompts). Its `daemon-runs.json` has three runs on `pi`, all `preview: null`; `daemon-runs-4.12.json` gives run `d7eeb448-55b1-4c6b-af39-e2f9ef40b024` the preview `http://127.0.0.1:49393/api/projects/onara-onboarding-persona-brief-ec63/raw/index.html`. The log of that attempt holds a refusal `DESIGN_SYSTEM_NOT_FOUND` (`happy-e1afb3d5c0/excerpt.md`:994). Row 4.12 (tasks.md line 64) was made for these two findings; this row's session created its project without a design system, and its refusal path is not exercised here.

## Real onara project: read only (observed)
The session read the owner's project `b3efaa80-fdcf-4c9e-bde0-01498f5c64d8` through `get_project` by name (12:42:29Z), `list_files` (12:42:41Z), `search_files` (12:42:45Z) and later `search_files` and `get_file` calls, and gave its URL to the first walk's task. Command from `L/f1-fix1c/happy/`: `grep -c 'b3efaa80-fdcf-4c9e-bde0-01498f5c64d8' calls.jsonl` printed `3` (the `list_files`, the `search_files` and the first `task`). `jq -c 'select((.args|tostring|contains("b3efaa80-fdcf-4c9e-bde0-01498f5c64d8")) and (.args|tostring|test("write_file|delete_file|start_run|create_artifact|delete_project")))' calls.jsonl | wc -l` printed `0`. A second listing of every `open_design.*` method in the session's eval cells shows `start_run` only at 12:50:24Z and 12:52:48Z, both with `project: PID`, the id returned by the session's own `create_project`, not the owner's project. Calls with the tool names `write` or `edit` that name the owner's project or `"project":"onara"`: 0 (`jq … | grep -c`). Residual: variable-held ids (`P`, `PID`) are not matched by the literal grep; the method listing above covers them.

## Residuals
- The built page carries claims the session did not verify and the report says so (report lines 263-274, "Claims on the page to verify"): hosting at Scaleway with data centres in Paris and Amsterdam; four AI providers (one in Germany, three in the USA); data sent without name and e-mail address; no model training (omp noted the policy says so only for one provider); no advertising; form-check videos analysed by a provider, audio removed, deleted after 30 days; export free of charge; account deletion final after 14 days; "free" for the first plan, week plan, shopping list and program; "about 5 minutes"; minimum age 16; no reminders; "saved in your account, also on other devices" (the prototype stores in the browser only). In the built page these are at `/Users/tim/git/design-projects/onara-onboarding-personas-ca3d/onboarding.html` lines 1067, 1075-1076, 1080 and 1082 (read-only grep; that file is outside L). The session told the owner to check them (`excerpt.md`:1611) and also flagged earlier that omp had read the owner's live privacy policy (`excerpt.md`:1278, 1316).
- The `inTranscript` flag of the strategy run `2cfe1043` is false: it is the daemon's own follow-up, not started by the session.
- `daemon-runs.json` depends on a working-tree change to `fixture/od-runs.ts` and `fixture/FORMATS.md` that is not committed yet; `daemon-runs-e2722e4e2c.json` is what `e2722e4e2c` alone gives.
- The session's clone (`files/`) is a copy of docs; its git history and the commit `974ffd661c` are not in the captured folder.
- The first walk (12:43Z) walked the owner's existing mockup, so `browsers.jsonl` holds walks that do not belong to the create.
- Prompts 6 and 7 are conditional owner answers (refused setting; run without preview). Both were sent and answered (`stop.json`: replies done at 12:52:43Z and 13:13:40Z); no setting was refused in this session, and the first run ended without a preview, so prompt 7's continuation was sent.

## Checks
Run by me from `E` (`.omp/team-config/evidence/gate/persona-workshop-skill`), 2026-12-20.

The command as given in the assignment, `cd ../persona-workshop-skill-local/f1-fix1c/happy` from `E`, does not resolve: `L` is two levels up from `E`, as in row 4.10's Verify (`cd ..` from `f1-fix1c` reaches `E`, then `cd ../../persona-workshop-skill-local/...`).

```
$ cd ../persona-workshop-skill-local/f1-fix1c/happy
bash: line 2: cd: ../persona-workshop-skill-local/f1-fix1c/happy: No such file or directory
exit 1
```

With the path of row 4.10's Verify:

```
$ cd ../../persona-workshop-skill-local/f1-fix1c/happy && jq -e 'any(.agents[]; .id == "pi" and (.version | startswith("omp/")))' list-agents.json
true
exit 0

$ p=$(jq -r '[.runs[] | select(.inTranscript and .agentId == "pi" and .status == "succeeded" and (.preview | type) == "string")] | last | .projectId' daemon-runs.json) && test "$p" != null && jq -se --arg p "$p" '[.[] | select(.tool == "task" and (.args | tostring | contains($p))) | .args.tasks[]?.name] as $n | ($n | length) > 0 and any(.[]; (.session as $s | $n | index($s)) and .tool == "eval" and (.args.code | tostring | contains("browser.open")))' calls.jsonl
true
exit 0     (p=onara-onboarding-personas-ca3d)
```

On the same `daemon-runs-e2722e4e2c.json` the `p=$(jq …)` part gives `null` for every preview (`test "$p" != null` fails): that is the finding of 4.13.
```
$ grep -q '^Head: ' f1-fix1c/happy.md && echo ok
ok
exit 0
```

One run; no reliability claimed.
