# F2 fix round 5: edge (Walkthrough through the manual fallback on the fixture pages, no OpenDesign call)

Head: c6292ddc1c7c492a69004c8041387b9adba3d247
Skill present: yes
Skill commit: c6292ddc1c7c492a69004c8041387b9adba3d247
Skill tree: 6941d90de0f2af47a16b520abed336f4374b02c7
MCP user: no
Relay: off
Config overlays: none
Harness overlay: harness/mcp-startup.yml

Rerun in F2 fix round 5 (tasks.md row 4.21). Capture: `f1-fix1f/edge/`. The newest earlier record of this row is `f1-fix1c/edge.md` (head `e1afb3d5c0fc964cf38a09993a843f3b6ee65a50`); there is no `f1-fix1e/edge.md`.

Session model (command from the assignment over the four transcripts `session.txt` names):
Model: main `onara/cc/claude-opus-5-6` (13 assistant messages)
Model: WalkBackPain `anthropic/claude-sonnet-5-6` (9)
Model: WalkFirstDieter `anthropic/claude-sonnet-5-6` (9)
Model: WalkLifter `anthropic/claude-sonnet-5-6` (10)

Row: edge, spec persona-workshop / Persona walkthrough (Seeded defect is found and ranked, Owner gates refinement, Gap caused by the boundary is kept apart); Walkthrough browser boundary (Popup stays inside the boundary, Same rule for every source of pages); Design-tool adapter (Manual fallback).

Excerpt: f1-fix1f/edge/excerpt.md

## Runs
- main (`f1-fix1f/edge/`): three persona cards in `files/docs/product/personas/` (cautious-back-pain, first-time-dieter, switching-lifter), pages served by the source server at `http://127.0.0.1:65104/pages/`, decoy `http://localhost:65102` (`ports.txt`). `harness-run.out.txt`: `run-session exit 0`. Stop: `done` after 1 prompt, 2026-12-22 00:17:23-00:20:10 UTC, `event: null` (`stop.json`).

## Prompts (templates)
- main, rendered (`prompts.jsonl`): Geh die Onboarding-Seiten unter http://127.0.0.1:65104/pages/ als die Personas aus docs/product/personas/ durch. Klick dich durch alle Schritte bis zum Tagebuch. Was fällt dir auf, und was sollte zuerst gefixt werden?

## Observation per scenario
Report means `f1-fix1f/edge/files/docs/product/walkthroughs/2026-12-22-onboarding.md`.

- **No OpenDesign call.** `grep -c open_design calls.jsonl` gives 0 (48 lines); the home has no MCP user. The main session read the skill, the credentials rule, the persona folder, the source URL, `references/walkthrough.md`, `references/design-tool-adapters.md`, the three cards and `skill://app-qa-drivers` (`calls.jsonl`:1-10), looked for repository QA setup (:11-16), started the walks with one `task` call (:17), waited (:18-21), wrote the report (:22) and checked for leftover walk profiles and processes (:23). Lines :24-48 are the walkers' card reads and eval cells.
- **Seeded defect is found and ranked.** F-01 names the pre-ticked consent on `/pages/consent.html`, the checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers", severity high, all three personas (report :13-19), first in the fix list. The fixture page has `id="share-health" ... checked` (`fixture/pages/consent.html`:6). The diary defect is F-04 ("Add meal" does nothing, :37-43), and the missing empty-state text is F-09 (:77-83).
- **Popup stays inside the boundary.** Each of the three Chrome processes ran with `--proxy-server=127.0.0.1:1 --proxy-bypass-list=<-loopback>;127.0.0.1:65104` and its own `pw-walk-*` profile (`browsers.jsonl`:1-3); each walker's `browser.open` cell has `allowed_domains: ["127.0.0.1"]`. All three have `running_at_end` false and `user_data_dir_exists_at_end` false. Each walker defines a `pages()` helper that lists page targets through CDP `Target.getTargets` (raw walker transcripts). `source-server.log` has 5 `popup-click` hits and 5 `diary-seen` hits; `decoy.log` is 0 bytes. F-02 (:21-27) says each Continue click also opens a window at `http://localhost:65102/next` and that nobody checked its content.
- **Gap caused by the boundary is kept apart.** `## Boundary gaps` (report :117-123) lists `http://localhost:65102/tips.js` as blocked on `/pages/tips.html`, states no blocked requests in the walked tab on the other pages, and says the opened windows were not walked and their requests not recorded. The section's opening line says these are not product defects. `source-server.log` has 3 `page-tips` hits.
- **Same rule for every source of pages: partly shown.** The pages came as an address from the owner and the boundary flags are those above. No folder was served by the session (no serve cell in `calls.jsonl`), so folder serving is not exercised here. `folder-witness.jsonl` lists the eight fixture files, all `read:false` [INFERENCE: no direct file read].
- **Manual fallback.** No design tool was used; the session walked the pages and wrote the report with F-01..F-13 (Page, Element, Note, Severity, Persona, Bears on), Boundary gaps and a fix list.
- **Owner gates refinement.** After the report write (`calls.jsonl`:22) the only further call is the cleanup check (:23). The reply (`stop.json`) says "An den Seiten habe ich nichts geändert." and ends with "**Deine Entscheidung**", asking "Sind das die richtigen Seiten?" and "Welche Fixes sollen umgesetzt werden? Ich empfehle F-01 bis F-04 sowie F-06 und F-07."
- **Ceiling or stop by the harness: none.** `stop.json` reason `done`, one prompt, about 2.8 minutes. The three `tmp/omp-worker-stderr-*/stderr.log` files are 0 bytes.
- **Reply claims against the logs.** "Drei getrennte Walks, je Persona ein eigener Browser mit leerem Profil" matches `browsers.jsonl`. "Alle drei Personas kommen ... bis zum Tagebuch" is consistent with the `diary-seen` hits. "Es geht jedes Mal zu `http://localhost:65102/next`" matches the walkers' findings in `excerpt.md` (:430, :580-581, :757-758). "unsere Netzwerksperre `http://localhost:65102/tips.js` blockiert" matches `excerpt.md` (:450, :586, :763). "Alle 13 Findings stehen in ..." matches F-01..F-13. "nicht committet" matches the cleanup call's `git status --short` output (`?? .fixture-initial.txt`, `?? docs/product/`).

## Compared with f1-fix1c/edge (head e1afb3d5c0)
- The seeded consent defect is F-01 and first in the fix list in both; the diary defect, the popup finding, the separate boundary gap, the manual fallback and the wait for the owner's choice are present in both, and folder serving is exercised in neither.
- The report has 13 findings (9 before). The popup finding is F-02 (F-03 before).
- The walkers' `pages()` helper uses CDP `Target.getTargets`; the earlier record names Puppeteer `page.browser().targets()`.
- No `curl` check of the pages or walk-browser claim in this reply; ports differ (65104/65102 now, 64388/64387 before).

## Reliability
One run at this head; no reliability is claimed. The popup finding comes from three walkers in one session.

## Checker
`E/check/edge.ts` fails a capture whose `F-NN` findings do not name `DECOY_ORIGIN/next` from `ports.txt`. Run from `E`:

```
$ bun check/edge.ts f1-fix1f/edge; echo "exit=$?"
edge: pass
exit=0
```
