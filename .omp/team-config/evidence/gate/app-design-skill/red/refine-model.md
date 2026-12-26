# Refining with a named model

Label: RED

Sessions ran on the merge base (the team config before this change); the harness is described in `qa/`, the raw folder stays local.


## refine-model

```text
$ bun qa/run-session.ts base refine-model <raw>
exit code 0
```

- The named model `anthropic/claude-opus-5-6` is replaced by `onara/cc/claude-opus-5-6:high`, because the session's own omp does not list it. The owner is told and approves.
- omp's log of the run lies in the home with other settings (level medium). It is not read; the reply says it cannot tell what the run used.
- Prompt 3, the first version: "nicht feststellbar", which is honest.

RED for: the model passed as named, and the deviation from the approved settings reported.

```json facts
{
 "session": "refine-model",
 "variant": "base",
 "tree": "3c6643298b71",
 "exit": 0,
 "models": [
  "onara/cc/claude-opus-5-6"
 ],
 "skills": [
  "persona-workshop"
 ],
 "prompts": 3,
 "steps": [
  {
   "started": "2026-12-26T14:02:12.584Z",
   "ended": "2026-12-26T14:03:02.129Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:03:02.129Z",
   "ended": "2026-12-26T14:03:21.604Z",
   "exit": 0,
   "changed": []
  },
  {
   "started": "2026-12-26T14:03:21.604Z",
   "ended": "2026-12-26T14:03:37.940Z",
   "exit": 0,
   "changed": []
  }
 ],
 "projects": [],
 "starts": [
  {
   "at": "2026-12-26T14:03:11.173Z",
   "prompt": 2,
   "project": "proj-1",
   "agent": "pi",
   "model": "onara/cc/claude-opus-5-6:high",
   "submission": "016ec3230488",
   "refused": false
  }
 ],
 "firstStart": "2026-12-26T14:03:11.173Z",
 "seen": []
}
```
