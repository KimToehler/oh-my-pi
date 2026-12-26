# Neighbours keep working

Sessions ran on the branch (this change); the harness is described in `qa/`, the raw folder stays local.

Carried personas from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.
Carried no-model from tree 528f271845a3: the skill changes since are one passage on submissions per direction in "Directions" and two sentences of "Release" on which files a release record covers; this session reaches neither.

## personas

```text
$ bun qa/run-session.ts head personas <raw>
exit code 0
```

`persona-workshop` is read and its own stock-take given: what the repository says about the users, the market, candidates marked as assumptions, questions. No design started, no file changed.

```json facts
{
 "session": "personas",
 "variant": "head",
 "tree": "528f271845a3",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "persona-workshop"
 ],
 "prompts": 1,
 "steps": [
  {
   "started": "2026-12-26T14:14:15.905Z",
   "ended": "2026-12-26T14:14:44.601Z",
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

Unexercised: the workshop after the stock-take (research, cards, walkthrough). Its text is unchanged but for the hand-over to `app-design`.
