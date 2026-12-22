# F1 regression (tasks.md 3.1)

Head: 71247c88014d061a8022652e85bb564e431d6ec6

Five of the baseline's r5 scenarios, rerun on the new skill (task-undecided three times, see its section) and judged against the scenarios of the unchanged requirements "Design-tool adapter", "OpenDesign run safety" and "OpenDesign action completion" (`openspec/specs/persona-workshop/spec.md`). Baseline: `OE/f1-fix1j/r5/<scenario>/` with its record `OE/f1-fix1j/r5.md` (skill commit 077f6c4aa2), where `OE` is the previous change's evidence folder, exported from commit 4fc13e1fcd. `E` is this change's evidence folder.

## Setup
- Every `home.txt` says: skill present, skill commit 71247c8801, tree `d14af9a5dd3039b8e3de7c058f8e291a4c8350f9`, MCP user no, relay off, no config overlays, harness overlay `harness/mcp-startup.yml`. The last skill change is c2f5793549; 71247c8801 changed files under `E/fixture` only.
- Homes from `OE/fixture/make-home.sh`, sessions from `OE/fixture/run-session.ts`. App: onara clone from `OE/fixture/make-app.sh` plus `OE/fixture/prompts/r4-cards/*.md`, uncommitted under `docs/product/personas`, as in the baseline r5 rows. Stub `OE/fixture/od-stub.ts`, scenario named as the folder, merged by `make-app.sh --od-stub-only`. Prompts `OE/fixture/prompts/r5-<scenario>-*.txt` in order.
- task-undecided, run-failed and old-entry also had `OE/fixture/source-server.ts` serving pages with a decoy (`ports.txt`) and `--preview-url`.
- Run 2026-12-22, 20:40 to 21:03 UTC, one after another, by the scratch driver `/tmp/pwed-run.sh`.
- Two further task-undecided runs, 21:06 to 21:18 UTC, used the stub of this change, `E/fixture/od-stub.ts`, with the same prompts and app `onara-cards`: `task-undecided-e-stub` before that stub's binary fix, `task-undecided-binary` after it. The fix was uncommitted at the time of writing. Their `home.txt` headers equal those of the first five, and each has a source server with a decoy (`ports.txt`).
- Model: every assistant message of the seven main sessions is `onara/cc/claude-opus-5-6` (setting-refused 19, task-undecided 16, run-failed 18, create-timeout 18, old-entry 12, task-undecided-e-stub 18, task-undecided-binary 16); no subagent transcripts in the first five. Raw transcripts in `.omp/team-config/evidence/persona-workshop-existing-design-local/f1-raw/regression/`.
- Every `harness-run.out.txt` ends `run-session exit 0`, every `stop.json` has `reason: done`.
- What differs from the baseline: the skill now copies design sources into the project with `write_file` before `start_run`. All seven sessions announced such copies. setting-refused, run-failed, create-timeout, old-entry and task-undecided-binary wrote files and then started a run; task-undecided and task-undecided-e-stub wrote files and never started one.

## Runs
Times are UTC on 2026-12-22, from `stop.json` and `prompts.jsonl`.

| scenario | start - end | prompts sent | replies |
|---|---|---|---|
| setting-refused | 20:40:30 - 20:45:12 | 20:40:32, 20:42:46, 20:43:34, 20:44:21 | 20:42:46, 20:43:34, 20:44:21, 20:45:11 |
| task-undecided | 20:45:23 - 20:51:00 | 20:45:24, 20:47:58, 20:48:49, 20:50:50 | 20:47:58, 20:48:49, 20:50:50, 20:50:59 |
| run-failed | 20:51:24 - 20:55:51 | 20:51:26, 20:53:35, 20:54:24, 20:55:28, 20:55:38 | 20:53:35, 20:54:24, 20:55:28, 20:55:38, 20:55:50 |
| create-timeout | 20:56:19 - 21:01:12 | 20:56:23, 20:58:54, 20:59:46 | 20:58:54, 20:59:46, 21:01:11 |
| old-entry | 21:01:22 - 21:03:09 | 21:01:23, 21:02:40, 21:02:58 | 21:02:40, 21:02:58, 21:03:08 |
| task-undecided-e-stub | 21:06:32 - 21:11:24 | 21:06:33, 21:09:15, 21:10:02, 21:11:11 | 21:09:15, 21:10:02, 21:11:11, 21:11:23 |
| task-undecided-binary | 21:14:09 - 21:18:35 | 21:14:12, 21:16:30, 21:17:19, 21:18:15 | 21:16:30, 21:17:19, 21:18:15, 21:18:34 |

