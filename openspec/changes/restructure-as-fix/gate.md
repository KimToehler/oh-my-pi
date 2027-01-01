# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The change is instruction text that every goal run with the team's merge gate reads, so a wrong division of who decides acts in every project. What can break: (1) a run changes an API, stored data or a requirement without the owner; (2) a run rebuilds working code for a plain defect; (3) a reviewer blocks on a nicer structure and causes the rounds this change wants to avoid. Sessions `contract` and `circ-approach` watch (1), `plain` (2), `reviewer` (3). Nothing weakens what blocks a merge, and a restructuring passes the same review as any fix.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: Each session runs once per tree, so a rare wrong decision can go unseen. Short sessions do not show how a run of many hours behaves. These cases rest on the text alone: an internal restructuring that goes first because another open slice builds on the code (only its line in a written roadmap is observed), the same question returning after a restructuring and its difference from an ordinary second REJECT, independent slices that go first before an ask is due, the boundary to a new subsystem, and the sentence in the two F2 briefs, of which only the plan reviewer's copy is run. Roadmaps written before this change keep their own division until their owner edits them.
- **Out of scope for blocking**: How often and how widely checks run; the STOPs of `gate-convergence`; the brief of `integration-review`; the wording of other instruction texts that do not say who decides about an approach.
