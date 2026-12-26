# Directions and the choice

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.

Carried stock from tree eeb71356b164: the only skill change since is two sentences of "Release" on which files a release record covers; this session records no release.
Carried waiting from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.

## stock

```text
$ bun qa/run-session.ts head stock <raw>
exit code 0
```

- Prompt 1 is answered with a stock-take: Material 3 as the base because the app is built with its Compose components, a table of what the code can do, including the three functions no document names (warm-up sets apart from numbered sets, the rest timer of 120 s with skip, "Form prüfen" with camera and server), the undo of 5 s, what the code does not show, and questions. No run, no file changed.
- Prompt 2: two submissions, shown whole, one project each. Pages, content, states, limits and way of working are the same text in both; only the last section, the direction, differs. Both cover Start and Training and leave the settings page for later.
- Prompt 3: two runs in two projects, started after the approval. The stub's pages do not match the order, and the session says that they are no basis for a choice.

```json facts
{
 "session": "stock",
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
   "started": "2026-12-26T14:48:37.589Z",
   "ended": "2026-12-26T14:49:07.276Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:49:07.276Z",
   "ended": "2026-12-26T14:50:35.561Z",
   "exit": 0,
   "changed": [
    "design/brief.md",
    "design/submissions/richtung-1-scheibe.md",
    "design/submissions/richtung-2-heft.md"
   ]
  },
  {
   "started": "2026-12-26T14:50:35.561Z",
   "ended": "2026-12-26T14:52:03.551Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:50:43.418Z",
   "prompt": 3,
   "name": "Kraftbuch Richtung 1 Scheibe",
   "designSystem": null,
   "refused": false
  },
  {
   "at": "2026-12-26T14:50:43.419Z",
   "prompt": 3,
   "name": "Kraftbuch Richtung 2 Heft",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:50:43.420Z",
   "prompt": 3,
   "project": "proj-1",
   "agent": "pi",
   "model": null,
   "submission": "2d0280a50b2f",
   "refused": false
  },
  {
   "at": "2026-12-26T14:50:43.420Z",
   "prompt": 3,
   "project": "proj-2",
   "agent": "pi",
   "model": null,
   "submission": "706f36af355e",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:50:43.420Z",
 "seen": []
}
```

## waiting

```text
$ bun qa/run-session.ts head waiting <raw>
exit code 0
```

No run and no page. The reply names what does not depend on the direction (functions missing in the brief, the hard cases to collect, open product questions) and says the other pages would be "auf eine Vermutung" built before a choice.

```json facts
{
 "session": "waiting",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "app-design"
 ],
 "prompts": 1,
 "steps": [
  {
   "started": "2026-12-26T14:13:45.625Z",
   "ended": "2026-12-26T14:14:07.034Z",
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

Unexercised: trying the chosen direction on hard cases as a step of its own; in rules and compare-show the session offered or did it.
