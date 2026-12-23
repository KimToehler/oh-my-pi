# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The worst outcome is an unattended run that drops or garbles follow-ups while it moves them on the default branch of a product repository, so that a known defect is forgotten. It needs an owner whose policy names one register and says how such a commit lands; the change ships neither. The move is one commit that holds nothing else, touches Markdown only and can be reverted. The second outcome is an archive that writes to the wrong place; the summary names each file, and the item keeps its source. A run's permission to merge code does not change. The class is none because the change delivers instruction text: no credentials, schema, wire contract or concurrent state.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: which file of a folder an item belongs in, and whether an item concerns the code a change touches, stay judgements of the session; an archive on a branch without the move can leave a finished item in the register until a run checks it; a document that a long-lived worktree changes is not collected; findings outside a `## Follow-ups` heading stay unseen; the sessions show the behaviour on small fixtures and mostly once each.
- **Out of scope for blocking**: the policies, registers and roadmaps of single repositories; the later audit skill; the intake test of the archive (which finding counts); the merge rules of `skill://follow-up-fixes` and `rule://plan-merge-gate`; `validate-gate-record.mjs` and the gate record.
