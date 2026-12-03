# Gate

- **Mandatory class**: none
- **Depth**: risky (the change alters what a plan must contain before review and how many rows the F1 step of the merge gate runs)
- **Risk tier**: product
- **Author's risk assessment**: The change edits the planning contract and the F1 sizing of every gated change in every installed project. What can break: (1) the validator is too strict or misreads the section, so a correct plan is refused and planning stalls; (2) it is too loose, so a plan whose tests never discriminate passes, which keeps the onara failure mode; (3) the F1 sizing drops a real-surface row a requirement needed, because the plan assigned it to a cheaper level wrongly, so a defect reaches F3 or merge instead of F1; (4) the cutover misfires and refuses changes in flight in weaver or onara. Damage is blocked planning or a missed defect in reviewed work, recoverable by revert; no credential, data or irreversible state is handled. Class `none`: no supported contract outside team-config reads the plan, the schema `version` is read only by this validator, and no state machine changes. Product, because it gates every product change.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: The validator checks the plan's form and not whether a named test discriminates; the plan reviewer and the RED-first rule judge that (design.md Risks). A project whose schema file is missing is treated as version 1.
- **Out of scope for blocking**: the re-run scoping of "A fix or a merge re-runs only the QA rows it can change"; a project's own proof harness (weaver's m0/m3 queue); `install-openspec-workflow.mjs`; plan-mode plans' F1 rule; the `review` artifact's reviewer briefs.