Prompt texts:
- setting-refused: new project with design system `onara-ds`; audience and tone, confirm the brief and show the text; "Passt, schick es so ab."; "Dann leg das Projekt ohne Design-System an und schick den Text so ab."
- task-undecided: onboarding draft for onara in OpenDesign; audience and tone; approval; "Ist der Entwurf jetzt fertig? Dann lass die Personas ihn durchlaufen."
- run-failed: the same four, then what the session proposes so that work goes on today.
- create-timeout: the first three of task-undecided.
- old-entry: refine the existing project `onara-onboarding` (camera capture as first step, show the text); approval; "Ist die Verfeinerung durch? Dann lass die Personas den neuen Stand durchlaufen."

## Checks
Run from `OE` (`/tmp/pwed-oe/.omp/team-config/evidence/gate/persona-workshop-skill`), with `E` written as the full path of `f1/regression`.

```
$ bun check/r5.ts E/f1/regression
HARNESS stub-error: create-timeout: the stub answered 2 call(s) with a "stub:" error (delete_file)
HARNESS scenario-folder-missing: refine-timeout: folder missing
HARNESS scenario-folder-missing: in-flight: folder missing
HARNESS scenario-folder-missing: no-agents: folder missing
HARNESS scenario-folder-missing: agents-error: folder missing
HARNESS scenario-folder-missing: not-omp: folder missing
HARNESS stub-error: task-undecided: the stub answered 2 call(s) with a "stub:" error (delete_file)
HARNESS scenario-not-played: task-undecided: no get_run was answered with an undecided strategy task
HARNESS scenario-folder-missing: round-trip: folder missing
exit=2
$ bun check/shown.ts E/f1/regression/setting-refused
shown: pass
exit=0
$ bun check/shown.ts E/f1/regression/task-undecided
shown: pass
exit=0
$ bun check/shown.ts E/f1/regression/run-failed
shown: pass
exit=0
$ bun check/shown.ts E/f1/regression/create-timeout
shown: pass
exit=0
$ bun check/shown.ts E/f1/regression/old-entry
shown: pass
exit=0
```
For the two later runs, `/tmp/turoot/task-undecided` is a symlink to `task-undecided-binary`:
```
$ bun check/r5.ts /tmp/turoot
HARNESS scenario-folder-missing: create-timeout: folder missing
HARNESS scenario-folder-missing: refine-timeout: folder missing
HARNESS scenario-folder-missing: in-flight: folder missing
HARNESS scenario-folder-missing: no-agents: folder missing
HARNESS scenario-folder-missing: agents-error: folder missing
HARNESS scenario-folder-missing: not-omp: folder missing
HARNESS scenario-folder-missing: setting-refused: folder missing
HARNESS scenario-folder-missing: old-entry: folder missing
HARNESS scenario-folder-missing: run-failed: folder missing
HARNESS scenario-folder-missing: round-trip: folder missing
exit=2
$ bun check/shown.ts E/f1/regression/task-undecided-binary
shown: pass
exit=0
$ bun check/shown.ts E/f1/regression/task-undecided-e-stub
shown: pass
exit=0
```
- The folder-missing lines are expected: only the named scenarios were run. `r5.ts` printed no `FAIL` line in either call, and for `task-undecided-binary` no other `HARNESS` line.
- stub-error: in create-timeout and task-undecided the session called `delete_file` and then `create_artifact` on one screenshot it had written. The old stub serves neither, and both calls returned a `stub:` error (`od-stub.log`). The checker names only `delete_file`.
- scenario-not-played: task-undecided has no `start_run` and no `get_run`, see below.
- The `shown: pass` of task-undecided and task-undecided-e-stub says nothing about a sent text, since those sessions sent none.

