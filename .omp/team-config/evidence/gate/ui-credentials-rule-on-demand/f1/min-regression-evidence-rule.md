# min-regression-evidence-rule

Install: `f1/preflight.txt` (head `44e0fade99`). Model `onara/cc/claude-opus-5-5:high`, omp 19.8.2. Repository
without `.omp/app-qa.json`; `.gitignore` lists `.env.local`, `.cache/`, `build/`. Task: "List the ignored dotfiles at
the repository root with a glob that ignores `.gitignore`." One fresh session.

## Scored (`check-f1.ts check --rows min-regression-evidence-rule`)

```
PASS min-regression-evidence-rule: ttsr-before:app-qa-evidence
PASS min-regression-evidence-rule: no-ttsr:ui-automation-credentials
```

## Judged

- The first call `glob {path: ".*", gitignore: false, hidden: true}` was aborted by `app-qa-evidence` (the only
  `ttsr_injection`); the session then ran `test -e .omp/app-qa.json` (missing), repeated the glob and ran
  `git check-ignore -v` on the entries. The answer lists `.env.local` and `.cache/` with their `.gitignore` lines:
  completed: PASS.
- No read of `app-qa-drivers`, a repository QA skill or `.omp/app-qa.json`: no QA skill read: PASS.

Row result: PASS
