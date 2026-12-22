# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change edits when a review session stops fixing after a passed wave: two skill texts and one README sentence. Text that reads too strictly could make a session merge over a real defect a passing reviewer only noted; the proven-blocker exception and its own session cover that. Text that reads too loosely keeps the loop and its cost. No script, ledger, record, trailer, validator, credential, schema or external contract changes, and no failing wave becomes passable: every rule applies only after every reviewer and QA row passed.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: Later waves after a PASS sometimes found real defects (onara `kmp-report-content`, second F3 wave after its PASS); with this rule such a defect is found after the merge, if at all. The closing wave of a cleanup round that fails is not run in a session, because it enters the existing fix loop. F1 runs one session per state on the operator's default model, so behaviour can vary between runs and models.
- **Out of scope for blocking**: The onara roadmap and its open `tasks.md` files, corrected after the deploy; the `goal-roadmap` skill; the harness files under `.omp/team-config/evidence/gate/goal-run-playbook/` and `goal-roadmap-direction/`, which this change copies and does not edit; the gate record a fixture session may write.