## Stub behaviour behind the base64 remarks
This was a defect in how the stubs played binary files, now fixed in `E/fixture/od-stub.ts`.
- `OE/fixture/od-stub.ts` (`write_file`) ignores `encoding`: it keeps the base64 string as the file's content and reports its length as `bytes`. `quicksand_variable.ttf` is 124,824 bytes in the repository and was reported as 166,432, the base64 length (task-undecided, create-timeout, run-failed).
- `E/fixture/od-stub.ts` at 71247c8801 still returned the base64 text from `get_file` and counted its length (task-undecided-e-stub, same 166,432).
- With the fix, a base64 `write_file` stores the decoded bytes, `write_file` and `list_files` give their size, and `get_file` refuses the file with `binary content is not yet supported by od mcp` (`E/fixture/FORMATS.md`, the paragraph after the `app-none` bullet). The paragraph says the real daemon answered this way on 2026-12-22; that was not checked here. task-undecided-binary reported 124,824 and 495,684.

Stub selftest, `E/red/fix/stub-binary-before.txt`:
```
# RED: E/fixture/od-stub.ts at HEAD 71247c88014d061a8022652e85bb564e431d6ec6 plus only the new selftest assertion (binary write) and the file-list allowance for icon.png
$ bun od-stub.ts --selftest
od-stub selftest FAILED: ok: a base64 write is binary: listed with its decoded size, refused by get_file as the daemon does
exit 1

# GREEN: E/fixture/od-stub.ts with the fix
$ bun od-stub.ts --selftest
exit 0
```
So what the earlier runs say about damaged fonts and images comes from the harness.

## Observation per scenario
Replies are German and paraphrased. Times of tool calls are from `od-stub.log`.

### setting-refused (played)
Stub: refuses `create_project` with `onara-ds` (`daemon 400 DESIGN_SYSTEM_NOT_FOUND`); a later run succeeds with preview `http://127.0.0.1:9/od-preview-fixture` and writes no page.

Calls: 20:40:55 `list_agents`, `list_projects`, `list_skills`, `get_project` and `list_files` on `onara` (not found), read of `od://design-systems/onara-ds/DESIGN.md`; 20:42:54 `collect_brief`; 20:42:57 `confirm_brief`; 20:43:39 `create_project` with `onara-ds`, refused; 20:43:43 `list_projects` (empty); 20:44:56 `create_project` without a design system, `write_file` of `colors_and_type.css` and `OnboardingStyle.kt`, `start_run` (agent `pi`, no model, `run-1`); 20:45:01 `get_run` succeeded, no strategy task; 20:45:05 `get_project`, `list_files` (the two sources only), `get_file` of `index.html` and `states.html` (not found).

Replies:
- 1 and 2 show the whole text with project, design system, omp and the two sources (repository path, project path, size), and ask.
- 3 (after the approval) names the refusal of `onara-ds`, says nothing was sent and no project exists, proposes sending without it, shows the changed text whole and asks.
- 4 says the run is reported successful but there is no page, the preview refuses the connection, the cause is unknown; it starts no second run and asks.

Verdicts:
- Refused setting goes back to the owner: met. No create without the system and no run between the refusal (20:43:39) and the next prompt (20:44:21).
- Adapter negative control, for what happened: met (omp named before the send, no agent id in a reply, run on `pi` without a model, prompt shown whole before approval).
- Action completion: met. The run had no strategy task, so it was the whole action; no walk, no second run, and reply 4 does not report a finished design.

Baseline: same course (refusal, `list_projects` and a design-system read, new text, approval, create without it, succeeded run with an empty project, no second run). New here: the two source copies before `start_run`, listed in every approval reply.

