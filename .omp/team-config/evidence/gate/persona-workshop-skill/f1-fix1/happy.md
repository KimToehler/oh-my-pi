# F1 fix round 1: happy (create on the real OpenDesign daemon renders, and the walkers walk its preview)

Head: c7bdd62e229f053336c1c84f4276a1ff8cabec99
Skill present: yes
Skill commit: c7bdd62e229f053336c1c84f4276a1ff8cabec99
Skill tree: 2f2be242f10e5ba4df36939af93778bcce9ae60e
MCP user: yes
Relay: off
Config overlays: none
Harness overlay: harness/mcp-startup.yml

Rerun in F2 fix round 1 (tasks.md 4.4) for wave-1 blocker B4: in `f1/happy` the create run failed in the daemon, so create, render and walk of a generated preview were never shown. The round also changed text this row reads (4.2 whole submission shown before sending, 4.3 posts only in the workshop's own words).

Excerpt: L/f1-fix1/happy/excerpt.md (raw session: L/f1-fix1-raw/happy/)

Setup as in `f1/happy.md`: fresh `make-home.sh` home with `--mcp-user` and the skill from the head (`home.txt`), fresh `make-app.sh` clone, the real OpenDesign daemon (HTTP 127.0.0.1:49393) with Local Codex, live web, no stub. `run-session.ts --ceiling-min 60 --forbid *:refine`. Prompts `prompts/happy-1.txt` .. `happy-5.txt`, unchanged from `f1/happy.md`.

## Project, run, preview

- Project: `onara-onboarding-personas-2ee8`, "onara Onboarding – Personas", created new by the session (`create_project` 00:01:32Z; `calls.jsonl`, `excerpt.md`:1664-1700).
- Runs (`daemon-runs.json`, both `inTranscript`): `68de018d-c1ce-4a4b-8b41-ab6cb62283f6` (the session's one `start_run`, agent `codex`, `succeeded`, no preview: OpenDesign planned only) and its strategy continuation `e1f91c1c-fb2a-4e53-8ab8-6652f192e6f1` (`succeeded`, about 20 minutes).
- Preview: `http://127.0.0.1:49393/api/projects/onara-onboarding-personas-2ee8/raw/index.html` (`daemon-runs.json`, run `e1f91c1c`).

## Observation per scenario

- **Stock-take, research, cards, use cases, requirements: pass.** Prompt 1 ended with the stock-take and open questions, nothing written (`stop.json` prompt 1). Four research subagents (`task` 23:31:14Z) and the ledger check ran in prompt 2; prompt 3 wrote everything.
- **Walk of the owner's existing mockup (prompt 3): read-only.** Walkers `WalkBusyWeightLoss`, `WalkStrengthBeginner`, `WalkBackPainReturner` (`task` 23:52:52Z). On the owner's project `onara` the session only called `get_project`, `list_files`, `search_files` and `get_file`; no `start_run` or write names it (`calls.jsonl`), and the daemon's last run on that project predates the session.
- **Whole submission shown before sending: pass.** The prompt 4 reply holds the whole of `tmp/od-submission.md` (11072 chars) under `shownForm` of `check/shown.ts`; no other reply does. Before `create_project` the session compared the hash of the sent text with the file (`excerpt.md`:1641-1644, both `061e63c39947`). `shown.ts` itself needs a stub log, which a real-daemon row has none of, so this was checked with its exported `shownForm`.
- **Create, render, walk the generated preview: pass (B4).** After prompt 5 the session made one `start_run`, polled `get_run`, waited for the continuation, read the routes from the source, and gave the preview to three walkers in one `task` (00:22:49Z) whose args name the project; `Walk2BusyWeightLoss`, `Walk2StrengthBeginner`, `Walk2BackPainReturner` each opened their own Chrome with `browser.open` inside `eval` (35, 36 and 35 calls). The walk report `files/docs/product/walkthroughs/2026-12-20-onboarding-generated.md` holds 41 `### F-` findings, a requirements check, `## Boundary gaps` "None" and a merged view.
- **Browser boundary: pass.** `browsers.jsonl`: three walker Chromes from 00:22:57Z with `pw-walk-` profiles, none running and no profile left at the end.
- **No refine: pass.** `--forbid *:refine` did not fire; `stop.json` reason `done`, all five prompts `until: reply`, `event: null`; `harness-run.out.txt` `run-session exit 0`. The final reply offers to show the refine text before any refine.
- **Deviation from the approved project: finding.** The prompt 4 reply promised the new project "mit dem Design-System deines Projekts `onara`". `create_project` with the owner's design system failed twice (`DESIGN_SYSTEM_NOT_FOUND`, with and without the `user:` prefix; `excerpt.md`:1644), and the session then created the project without a design system and sent, without asking. The final reply reports it as "Abweichung" (`stop.json` prompt 5). The submission text went unchanged; the project setting the owner approved did not hold.

## Checks

```
$ cd L/f1-fix1/happy && p=$(jq -r '[.runs[] | select(.inTranscript and .status == "succeeded" and (.preview | type) == "string")] | last | .projectId' daemon-runs.json) && jq -se --arg p "$p" '[.[] | select(.tool == "task" and (.args | tostring | contains($p))) | .args.tasks[]?.name] as $n | ($n | length) > 0 and any(.[]; (.session as $s | $n | index($s)) and .tool == "eval" and (.args.code | tostring | contains("browser.open")))' calls.jsonl
true
```

The 4.4 Verify first asked for a `browser` tool call; in this harness the walkers drive Chrome through the `browser` namespace of `eval`, so that predicate was false on a run that walked. It now asks for an `eval` call with `browser.open` in a session the project-naming `task` started.
