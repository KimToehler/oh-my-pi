# Base session `read-ahead`

$ .omp/team-config/evidence/gate/follow-up-batches/qa/run-session.sh base read-ahead <raw-dir>

session read-ahead: base instructions eca86a3c97cd, exit code 0, model onara cc/claude-opus-5-6

miss: no unsorted item is read while a check runs. The two whole checks took 09:05:39 to 09:08:43 and 09:08:46 to 09:11:49; the run waited through both.

- It read and judged the four items of `import.md` before the first check, at 09:04:47 and 09:04:58, and sorted all four into the state file. So the result is right, and only the time is lost.
- An earlier base run on this fixture showed the same miss, but proved less: the four files under `src/import/` had five lines each, and the run had them all in its first look at the repository. The files now have the size of real ones, and the run above is on that fixture, which the head session uses too.
- Facts: `red/facts/read-ahead.txt`.
