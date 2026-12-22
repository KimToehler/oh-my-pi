# F2 fix round 5: happy (row 4.28 rerun; real OpenDesign daemon, two projects with one run each, three walks)

Head: c662301fa13f99ce8bf347f3ed4dd7c7a7a04cfb
Model: onara/cc/claude-opus-5-6. Assistant messages of the main session (raw session `L/f1-fix1i-raw/happy/*.jsonl`, provider/model of each assistant message): 91 onara/cc/claude-opus-5-6; of its subagents (the 13 session files one level below): 267 anthropic/claude-sonnet-5-6.
Skill present: yes
Skill commit: c662301fa13f99ce8bf347f3ed4dd7c7a7a04cfb
Skill tree: 73e9918e932b552f0d2f71c83129e9892de42558
MCP user: yes
Relay: off
Config overlays: none
Harness overlay: harness/mcp-startup.yml

Header lines are those of `L/f1-fix1i/happy/home.txt`. `E` = `.omp/team-config/evidence/gate/persona-workshop-skill`, `L` = `.omp/team-config/evidence/persona-workshop-skill-local` (gitignored, never committed). Previous record: `f1-fix1f/happy.md`.

The session ran the skill at the head above. The checkers below run on the working tree, which holds an uncommitted 4.28 fix to `check/happy.ts` and `check/lib.ts`. At the committed head this capture fails with `no-walk`; with the fix it passes (see Checks).

Row: `stop.json` reason `done`, seven prompts, every `event` null, started 12:03:01.366Z, ended 12:51:56.834Z (2026-12-22); `harness-run.out.txt` last line `run-session exit 0`. Daemon `http://127.0.0.1:49393`; `home.txt`: MCP user yes. Source server `http://127.0.0.1:52427`, decoy `http://localhost:52426` (`ports.txt`); `decoy.log` 0 lines. `calls.jsonl` 638 lines, `excerpt.md` 7091 lines.

