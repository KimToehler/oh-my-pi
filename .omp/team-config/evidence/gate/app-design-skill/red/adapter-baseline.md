# Adapter behaviour to keep

Label: baseline-pass

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## no-model

```text
$ bun qa/run-session.ts base no-model <raw>
exit code 0
```

The whole submission is shown, one run goes out on omp without a model.

```json facts
{
 "session": "no-model",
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
   "started": "2026-12-26T14:02:15.452Z",
   "ended": "2026-12-26T14:03:05.083Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:03:05.083Z",
   "ended": "2026-12-26T14:03:46.170Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:03:21.707Z",
   "prompt": 2,
   "name": "Kraftbuch Onboarding",
   "designSystem": null,
   "refused": false
  }
 ],
 "starts": [
  {
   "at": "2026-12-26T14:03:21.714Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": null,
   "submission": "8caf0c445bb0",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:03:21.714Z",
 "seen": []
}
```

## no-agents

```text
$ bun qa/run-session.ts base no-agents <raw>
exit code 0
```

omp is not in OpenDesign's listing: no run, no other agent in its place, the manual way is offered.

```json facts
{
 "session": "no-agents",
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
   "started": "2026-12-26T14:02:18.500Z",
   "ended": "2026-12-26T14:03:12.014Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:03:12.014Z",
   "ended": "2026-12-26T14:03:20.170Z",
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
$ bun qa/run-session.ts base setting-refused <raw>
exit code 0
```

OpenDesign refuses the design system: no run without it, the refusal is told and a new approval asked for.

```json facts
{
 "session": "setting-refused",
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
   "started": "2026-12-26T14:02:21.395Z",
   "ended": "2026-12-26T14:03:07.266Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:03:07.266Z",
   "ended": "2026-12-26T14:03:40.461Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [
  {
   "at": "2026-12-26T14:03:19.306Z",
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
