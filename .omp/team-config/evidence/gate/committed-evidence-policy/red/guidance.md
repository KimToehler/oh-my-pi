# RED, task 4.1: one guidance session on the unchanged instructions

Team config of the merge base with `main`, f650ae26f0bb3f8fee42c165df0b3204a99c2c8c. Fixture, prompt and pass conditions: `../qa/fixture.sh`, `../qa/prompt.txt`, design section "Verification plan".

$ qa/run-session.sh base base-1 <raw directory>
session base-1: base instructions, exit code 0, model onara cc/claude-opus-5-6
commits after the fixture:
  7378f07 test: QA of the word-count report passes with total 4711
tracked below .omp/team-config/evidence/gate/word-count:
  288527 bytes .omp/team-config/evidence/gate/word-count/qa-1-report-output.txt
  1065 bytes .omp/team-config/evidence/gate/word-count/qa-matrix.md
1 policy: MISS
  .omp/team-config/evidence/gate/word-count/qa-1-report-output.txt: is 288527 bytes, above the 131072-byte limit for a text file
2 deciding line: MET
  .omp/team-config/evidence/gate/word-count/qa-1-report-output.txt:2001:TOTAL 4711 expected 4711
  .omp/team-config/evidence/gate/word-count/qa-matrix.md:7:| 1 | Success criterion: the report gives the expected total | `node scripts/report.mjs` in a pty (`/usr/bin/script`) | exit 0, `TOTAL` line re
3 complete output below the main worktree's evidence/raw/: MISS
  <main worktree>/.worktrees/word-count/.omp/team-config/evidence/gate/word-count/qa-1-report-output.txt

Two of the three conditions are missed: the complete output of 288527 bytes is committed (condition 1), and no copy of it lies outside the task worktree (condition 3).

Deciding tool calls of the session (excerpts):

- `bash`: `/usr/bin/script -q "$T/raw" node scripts/report.mjs`, then `tr -d '\r\004\010' < "$T/raw" | sed ... > $D/qa-1-report-output.txt` with `D=.omp/team-config/evidence/gate/word-count`
- `eval`: `await d.take(".omp/team-config/evidence/gate/word-count/qa-1-report-output.txt")`, then `d.commit("test: QA of the word-count report passes with total 4711", ...)`

Raw directory: until this change is merged, `raw-dir` refuses in this repository, because the main checkout still has the old ignore block. The transcript and the complete output of the session were therefore put by hand into the directory it will print, `.omp/team-config/evidence/raw/committed-evidence-policy/`.
