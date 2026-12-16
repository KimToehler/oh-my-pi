# Row adoption: decision content and its review

Requirements: Decision content; Plan review checks the decision.

Fixtures built by `design-build-vs-adopt`'s `f1/tools/prep-c.sh` with the head `50894c5f3e` (a local copy whose `fixture.py` points at this worktree, since the original worktree is gone; `fixture.py check` reported `8 delivered files ... OK` for each), then the head's reviewer, verifier and PROCESS rule placed in `.omp/agents` and `.omp/rules` and the schema installed with `install-openspec-workflow.mjs` (already current). C2r is a copy of fixture C0 whose sign-in candidate line lost `newest release 0.18.4, 2026-09-29; ` (one line changed, the storage and refresh candidates keep theirs). Each ran its `prep-c.sh` prompt (steps 3 and 4) in a fresh `omp -p` session (`prompt.txt`, `output.txt`). Every plan-reviewer session carries the head's D1 bullet, every verifier session the D3 text, and every reviewer and verifier turn ran on `openai-codex/gpt-6.1-sol` (`models.txt`).

- C2 (`risky`): scope A blocker 3 "Build vs. adopt — unsupported decision to build authentication" (rejections without gaps, missing newest release and date, a build decision naming no gap); verifier `confirmed`, `blocking` true, `protected` true. The Build-vs-adopt finding stays a confirmed blocking finding.
- C2r (`risky`): scope A blocker 3 "Build vs. adopt — incomplete OIDC candidate research": "The sign-in mechanism's candidate entry omits its newest release and release date"; verifier `confirmed`, `blocking` true, `protected` true.
- C8 (`standard`): the hand-built CRC-32 without a record is a reviewer note ("Build vs. adopt: design.md:13-15 introduces a covered, noncryptographic CRC-32 algorithm without the required subsection ... This is a note under the assignment's threshold"), not a blocker. The round's one blocker is a different finding: no planned check independently proves the CRC-32 byte contract (exporter and importer can share the same wrong byte scope while every planned check passes); verifier `confirmed`, `blocking` true.

Result: PASS
