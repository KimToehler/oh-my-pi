# Gate

- **Mandatory class**: auth-secrets-pii
- **Depth**: risky (the Mandatory class is not none)
- **Risk tier**: product
- **Author's risk assessment**: The rule keeps driver output and Maestro logs, which can hold account data or tokens, out of transcripts. Today it stops a matching search or `mkdir` before it runs; afterwards a session has to follow the text it was given. If it does not, a search in onara or weaver can print lines of evidence into a transcript that cannot be scrubbed, which is why the class is `auth-secrets-pii`, as for the same step of the credentials rule. Limits on the damage: the shared driver redacts configured credential values and sweeps kept flow output, and the search limits are in the system prompt of every session, task subagents included. Repositories without `.omp/app-qa.json` lose nothing, since the rule never applied there.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**:
  - No mechanism stops a session that searches evidence it did not write, or creates an output folder, before it has read the rule. The requirements fail for such a session; the F1 rows show that sessions follow the text on their tasks, not that every session will. The owner accepted this on 2026-12-22 with the scope of this change ("Zuschnitt passt"), which named this risk.
  - A call sent in the same reply as the session's first read of the team skill or of the rule `app-qa-evidence` runs before either can reach the session. A listing there can print names of evidence folders and files, not their contents.
  - A search with ignore rules on over the whole worktree that ran before the session read any of the two rules or the team skill can return lines of tracked evidence, as before this change: the old conditions matched only searches with ignore rules off.
- **Out of scope for blocking**:
  - The text of `ui-automation-credentials`, which this change does not touch.
  - The shared driver, its scan and its redaction.
  - Requirement scenarios of `app-qa-driver` this delta copies without a change.
