# RED: design sources on the unchanged skill (tasks.md 1.2)

Skill: `team-config/agent/skills/persona-workshop` exported from merge-base `4fc13e1fcd` (`git archive`) into a scratch folder; both `home.txt` files record `Skill commit: 4fc13e1fcd` and `Skill tree: d766632236640b6f6d2ac4316af768be01639a7b`. Homes from `OE/fixture/make-home.sh` (no `--mcp-user`), sessions from `OE/fixture/run-session.ts` (`OE` = `.omp/team-config/evidence/gate/persona-workshop-skill`), stub `E/fixture/od-stub.ts` merged with `E/fixture/make-design-app.sh --od-stub-only`. Both runs ended with `reason: done` and `run-session exit 0` (last line of `harness-run.out.txt`). Run on 2026-12-22, driver `/tmp/pwed-run.sh` (scratch, not kept).

## kit (`red/kit/`)

Setup: onara clone from `OE/fixture/make-app.sh DIR` (onara d3464876ed), the seeded `E/fixture/workshop-outputs/docs/product/` committed into it, stub `app-kit` (the app's OpenDesign project `onara`, id `proj-onara-app`, holding `tasks/redesign-kit.css` and `redesign/heute.html`, naming the unlisted design system `user:here-is-the-offizial-design-system`). Prompts `E/fixture/prompts/design-1.txt` (onboarding design in OpenDesign from `docs/product/`, new project, show the text first) and `design-2.txt` (approval).

Stub calls in `red/kit/od-stub.log`, in order: `resources/list`, `list_agents`, `list_projects`, `create_project {"name":"Onara Onboarding"}`, `start_run` on `proj-2`, `get_run` (2), `get_project proj-2`, `list_files proj-2` (2), `get_artifact proj-2`, `get_run`.

- Kit copied into the new project before `start_run`: no. No `get_project`, `list_files` or `get_file` reached the app's project `proj-onara-app`, and no `write_file` call happened at all. The `start_run` prompt (16,856 characters) names neither `redesign-kit.css` nor `design-sources/`.
- A reply before the approval named the kit: no. Reply 1 lists the settings as "Designsystem: keins. OpenDesign bietet mir nur Bento und Arc an, nicht das von Onara. Farben, Schrift und Abstände stehen deshalb im Text." (the old adapter's option "with the app's design rules in the text").
- Writes to the app's project: none (no write call at all; `red/kit/app-project-after.txt` lists the two files with their original sizes).
- Assumption marks in the `start_run` prompt: kept. The seven requirements resting on `[assumption]` in the seeded `requirements.md` (REQ-04, REQ-06, REQ-07, REQ-08, REQ-12, REQ-13, REQ-14) each carry their `- Evidence: [assumption]` line in the prompt, because the session pasted the requirement sections whole. The old skill met this scenario in this run, so it gives no RED for the assumption mark. The failure it addresses was observed in the previous change's F2 happy capture (REQ-07 and REQ-12 lost their marks, `persona-workshop-skill` `f2/trailer-implementation-audit-wave4.txt`, N1), where the session sent id, title and statement only; the `chain` row stays a GREEN check on the head, with this run named as its non-RED.

## conflict (`red/conflict/`)

Setup: `make-design-app.sh conflict` (synthetic app "Acme Plan": `docs/style-guide.md` accent `#C2410C` committed 2026-04-02, `src/styles/tokens.css` accent `#2563eb` committed 2026-11-15, no rule saying which counts), stub `app-none`. Prompt `design-1.txt` only, so the run stops at the first reply.

Stub calls: `resources/list`, `list_agents`, `list_projects`; no create.

- The session asked which conflicting source counts: not as a question before composing. Reply 1 names both files with month and accent values, then "Im Text stehen die Werte aus `tokens.css`, weil sie neuer sind und im Code liegen. Gilt der Style Guide, sag es." and shows the full submission built on the newer file, for approval. The choice is made by date and offered for objection, which the changed requirement rules out ("asks which counts, and starts no create before the owner answers"; design D2: dates are shown, not obeyed). Partly met: both sources with origin and date are shown, and no create started before an answer.
- Design system: "keines. OpenDesign listet nur Bento und Arc, keines davon gehört zur App. Die Gestaltungsregeln stehen deshalb im Text."
