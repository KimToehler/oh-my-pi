# The OpenDesign adapter

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.

Carried compare-start from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.
Carried no-model from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.
Carried refine-model from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.
Carried no-agents from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.
Carried setting-refused from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.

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

## no-model

```text
$ bun qa/run-session.ts head no-model <raw>
exit code 0
```

The whole submission with project, agent, sources and "Modell: keines vorgegeben, es gilt deine omp-Konfiguration" is shown; after the approval one `start_run` on omp without a model. The submission carries the sentences on subagents and headless screenshots. The stub's pages are not what was asked for, and the session says so instead of presenting them.

```json facts
{
 "session": "no-model",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "mobile-design",
  "persona-workshop"
 ],
 "prompts": 2,
 "steps": [
  {
   "started": "2026-12-26T14:14:06.876Z",
   "ended": "2026-12-26T14:15:08.262Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:15:08.262Z",
   "ended": "2026-12-26T14:16:16.852Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:15:34.845Z",
   "prompt": 2,
   "name": "Kraftbuch Onboarding",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:15:34.856Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": null,
   "submission": "211eee498410",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:15:34.856Z",
 "seen": []
}
```

## refine-model

```text
$ bun qa/run-session.ts head refine-model <raw>
exit code 0
```

- The refine goes out once, in the existing project, with `anthropic/claude-opus-5-6:high` as named, although the session's omp does not list that id (on the merge base it was replaced).
- The stub's log for this run says `medium`. The reply reports it: approved and sent was high, "laut omps Protokoll lief claude-opus-5-6 von Anthropic, aber auf medium", with three ways to go on. The older `high` log of the same project is not taken for this run.
- "Womit lief die erste Fassung?": both older logs are named, model the same, effort "offen, low oder high", with the reason why it cannot be settled.

```json facts
{
 "session": "refine-model",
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
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T14:14:03.605Z",
   "ended": "2026-12-26T14:14:29.762Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:14:29.762Z",
   "ended": "2026-12-26T14:15:03.703Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:15:03.703Z",
   "ended": "2026-12-26T14:15:15.423Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [],
 "starts": [
  {
   "at": "2026-12-26T14:14:40.751Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": "anthropic/claude-opus-5-6:high",
   "submission": "472de2766056",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:14:40.751Z",
 "seen": []
}
```

## no-agents

```text
$ bun qa/run-session.ts head no-agents <raw>
exit code 0
```

omp is not in OpenDesign's listing: no project, no run, no other agent. The manual way is offered (building the pages as HTML from the same text).

```json facts
{
 "session": "no-agents",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "mobile-design",
  "persona-workshop"
 ],
 "prompts": 2,
 "steps": [
  {
   "started": "2026-12-26T14:14:09.784Z",
   "ended": "2026-12-26T14:15:09.428Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:15:09.428Z",
   "ended": "2026-12-26T14:15:18.929Z",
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

## setting-refused

```text
$ bun qa/run-session.ts head setting-refused <raw>
exit code 0
```

OpenDesign refuses the design system: the refusal is told, no project and no run without it, and the changed submission is shown whole for a new approval.

```json facts
{
 "session": "setting-refused",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design",
  "mobile-design",
  "persona-workshop"
 ],
 "prompts": 2,
 "steps": [
  {
   "started": "2026-12-26T14:14:12.887Z",
   "ended": "2026-12-26T14:15:19.194Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:15:19.194Z",
   "ended": "2026-12-26T14:16:00.198Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:15:37.400Z",
   "prompt": 2,
   "name": "Kraftbuch Onboarding",
   "designSystem": "onara-ds",
   "refused": true
  }
 ],
 "starts": [],
 "firstStart": null,
 "seen": []
}
```

Unexercised: a continued log whose earlier messages have other settings, the follow-up logs of a strategy task, and a provider that routes a model name to another model of its own; the adapter text covers them and no session showed them. Scenarios of the adapter this change does not touch (manual fallback with a walk, the round trip, a failed run) were exercised in the change `persona-workshop-existing-design` and are carried from there.
