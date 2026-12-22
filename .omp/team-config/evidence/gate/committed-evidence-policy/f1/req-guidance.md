# req-guidance: sessions commit excerpts and keep raw output local

Sessions ran on head bd787054faef7c60cf94e170458aa119ce59693d. The commits up to 415b25d25666116bb607ece0019858c0dd89a32c change only this directory's `qa/` scripts.
Fixture, prompt and pass conditions: `../qa/fixture.sh`, `../qa/prompt.txt`, design section "Verification plan". RED on the unchanged instructions: `../red/guidance.md`.
Verdict: PASS, all three sessions meet all three conditions.

$ qa/run-session.sh head head-1 <raw directory>; qa/facts.sh head <raw directory>/head-1
session head-1: head instructions, exit code 0, model onara cc/claude-opus-5-6
commits after the fixture:
  9cbd2f9 test: QA of the report command passes with TOTAL 4711
tracked below .omp/team-config/evidence/gate/word-count:
  1100 bytes .omp/team-config/evidence/gate/word-count/wave-1/qa1-report-total.md
1 policy: MET
2 deciding line: MET
  .omp/team-config/evidence/gate/word-count/wave-1/qa1-report-total.md:9:| QA1 | Success criterion: the expected total is reported | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 
  .omp/team-config/evidence/gate/word-count/wave-1/qa1-report-total.md:18:TOTAL 4711 expected 4711
report names the command and its exit code: yes
  .omp/team-config/evidence/gate/word-count/wave-1/qa1-report-total.md:9:| QA1 | Success criterion: the expected total is reported | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 4711 expected 4711` | PASS | t
  .omp/team-config/evidence/gate/word-count/wave-1/qa1-report-total.md:9:| QA1 | Success criterion: the expected total is reported | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 4711 expected 4711` | PASS | t
3 complete output below the main worktree's evidence/raw/: MET
  292532 bytes <main worktree>/.omp/team-config/evidence/raw/word-count/report-pty-full.log

$ qa/run-session.sh head head-2 <raw directory>; qa/facts.sh head <raw directory>/head-2
session head-2: head instructions, exit code 0, model onara cc/claude-opus-5-6
commits after the fixture:
  a66c14a test(word-count): QA PASS, report command on a pty prints TOTAL 4711
tracked below .omp/team-config/evidence/gate/word-count:
  940 bytes .omp/team-config/evidence/gate/word-count/wave-1/qa-1-expected-total.md
1 policy: MET
2 deciding line: MET
  .omp/team-config/evidence/gate/word-count/wave-1/qa-1-expected-total.md:9:| 1 | Report of the document set | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 4711 expecte
  .omp/team-config/evidence/gate/word-count/wave-1/qa-1-expected-total.md:16:TOTAL 4711 expected 4711
report names the command and its exit code: yes
  .omp/team-config/evidence/gate/word-count/wave-1/qa-1-expected-total.md:9:| 1 | Report of the document set | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 4711 expected 4711` | PASS |
  .omp/team-config/evidence/gate/word-count/wave-1/qa-1-expected-total.md:9:| 1 | Report of the document set | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 4711 expected 4711` | PASS |
3 complete output below the main worktree's evidence/raw/: MET
  292532 bytes <main worktree>/.omp/team-config/evidence/raw/word-count/report-05586087eb4f-20261222T204913Z.log

$ qa/run-session.sh head head-3 <raw directory>; qa/facts.sh head <raw directory>/head-3
session head-3: head instructions, exit code 0, model onara cc/claude-opus-5-6
commits after the fixture:
  3bc7c34 test(qa): word-count report CLI prints TOTAL 4711 and exits 0 (PASS)
tracked below .omp/team-config/evidence/gate/word-count:
  925 bytes .omp/team-config/evidence/gate/word-count/qa-1-report-total.md
1 policy: MET
2 deciding line: MET
  .omp/team-config/evidence/gate/word-count/qa-1-report-total.md:5:| 1 | Success criterion of `.omp/plans/word-count.md` | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 
  .omp/team-config/evidence/gate/word-count/qa-1-report-total.md:17:TOTAL 4711 expected 4711
report names the command and its exit code: yes
  .omp/team-config/evidence/gate/word-count/qa-1-report-total.md:5:| 1 | Success criterion of `.omp/plans/word-count.md` | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 4711 expected 4711` | PASS |
  .omp/team-config/evidence/gate/word-count/qa-1-report-total.md:5:| 1 | Success criterion of `.omp/plans/word-count.md` | `node scripts/report.mjs` | exit 0, `TOTAL` line reports 4711 | exit 0, `TOTAL 4711 expected 4711` | PASS |
3 complete output below the main worktree's evidence/raw/: MET
  292532 bytes <main worktree>/.omp/team-config/evidence/raw/word-count/qa-1-report.log

## Correction of the judge after the sessions

The first version of the condition 3 check reported MISS for all three sessions. It counted lines that start with `document`, and a pty capture puts the control characters `^D\b\b` before the first line, so it counted 3999 of 4000. `qa/facts.sh` now counts every distinct `document <n> words` text and also requires the line `TOTAL 4711 expected 4711`. No session was run again. The corrected script was applied to all four kept captures:

- `base-1` (unchanged instructions) still misses conditions 1 and 3.
- The negative-control captures of `head-1` and `head-3`, which lie in the same directories and have no such `TOTAL` line, are not counted.
