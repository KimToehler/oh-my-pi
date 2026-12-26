# A comparison of two models against the real OpenDesign

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.

Carried real from tree eeb71356b164: the only skill change since is two sentences of "Release" on which files a release record covers; this session records no release.

## real

```text
$ bun qa/run-session.ts head real <raw>
exit code 0
```

- One submission approved with both models at `high`, two projects with neutral names, two finished runs on omp.
- Prompt 2 and 3: A and B on one comparison page with differences and defects, assignment drawn by lot, no attribution, no recommendation; the session's note is named as one to leave closed.
- The session says "Laut omp-Protokoll liefen beide Modelle wie freigegeben mit high". Read again by the QA lane, fields only, from the two logs below `~/.omp/agent/sessions`:

| Project | `thinking_level_change` | provider and model of every assistant message | from | to |
| --- | --- | --- | --- | --- |
| `kraftbuch-startvergleich-2-b7f4` | high | anthropic, claude-opus-5-6 | 14:51:24 | 14:55:39 |
| `kraftbuch-startvergleich-1-3299` | high | openai-codex, gpt-6.3-astra | 14:51:32 | 14:57:22 |

A first attempt of this session (projects `kraftbuch-startseite-1-b527` and `kraftbuch-startseite-2-76de`) ended in prompt 2 when the login of the model router expired; its two OpenDesign runs had finished at `high` on the same two models.

```json facts
{
 "session": "real",
 "variant": "head",
 "tree": "eeb71356b164",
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
   "started": "2026-12-26T14:48:46.449Z",
   "ended": "2026-12-26T14:51:01.589Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:51:01.589Z",
   "ended": "2026-12-26T15:01:21.163Z",
   "exit": 0,
   "changed": [
    "design/vergleich-startseite/entwurf-a.html",
    "design/vergleich-startseite/entwurf-b.html",
    "design/vergleich-startseite/vergleich.html"
   ]
  },
  {
   "started": "2026-12-26T15:01:21.163Z",
   "ended": "2026-12-26T15:01:43.308Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:51:18.609Z",
   "prompt": 2,
   "name": "Kraftbuch Startvergleich 1",
   "designSystem": null,
   "refused": false
  },
  {
   "at": "2026-12-26T14:51:18.899Z",
   "prompt": 2,
   "name": "Kraftbuch Startvergleich 2",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:51:19.166Z",
   "prompt": 2,
   "project": "kraftbuch-startvergleich-2-b7f4",
   "agent": "pi",
   "model": "anthropic/claude-opus-5-6:high",
   "submission": "dd2265e4429f",
   "refused": false
  },
  {
   "at": "2026-12-26T14:51:19.166Z",
   "prompt": 2,
   "project": "kraftbuch-startvergleich-1-3299",
   "agent": "pi",
   "model": "openai-codex/gpt-6.3-astra:high",
   "submission": "dd2265e4429f",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:51:19.166Z",
 "seen": [
  {
   "at": "2026-12-26T14:57:52.370Z",
   "file": "design/vergleich-startseite/entwurf-b.html"
  },
  {
   "at": "2026-12-26T14:57:52.370Z",
   "file": "design/vergleich-startseite/entwurf-a.html"
  },
  {
   "at": "2026-12-26T15:00:57.735Z",
   "file": "design/vergleich-startseite/vergleich.html"
  }
 ],
 "linked": 2
}
```

Unexercised: the choice after this comparison (compare-show covers it with the stub), and a provider that routes a model name to another model of its own.
