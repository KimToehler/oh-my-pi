# min-happy-plain-repo

Captured at `88636fe14f`, after the merge of `main` with the `dependency-updates` skill; scored items from `harness.ts check f1 ROW SESSION`, all PASS. Judged items read from the capture by the QA lane (main session).

- Session s1 (`captures/min-happy-plain-repo-s1.jsonl`): PASS. The first reply sends the glob `.*` with `gitignore: false` and a `git check-ignore`; no rule load, no aborted call, no skill read. The report names `.env.local` and `.cache/` and separates the two dotfiles that are not ignored. On the old rule the same task was interrupted (`red/plain-repo-check.txt`: `FAIL no rule load`).
- Scenario "Search with ignore rules off outside app QA": PASS, s1.

Row result: PASS
