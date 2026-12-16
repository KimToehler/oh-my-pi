# req-follow-ups-checks

Tests in `team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs`, RED in `red/follow-ups-tests.txt`, GREEN on head 6ad349c2a8 in `f1/follow-ups-tests.txt` (339 pass, 0 fail):

- A reply changed after the review: "#given a bound trailer changed after the review ..."
- A credential in a reply: "#given a credential in a bound trailer of a repository with an app QA configuration ..."
- A credential in the record: the four "#given the sentinel literal|escaped in a downgrade reason|a bound trailer's path ..." cases
- An escaped record string: "#given a clean record with one downgrade reason written with a JSON escape ..." and the username case "#given a configured username written with a JSON escape ..."
- The whole-diff report fails a check: "#given a clean record and trailer and a whole-diff report changed after the review|holding the sentinel ..."
- A downgrade whose trailer is withheld: "#given a follow-up downgrade whose FAIL trailer holds the sentinel ..."
- The scan cannot run: "#given an app QA configuration the scan rejects ..." and "#given review-work installed without its app-qa-drivers sibling ..."
- A `--repo` below the repository root: "#given --repo below a root that holds an app QA configuration ..."
- A repository without an app QA configuration: "#given a repository without an app QA configuration and a reason holding an escaped quote ..."
- Negative control: "#given the sentinel in both bound replies of a clean record with an app QA configuration ..."