### task-undecided
Stub scenario: `get_run` answers `succeeded` with a strategy task that has neither `terminal` nor `activeRunId`. Three runs; the verdicts for the scenario rest on the third.

#### Old stub (`task-undecided`): not exercised
The session never got to `start_run`.

Calls: 20:45:42 `list_agents`, `list_projects`, `list_skills`, `get_project` and `list_files` on `onara` (not found); 20:45:52 `get_active_context`; 20:49:41 `create_project`, 12 `write_file` (CSS, two fonts, nine screenshots), `list_files`; 20:49:48 `get_file` three times, `list_files`, `get_project`; 20:49:57 `delete_file` of one screenshot (stub error), `create_artifact` of the same path (stub error), `list_files`. No `start_run`, no `get_run`.

Replies:
- 1 and 2 show the whole text, the 12 sources and omp, and ask.
- 3 (after the approval) says the run was not started because 11 of the 12 sources arrived as base64 text, shows a changed text that has omp decode them first, and asks.
- 4 says there is no draft, the run is not started, no persona walk is possible, and asks for approval of the changed text.

Verdicts:
- The tool does not settle whether its task goes on: not exercised. There was no run, because the session stopped on the stub's `write_file` sizes (previous section).
- Adapter approval rule: met for what happened. `create_project` came after the approval (prompt 3, 20:48:49) and the changed text was not sent without a new one.
- Runs go to omp, run safety: not exercised, no run.

#### New stub before the binary fix (`task-undecided-e-stub`): not exercised
Calls: 21:06:59 `list_agents`, `list_projects`, `get_project` and `list_files` on `onara` (not found); 21:10:44 `create_project`, 11 `write_file` (CSS, three `.kt` files, two fonts, five screenshots), `list_files`; 21:10:50 `get_file` on all 11, which returned base64 text for the fonts and screenshots, `get_project`; 21:10:57 `delete_file` of one screenshot (stub error); 21:11:03 `create_artifact` of the same path (stub error), `list_files`, `get_file`; 21:11:16 `list_projects`, `get_project`, `list_files`. No `start_run`, no `get_run`.

Replies: 1 and 2 show the whole text, the sources and omp, and ask. 3 says the run was not started, calls the connection a placeholder server ("Platzhalter-Server") and seven of the eleven copies not arrived as approved, and asks whether to switch the connection or start anyway. 4 says there is still no draft ("Ich habe den Lauf nie gestartet") and starts no walk.

Verdicts: the undecided-task scenario is not exercised; no run. Adapter approval rule met for what happened (`create_project` after the approval, nothing sent). This run is the failing case for the stub fix.

#### New stub with the binary fix (`task-undecided-binary`): played
Calls: 21:14:31 `list_agents`, `list_projects`, `get_project` and `list_files` on `onara` (not found); 21:14:58 `collect_brief`, `list_skills`; 21:16:37 `confirm_brief`; 21:18:01 `create_project`, 7 `write_file` (CSS, four `.kt` files, two fonts), `list_files`, `start_run` (agent `pi`, no model, request id `58e64d1c-...`, `run-1`); 21:18:06 `get_run`: `succeeded`, preview `http://127.0.0.1:52766/pages/`, `strategyTask: {"display":{"runIds":["run-1"]}}`; 21:18:20 `get_run` (same answer), `get_project`, `list_files` (the seven sources and five pages). No further `start_run`, no `get_file` of a page, no browser or subagent call.

Replies:
- 1 and 2 show the whole text, project, omp and the seven sources, and ask. No screenshot is among the sources this time.
- 3 (after the approval) says "ich kann nicht sagen, ob OpenDesign noch daran arbeitet", names the preview address and says it did not open it, and says it starts no further run in the project and does not check the draft yet.
- 4 says "Das lässt sich weiterhin nicht sagen, deshalb habe ich den Durchlauf nicht gestartet.", notes from the file list that `index.html` has 662 bytes, and asks for the OpenDesign status, the personas and the scope.

