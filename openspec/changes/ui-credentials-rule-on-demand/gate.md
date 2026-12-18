# Gate

- **Mandatory class**: auth-secrets-pii
- **Depth**: risky (the Mandatory class is not none)
- **Risk tier**: product
- **Author's risk assessment**: The change alters how the guardrails that keep real-account credentials, login surfaces and driver output out of transcripts reach a session: from an injected rule before a matching call runs to a listed rule the session reads itself. If sessions do not read it, a QA session can capture a login surface, read a credentials file or read unscanned driver output into a transcript that cannot be scrubbed, which is a credential leak; the class is `auth-secrets-pii` for that consequence, as for the two earlier changes to this rule's triggers (`2026-12-04-qa-rule-trigger-scope`, `2026-12-16-credentials-rule-scope-2`). Today the rule is switched off entirely (`e90779fb58`), so the change restores reachability against that state while removing the mechanical guarantee of the state before it. Breakage of the tests or the replay is caught by their own runs; the model-behaviour risk is shown by the real-surface F1 rows. Tier `product`, because the guardrail protects real credentials.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**:
  - No mechanism stops a session, QA or not, that drives a UI or opens evidence it did not write (driver output, gate reports, stored gate records and their trailers) before it has read the rule: the requirements still hold as written and fail for such a session, but they are met by the session following its listing, the team `AGENTS.md` and the team skill, which the pilot and the F1 rows show on their tasks, not by an interrupt. Where a session does not follow them, the driver's redaction and the sweep of kept flow output (requirement "Kept flow output holds no dev credential") still keep configured values out of driver output, and the replay's information lines count, after the install, how many recorded app-QA sessions drove before reading the rule.
  - A call sent in the same reply as the session's first read of the team skill runs before the skill or the rule can reach the session; the routing requirement exempts that call for evidence reads, and the scan, the driver's redaction and the sweep of kept output stay in force.
- **Out of scope for blocking**:
  - The rule body's guardrails outside its opening paragraph and the clause this change drops from its `computer` bullet, which keep their bytes; findings about their content become follow-ups.
  - The `app-qa-evidence` rule and its conditions, which this change does not touch.
  - The README follow-ups this change does not take (`team-config/README.md:467`, `team-config/README.md:490`).