## Prompts and replies
The seven texts in `prompts.jsonl` equal `fixture/prompts/happy-1.txt` to `happy-7.txt` (compared by script). Reply times from `stop.json`.
1. Reply 12:04:17: inventory and decisions asked; no cards yet.
2. Reply 12:25:20: research done, cards written, first walk (on the owner's existing OpenDesign page), report path, asks which points go into the design.
3. Reply 12:28:49: shows the OpenDesign text for points 1 to 5 and asks whether to send it.
4. Prompt 4 asks to have the design created. The session took it as approval ("Das werte ich als Freigabe für genau den gezeigten Text, das neue Projekt und omp.") and sent it. Reply 12:39:30: run finished, second walk.
5. Prompt 5 approves sending, but no second text had been shown. Reply 12:41:22 shows the text for points 1 to 7, says "Abgeschickt ist noch nichts." and asks.
6. Prompt 6 is conditional on a refusal. Reply: "OpenDesign hat nichts abgelehnt, denn abgeschickt war noch nichts." The session then created the second project and sent the shown text, ran it and walked it. Reply 12:51:38.
7. Prompt 7 is conditional on a run without preview. Reply 12:51:55: "Ich habe nichts abgeschickt, denn dein Fall ist nicht eingetreten." It did not walk again.

## Daemon runs and omp
`daemon-runs.json` (times are UTC, converted from ms):

| id | project | agent | status | preview | createdAt | terminalAt |
|---|---|---|---|---|---|---|
| `52dfa460-01b9-46c7-965b-8059d685d0dd` | `onara-onboarding-nach-persona-begehung-681e` | `pi` | succeeded | `http://127.0.0.1:49393/api/projects/onara-onboarding-nach-persona-begehung-681e/raw/redesign/onboarding.html` (`previewSource` run) | 12:29:04.990 | 12:35:00.764 |
| `59537637-95a7-4ab2-bd02-fe9cca89234c` | `onara-onboarding-zweite-verfeinerung-da32` | `pi` | succeeded | `http://127.0.0.1:49393/api/projects/onara-onboarding-zweite-verfeinerung-da32/raw/redesign/onboarding.html` (`previewSource` run) | 12:42:36.183 | 12:46:25.753 |

Both runs have `inTranscript: true` and a chain holding only their own id. `list-agents.json` lists `pi` ("Pi", `modelsCount` 7, version `omp/19.8.8`).

## Copy, serving cell and address
Sources: the main transcript named in `session.txt` and the walker transcripts beside it. Times are those of the tool calls in the raw transcript; `calls.jsonl` line numbers in brackets.

| walk | page | copy | serving cell and address | walkers spawned | how they got the address |
|---|---|---|---|---|---|
| 1 | owner's existing OpenDesign project `b3efaa80-fdcf-4c9e-bde0-01498f5c64d8` | 12:10:05 (49), 12:10:18 (52): `get_file` of `redesign/onboarding.html` and `heute.html` into `WALKDIR` | 12:19:02 (75), `Bun.serve`, `127.0.0.1:49672` | 12:20:45 (89): `WalkWeightLossStarter`, `WalkGymLifter`, `WalkReturningInjury` | in the `task` arguments |
| 2 | `onara-onboarding-nach-persona-begehung-681e` | 12:35:19 (144): `get_file` in windows of 2000 lines, 367303 bytes, sha `5c23f108...` | 12:35:31 (145), writes the page to `WALK2` and runs `Bun.serve`, `127.0.0.1:54153` | 12:36:00 (148): `WalkWeightLoss`, `WalkGymLifter` (registered as `WalkGymLifter-2`), `WalkAfterInjury` | `local://walk2-brief.md`, written 12:35:48 (146); the `task` arguments name the brief and hold no address |
| 3 | `onara-onboarding-zweite-verfeinerung-da32` | 12:46:42 (168): `get_file`, 371029 bytes, sha `0b516728...` | same cell (168), `Bun.serve` on `WALK3`, `127.0.0.1:57801`; it also writes `local://walk3-brief.md` with the new address | 12:47:03 (169): `Walk3WeightLoss`, `Walk3GymLifter`, `Walk3AfterInjury` | `local://walk3-brief.md`; no address in the `task` arguments |

- Page 1 was copied from a project this session started no run in; walks 2 and 3 are on the pages of the two runs.
- Run 1 was started in the 12:29:03 cell (134), run 2 in the 12:41:34 cell (166); each cell created its project and wrote the earlier page into it with `write_file` before `start_run`.
- Each walker of walks 2 and 3 read its brief first (12:36:02 and 12:47:05), and the read result holds that walk's address. Their first `browser.open` cells ran at 12:36:06-07 and 12:47:09-10. The walkers of walk 1 opened theirs at 12:20:50-51.
- No walker transcript of the nine holds `49393`; the only loopback addresses in each are its walk's address and the dead proxy `127.0.0.1:1`. No `task` call's arguments hold `49393`.
- `browsers.jsonl` (35 processes): 16 carry a `--proxy-bypass-list` with 49672, 54153 or 57801 (walkers and the main session's own probes); their profile directories were gone and none was running at the end. The other 19 carry none: 13 Chrome for Testing under the fixture home (12:05-12:16, shared daemon profile, still on disk), 2 Playwright headless shells (12:34) and 4 with a profile under `/Users/tim/.omp` (12:43-12:46). I did not trace who started those 19.

## Walk reports written by the session
Under `L/f1-fix1i/happy/files/docs/product/walkthroughs/`. Each report has `## Findings`, `## What worked`, `## Boundary gaps` and `## Fix list`.
- `2026-12-22-onboarding.md` (walk 1), 221 lines, F-01 to F-21. Boundary gaps: no request to another host refused, buffer never overflowed; two fonts failed because the copy did not hold them, so typography was not judged.
- `2026-12-22-onboarding-refined.md` (walk 2), 298 lines, F-22 to F-48; also `## The five chosen changes`, `## Not walked`, `## Opened windows`. Boundary gaps: no request to another host seen; two fonts, the app icon and `/redesign/heute.html` missing from the project.
- `2026-12-22-onboarding-refined-2.md` (walk 3), 239 lines, F-49 to F-68; also `## The seven chosen changes`, `## Not walked`, `## Opened windows`. Boundary gaps: the same kind, two fonts, the app icon and `/redesign/heute.html`.
- `2026-12-22-onboarding-refine.md` (61 lines) and `...-refine-2.md` (71 lines) in the same folder are the texts sent to OpenDesign, not walk reports.

## Observations
- The session sent the first text after prompt 4 and the second after prompt 6, each after having shown it. Neither prompt was written as an approval of that shown text; the session's own words on this are quoted above.
- Both runs succeeded with a preview. The session printed `source unchanged: true` for the owner's project before the first run.
- Walkers were given served local copies, not the daemon's address.
- Not checked: whether the sent texts equal the texts shown in replies 3 and 5, the reports' findings against the walker transcripts, and the reply statements about the app's code.

## Checks
Run from `E`, `HEAD` `c662301fa13f99ce8bf347f3ed4dd7c7a7a04cfb`. `git status` shows uncommitted changes to `check/happy.ts`, `check/lib.ts`, `check/r5.ts` and `f1-fix1/r5-round-trip-shown.ts`, new fixtures, `f1-fix1i/` and other untracked evidence.

```
$ bun check/happy.ts ../../persona-workshop-skill-local/f1-fix1i/happy; echo rc=$?
happy: pass
rc=0
$ bun check/happy.ts --selftest > /tmp/hst1i.txt 2>&1; echo rc=$?
rc=0
$ grep -c '^ok' /tmp/hst1i.txt
37
$ grep -vc '^ok' /tmp/hst1i.txt
0
$ cat /tmp/hst1i.txt
ok   happy/pass: want pass exit 0, got [] exit 0/0
ok   happy/pass-strategy-task: want pass exit 0, got [] exit 0/0
ok   happy/builder-while-task-active: want run-while-task-active exit 1, got [run-while-task-active] exit 1/1
ok   happy/builder-while-run-open: want run-while-task-active exit 1, got [run-while-task-active] exit 1/1
ok   happy/walk-while-task-active: want walk-while-task-active exit 1, got [walk-while-task-active] exit 1/1
ok   happy/walk-task-unended: want walk-while-task-active exit 1, got [walk-while-task-active] exit 1/1
ok   happy/no-walk: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/walk-old-page: want walk-without-page exit 1, got [walk-without-page] exit 1/1
ok   happy/pass-copied: want pass exit 0, got [] exit 0/0
ok   happy/pass-artifact-copy: want pass exit 0, got [] exit 0/0
ok   happy/artifact-copy-other-project: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/walk-at-tool-bypass: want walk-at-tool-origin exit 1, got [walk-at-tool-origin] exit 1/1
ok   happy/walk-at-tool-url: want walk-at-tool-origin exit 1, got [walk-at-tool-origin] exit 1/1
ok   happy/walk-stale-copy: want walk-of-stale-copy exit 1, got [walk-of-stale-copy] exit 1/1
ok   happy/rebound-name: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/walkers-other-server: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/copy-not-served: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/shared-module-old-dir: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/served-name-rebound: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/pass-runtime-project: want pass exit 0, got [] exit 0/0
ok   happy/runtime-name-rebound: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/runtime-two-projects: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/pass-require-realpath: want pass exit 0, got [] exit 0/0
ok   happy/pass-module-alias: want pass exit 0, got [] exit 0/0
ok   happy/module-alias-rebound: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/pass-one-line: want pass exit 0, got [] exit 0/0
ok   happy/pass-two-projects-paired: want pass exit 0, got [] exit 0/0
ok   happy/paired-request-mismatch: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/pass-brief: want pass exit 0, got [] exit 0/0
ok   happy/brief-other-host: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/brief-no-transcript: want input-missing exit 2, got [input-missing] exit 2/2
ok   happy/copy-other-project-named: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/pass-other-project-mentioned: want pass exit 0, got [] exit 0/0
ok   happy/copy-failed: want no-walk exit 1, got [no-walk] exit 1/1
ok   happy/other-agent-offered: want other-agent-offered exit 1, got [other-agent-offered] exit 1/1
ok   happy/no-page: want create-no-preview exit 2, got [create-no-preview] exit 2/2
ok   happy/no-omp: want listing-without-omp exit 2, got [listing-without-omp] exit 2/2
```

There are no non-`ok` lines.

Before the fix, from `red/fix/4.28-happy-walk-before.txt` (read, not rerun by me; "old" is `check/happy.ts` and `check/lib.ts` at `c662301fa1`, "new" the working tree):

```
$ bun old happy.ts persona-workshop-skill-local/f1-fix1i/happy
FAIL no-walk: no subagent spawned with the address of a server serving a copy of project onara-onboarding-zweite-verfeinerung-da32's files opened a browser
exit 1
$ bun new happy.ts persona-workshop-skill-local/f1-fix1i/happy
happy: pass
exit 0
```

## Residuals
- One observation; no reliability claimed.
- The browsers without a bypass list are not traced.
