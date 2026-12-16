# req-follow-ups-report (F2 wave 2, re-run on head 0ad3b2258d14)

Requirement: merge-gate-record / The follow-ups report prints what the record binds for follow-up. Level integration; tests in `team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs`.

Per scenario, RED and GREEN:

- Overridden record with a whole-diff report: RED `red/follow-ups-tests.txt` (fail, `validator: Unknown option '--follow-ups'`); GREEN below.
- Record read after the merge (rewritten by task 4.1): RED and GREEN in `f2-fix/after-merge-test.txt` (unchanged validator of main a5bc9266d5: 1 fail, `Unknown option '--follow-ups'`; head: 1 pass); GREEN again below. The test binds a gate record the full validator accepts, commits a source change past its `reviewed_sha`, asserts the full validator exits 1 with stderr starting `reviewed_sha: `, and asserts `--follow-ups` prints the same report as before that commit.
- No record at the path: RED `red/follow-ups-tests.txt`; GREEN below.
- Unparseable record (invalid JSON, another schema, verdicts not an array): RED `red/follow-ups-tests.txt`; GREEN below.
- Negative control (unbound earlier-wave reply, residual downgrade): RED `red/follow-ups-tests.txt`; GREEN below.

Every case runs a second time under `node --permission --allow-fs-read=* --allow-child-process` and must match the plain run; the two probe tests show those flags deny a write.

GREEN on head, verbatim (`E/wave-2/qa12-follow-ups-report-tests.txt`):

```
head 0ad3b2258d14
$ bun test team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs -t 'overridden record with a whole-diff report|record read after the merge|no file at --record|a record with (invalid JSON|another record schema|verdicts that are not an array)|unbound earlier-wave reply|follow-ups permission flags' --reporter=junit --reporter-outfile=/tmp/qa12.xml
 9 pass
 0 fail
Ran 9 tests across 1 file. [2.44s]
tests run (junit, skipped ones omitted):
- (pass) #given an overridden record with a whole-diff report #when --follow-ups runs #then it prints B1's downgrade, B2 as not for follow-up and both bound replies
- (pass) #given a record whose evidence folder holds an unbound earlier-wave reply and a residual downgrade #when --follow-ups runs #then neither the unbound reply nor the residual reason nor a downgrade line for it is printed
- (pass) #given a record read after the merge #when --follow-ups runs on a HEAD past reviewed_sha #then it prints the same report as before while the full validator blocks
- (pass) #given no file at --record #when --follow-ups runs #then it says no gate record exists there and exits zero
- (pass) #given a record with invalid JSON #when --follow-ups runs #then it prints blocked, names the defect and prints no reply
- (pass) #given a record with another record schema #when --follow-ups runs #then it prints blocked, names the defect and prints no reply
- (pass) #given a record with verdicts that are not an array #when --follow-ups runs #then it prints blocked, names the defect and prints no reply
- (pass) #given the follow-ups permission flags #when the process writes below os.tmpdir() #then the write fails with ERR_ACCESS_DENIED and leaves no file
- (pass) #given the follow-ups permission flags #when a child process writes below os.tmpdir() #then the write fails with ERR_ACCESS_DENIED and leaves no file
```
