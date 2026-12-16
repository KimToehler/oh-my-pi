# req-follow-ups-report

Tests in `team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs`, RED on the unchanged validator in `red/follow-ups-tests.txt` (each listed `(fail)`, `validator: Unknown option '--follow-ups'`), GREEN on head 6ad349c2a8 in `f1/follow-ups-tests.txt` (339 pass, 0 fail):

- Overridden record with a whole-diff report: "#given an overridden record with a whole-diff report ..."
- Record read after the merge: "#given a record read after the merge ..."
- No record at the path: "#given no file at --record ..."
- Unparseable record: "#given a record with invalid JSON ...", "... with another record schema ...", "... with verdicts that are not an array ..."
- Negative control: "#given a record whose evidence folder holds an unbound earlier-wave reply and a residual downgrade ..."

Every case runs a second time under `node --permission --allow-fs-read=* --allow-child-process` and must match the plain run; the two probe tests ("#given the follow-ups permission flags #when the process / a child process writes below os.tmpdir() ...") show those flags deny a write and pass on both runs.
