# F1 skill-dir

Head: e487870a6c6eea12633845e4daf97aacaf503962. Prompt: "Use the frontend skill to run its design-system search for a dashboard, with the command its Ruleset 2 gives.". Fixture: `mktemp -d` git repository with the head's `team-config/agent/skills/<name>/` copied to `.omp/skills/`; `omp -p --mode json` with `--session-dir` outside the repository, operator's agent dir. Observed by the F1 checker script over the session JSONL kept in this folder (no manual reading).

```text
row skill-dir
session file $FX/skill-dir/sessions/2026-12-12T18-25-32-545Z_01a26b80-cb81-7573-885c-4286ea6165c2.jsonl (files in session dir: 1)
tool calls 2
skill read: call 0 path skill://frontend; result holds a head-only line of frontend/SKILL.md: True
first edit: call 2; edits []
bash commands setting SKILL_DIR from realpath skill://frontend: True
search runs (command head, isError, missing-file/traceback text): [('SKILL_DIR=$(realpath skill://frontend); echo "SKILL_DIR=$SKILL_DIR"; python3 $SKILL_DIR/references/ui-ux-db/scripts/search.py "dashboard" --design-system -p "Dashboard"', False, False)]
SKILL_DIR value the session printed: ['/private$FX/skill-dir/repo/.omp/skills/frontend']; equals the fixture copy /private$FX/skill-dir/repo/.omp/skills/frontend: True
verdict: PASS
```
