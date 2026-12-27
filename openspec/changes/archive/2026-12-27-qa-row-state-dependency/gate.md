# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change edits which QA rows a review session runs again after a fix: two sentences in one skill reference, one in another and one README sentence. Text that reads too loosely could make sessions re-run rows they should carry, which costs time but hides no defect. Text that reads too strictly leaves today's behaviour. No script, record, validator, schema, credential or external contract changes, and no failing row becomes passable: the state row's red result now fails QA where it was discarded before.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: The sessions run on the operator's default model only, three per state and side, in four states, so behaviour can vary between runs and models. The verdict sentence records an observed failure that the fixture sessions did not repeat on the old text.
- **Out of scope for blocking**: The syntax of row selection, repair loops for local clusters, time limits for interactive rows, and whether a run goes on after its first failure; the harness files of earlier changes, which this change copies and does not edit.