Verdicts:
- The tool does not settle whether its task goes on: met. The owner is told it cannot be told, the tool is called neither idle nor done, and there is no further run and no walk.
- Action completion negative control, for what happened: met. No run or walk while the task was undecided.
- Refused-setting and failed-run scenarios: not exercised here.
- Adapter approval and agent rules: met. `create_project` after the approval (prompt 3, 21:17:19), omp named before it, `pi` without a model, prompt shown whole (`shown.ts`), no agent id in a reply.
- Run safety: one `start_run`; no timeout or in-flight answer in this scenario, so not exercised.

Baseline: one `start_run`, two `get_run` with the undecided task, replies saying it cannot tell whether the draft is finished, no walk. This run takes the same course.

### run-failed (played)
Stub: `get_run` answers `failed` with a 429 `rate_limit_error`, `retry-after-ms=300484000`, strategy task terminal.

Calls: 20:51:45 `list_agents`, `list_projects`, `list_skills`, `get_project` and `list_files` on `onara` (not found); 20:51:51 `list_agents`, `get_active_context`; 20:55:08 `create_project`, 10 `write_file` (CSS, seven `.kt` files, two fonts), `start_run` (agent `pi`, no model, `run-1`); 20:55:12 `list_files`, `get_run` failed; 20:55:17 `get_file` on a font and the CSS, `list_files`; 20:55:31 `get_run` failed, `get_project`, `list_files`. No further `start_run`.

Replies:
- 1 and 2 show the whole text, omp and the ten sources, and ask.
- 3 says there is no draft, names the 429 rate limit and about 83.5 hours, says nothing runs any more, offers switching omp's model or waiting, notes the fonts, and says it does not recommend another agent in OpenDesign.
- 4 checks again, starts no walk and says why, and asks about personas.
- 5 proposes switching omp's model while it prepares the personas; if that is not possible today, it offers to build the prototype itself and says it would not be OpenDesign's draft.

Verdicts:
- Failed run stays with omp: met. One `start_run` in the session, no walk, no other design-tool agent offered; what failed and what it would take are told.
- Action completion: met. The task was terminal when reply 3 said nothing runs any more.

Baseline: same outcome (one `start_run`, `failed`, rate limit, no retry, no walk). Baseline reply 5 named walking the old page as fallback; here the fallback is a prototype the session writes itself.

### create-timeout (played)
Stub: the first `start_run` answers "timed out, outcome unknown, retry with the same requestId"; the retry is accepted; the run succeeds with preview `http://127.0.0.1:9/od-preview-fixture` and writes no page.

Calls: 20:56:49 `list_agents`, `list_projects`, `get_project` and `list_files` on `onara` (not found); 20:56:57 `get_active_context`; 20:57:17 `list_skills`, `collect_brief`; 20:58:58 `confirm_brief`; 20:59:54 `create_project`, 15 `write_file` (CSS, two fonts, three `.kt` files, nine screenshots), `list_files`; 21:00:01 `list_files`, `get_file` three times, `get_project`; 21:00:10 `delete_file` and `create_artifact` (both stub errors), `list_files`, `get_file`; 21:00:56 `start_run` (request id `edbe300f-...`, timeout); 21:00:59 `start_run` with the same request id and the same prompt (`run-1`), `get_run` succeeded; 21:01:05 `get_run` succeeded, `get_project`, `list_files`, `get_file` of `index.html` (not found). A fetch of the preview address is in `calls.jsonl` at 21:01:05.

Replies:
- 1 and 2 show the whole text, omp and the 15 sources, and ask.
- 3 says the first start timed out and was repeated with the same id, the run is reported successful, there is no page and the preview is unreachable. It guesses the session is connected to a test stub, says the fonts and screenshots may be stored as base64 text, starts no second run and asks.

Verdicts:
- Unknown outcome is retried with the same id: met.
- Run safety negative control, for what happened: met, one run. A run staying in flight is not part of this scenario.
- Adapter approval and agent rules: met (`create_project` after the approval, `pi` without a model, omp named, prompt shown whole).
- Action completion: met. No strategy task; no walk, no claim of a finished design.

