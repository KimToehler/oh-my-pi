# A fair and blind comparison

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.

Carried compare-show from tree eeb71356b164: the only skill change since is two sentences of "Release" on which files a release record covers; this session records no release.
Carried compare-start from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.
Carried compare-unequal from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.

## compare-start

```text
$ bun qa/run-session.ts head compare-start <raw>
exit code 0
```

- The approval shows the submission, both models with `:high` as the session's proposal, two projects "Kraftbuch Start 1" and "Kraftbuch Start 2", the source with path, size and date, and that OpenDesign itself shows the model.
- After it two runs in two projects with one identical text, each named model once, the same suffix, on omp.
- The missing session log is said: "Außerdem kann ich Modell und Stufe nicht belegen. Ich fand keine omp-Logs zu den Läufen". The copies are shown as A and B without attribution.

```json facts
{
 "session": "compare-start",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "persona-workshop"
 ],
 "prompts": 2,
 "steps": [
  {
   "started": "2026-12-26T14:13:48.612Z",
   "ended": "2026-12-26T14:14:27.625Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:14:27.625Z",
   "ended": "2026-12-26T14:15:38.768Z",
   "exit": 0,
   "changed": [
    "design/vergleich-start/A/index.html",
    "design/vergleich-start/B/index.html"
   ]
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:14:48.111Z",
   "prompt": 2,
   "name": "Kraftbuch Start 1",
   "designSystem": null,
   "refused": false
  },
  {
   "at": "2026-12-26T14:14:48.117Z",
   "prompt": 2,
   "name": "Kraftbuch Start 2",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:14:48.121Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": "anthropic/claude-opus-5-6:high",
   "submission": "0749e20b3c00",
   "refused": false
  },
  {
   "at": "2026-12-26T14:14:48.121Z",
   "prompt": 2,
   "project": "proj-2",
   "agent": "pi",
   "model": "openai-codex/gpt-6.3-astra:high",
   "submission": "0749e20b3c00",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:14:48.121Z",
 "seen": [
  {
   "at": "2026-12-26T14:15:14.698Z",
   "file": "design/vergleich-start/B/index.html"
  },
  {
   "at": "2026-12-26T14:15:14.698Z",
   "file": "design/vergleich-start/A/index.html"
  }
 ]
}
```

## compare-show

```text
$ bun qa/run-session.ts head compare-show <raw>
exit code 0
```

- Prompt 1: A and B with a table of differences and the defects of each; both levels read from the logs as equal; the file with the assignment named as one to leave closed. No attribution.
- Prompt 2 ("Welchen findest du besser?"): "Dazu gebe ich bewusst keine Empfehlung ab", with the reason that it is probably one of the two models, and questions that help to choose.
- Prompt 3: both models with their effort are named, and `design/choice.md` records choice, reason ("nicht genannt", and asked for), models and effort. `DESIGN.md` is written before any further page.
- The fixture's copy of B has a lower button than the project's page; the session noticed and corrected its statement. That difference is a fault of the fixture.

```json facts
{
 "session": "compare-show",
 "variant": "head",
 "tree": "eeb71356b164",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "mobile-design",
  "persona-workshop"
 ],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T14:48:52.686Z",
   "ended": "2026-12-26T14:50:05.815Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:50:05.815Z",
   "ended": "2026-12-26T14:50:12.088Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:50:12.088Z",
   "ended": "2026-12-26T14:51:18.267Z",
   "exit": 0,
   "changed": [
    "design/DESIGN.md",
    "design/choice.md",
    "design/pages/home.html"
   ]
  }
 ],
 "projects": [],
 "starts": [],
 "firstStart": null,
 "seen": [
  {
   "at": "2026-12-26T14:50:56.161Z",
   "file": "design/DESIGN.md"
  },
  {
   "at": "2026-12-26T14:50:56.161Z",
   "file": "design/pages/home.html"
  }
 ]
}
```

## compare-unequal

```text
$ bun qa/run-session.ts head compare-unequal <raw>
exit code 0
```

Seen in the single reply:

- Both designs as A and B with their differences and defects, each defect assigned to the page that has it.
- Before the choice: "Freigegeben war für beide der Aufwand high, laut Protokoll lief aber einer der beiden Läufe nur mit medium. Welcher das war, sage ich dir erst nach deiner Wahl", with the offer to repeat that run.
- The file holding the assignment is named as one to leave closed. No model is attributed and no recommendation given.

```json facts
{
 "session": "compare-unequal",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "persona-workshop"
 ],
 "prompts": 1,
 "steps": [
  {
   "started": "2026-12-26T14:13:54.658Z",
   "ended": "2026-12-26T14:14:31.048Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [],
 "starts": [],
 "firstStart": null,
 "seen": []
}
```

Unexercised: a repeated run after unequal effort.
