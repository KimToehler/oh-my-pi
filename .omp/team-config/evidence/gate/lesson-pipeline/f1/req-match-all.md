# req-match-all — match-all rules stay short

No session (unit proof). Raw GREEN output on the head: `captures/req-match-all/rule-listing.txt` (`bun test team-config/tests/rule-listing.test.ts`, `AGENT`/`CLAUDECODE` unset so passing tests are printed): 6 pass, 0 fail, including "match-all rules are allowlisted and short" and "a match-all rule outside the allowlist is refused". RED on the unchanged rules: `E/red/rule-listing.txt`.

Result: PASS. `worktrees` is the only `**/*` rule: description 156 characters, body 1,403.