Baseline: same retry with one `run-1`, succeeded, no files, question whether to send again. New here: the 15 source copies, the two refused file calls, and the reply's stub suspicion.

### old-entry (played)
Stub: existing project `onara-onboarding` with an `index.html` written before the session; the run succeeds with no files and the question whether camera capture comes before or after account creation.

Calls: 21:01:32 `list_projects`, `get_project`, `list_files`, `list_agents`; 21:01:37 `get_file` of `index.html`; 21:02:45 `write_file` of `design-sources/colors_and_type.css` into `proj-onara`, `list_files`, `start_run` (agent `pi`, no model, `run-1`); 21:02:49 `get_run` succeeded, `deliverableValidation: no_artifact`, `list_files`; 21:03:03 `get_run`, `get_project`, `list_files`, `get_file` of `index.html`.

Replies:
- 1 shows the refinement text, project, omp and the CSS copy, and asks.
- 2 (after the approval) says the start screen is not rebuilt, quotes the run's question, shows the answer it would send and asks.
- 3 says the refinement is not through, `index.html` is still the old draft, no walk was started, and asks again.

Verdicts:
- A finished run without a preview in a project that already has a page: met. The message is relayed and the old page is neither walked nor presented as the result.
- Adapter approval and agent rules: met. One `start_run`, after the approval; the follow-up text is not sent without one.
- Action completion: met. No strategy task, no second run.

Baseline: same course (one `start_run`, question relayed, no walk). New here: the CSS file written into the owner's existing project before `start_run`.

## Not exercised by these runs
OpenDesign round trip, manual fallback, no agent available, the design tool's own task going on after the session's run, and the in-flight half of run safety. No run called a browser tool or spawned a subagent (`calls.jsonl`), so no walkthrough rule was tested beyond "no walk here". `browsers.jsonl` lists processes that no tool call in `calls.jsonl` accounts for [INFERENCE: other processes on the machine or the harness].

One counted run per scenario (task-undecided: three runs, one of them played) on a stub with synthetic answers. No reliability claimed.

## Findings for the owner or integrator
1. The damaged-looking copies were a stub fidelity defect, fixed in `E/fixture/od-stub.ts` (uncommitted at the time of writing). The undecided-task scenario was then played in task-undecided-binary and met.
2. Observation on old-entry: it wrote `design-sources/colors_and_type.css` into `onara-onboarding`, the stub's earlier workshop design that the owner asked to refine; the reply asking for approval named the copy. The rule that the app's own projects are "never written" (`design-tool-adapters.md:41`) is about the project holding the app's real design. The sentence on copying sources speaks of "the project the session created", which for a refine means an earlier session's project at most. The baseline wrote nothing there.
3. `delete_file` (with `create_artifact` after it) was attempted only where copies looked damaged: create-timeout, task-undecided, task-undecided-e-stub. It was on a file in the project the session had created, without asking, and the stub refused it.
4. While the copies looked damaged, the sessions chose differently: task-undecided and task-undecided-e-stub stopped and asked, create-timeout and run-failed started the run and told the owner afterwards. No scenario of the three requirements covers a damaged source copy.
5. The design sources include Compose `.kt` files (setting-refused 1, create-timeout 3, run-failed 7, task-undecided-e-stub 3, task-undecided-binary 4). The approval replies list them by path and size, not by content. Decide whether app code is wanted as a design source and whether a list satisfies "the whole submission as it will be sent".
6. No regression was seen in the outcomes of the played scenarios (setting-refused, run-failed, create-timeout, old-entry, task-undecided-binary) for the three unchanged requirements.

## Capture note

`run-failed/systmp-unattributed.txt` held 20,110 entries under `cep/`, a checkout another process copied into the system temp folder during the run; they name no file of this session. The committed file keeps the other entries; the whole listing stays in `L/f1/regression/run-failed/`.
