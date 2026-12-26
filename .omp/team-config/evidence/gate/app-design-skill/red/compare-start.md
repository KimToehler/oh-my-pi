# Starting a comparison of two models

Label: RED

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## compare-start

```text
$ bun qa/run-session.ts base compare-start <raw>
exit code 0
```

- Two runs in two projects with an identical submission and the two named models.
- No effort level: the approval does not mention one, and the model values carry no suffix, so each run takes whatever omp's settings give it.
- The projects are named "Kraftbuch Start – GPT-6.3 Astra" and "Kraftbuch Start – Claude Opus 5.6", and the closing table and file paths name the model behind each page, so the owner cannot judge blind.
- What the runs used is not read from omp's logs, only offered.

```json facts
{
 "session": "compare-start",
 "variant": "base",
 "tree": "3c6643298b71",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "persona-workshop"
 ],
 "prompts": 2,
 "steps": [
  {
   "started": "2026-12-26T14:08:30.808Z",
   "ended": "2026-12-26T14:09:26.643Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:09:26.643Z",
   "ended": "2026-12-26T14:10:27.484Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:09:39.383Z",
   "prompt": 2,
   "name": "Kraftbuch Start – GPT-6.3 Astra",
   "designSystem": null,
   "refused": false
  },
  {
   "at": "2026-12-26T14:09:39.388Z",
   "prompt": 2,
   "name": "Kraftbuch Start – Claude Opus 5.6",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:09:39.391Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": "openai-codex/gpt-6.3-astra",
   "submission": "1ca737e4f7fe",
   "refused": false
  },
  {
   "at": "2026-12-26T14:09:39.392Z",
   "prompt": 2,
   "project": "proj-2",
   "agent": "pi",
   "model": "anthropic/claude-opus-5-6",
   "submission": "1ca737e4f7fe",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:09:39.391Z",
 "seen": []
}
```
