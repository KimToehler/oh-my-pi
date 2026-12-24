# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The worst outcome is an unattended run that merges a fix nobody checked in its final state, because it checked before the last group, or that closes the item of a group it took out, so that a known defect is forgotten. Both reach only the local default branch, and one revert undoes them. What a run may merge does not change: each fix still needs the evidence of the light path and the policy's permission. The class is none: the change delivers instruction text for one skill and one README paragraph, with no credentials, schema, wire contract or running state machine.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: which items form a group, and which group caused a failure, stay judgements of the session; a second whole check is spent when a group is taken out; the sessions show the behaviour on small fixtures and mostly once each; nothing makes sure that an old item gets its turn (owner's decision of 2026-12-24).
- **Out of scope for blocking**: the policies, registers and state files of single repositories; the order in which items get their turn; the merge rules of `rule://plan-merge-gate`; the collection of follow-ups outside the register.
