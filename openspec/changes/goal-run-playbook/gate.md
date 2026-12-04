# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none, and the change adds an authoring skill without altering a review, gate or release mechanism: review-work, the schema, the validators and the opsx prompts stay untouched)
- **Risk tier**: product
- **Author's risk assessment**: The change ships model-read text to every agent dir of the team config. The worst plausible outcome is a goal run designed from a bad default or a misread rule: it wastes hours of verification, or it stops or continues when it should not. It cannot reach credentials, production data or another repository, because the skill only shapes the roadmap and prompt a session presents for the owner to start. A second, smaller risk is a description that loads the skill for ordinary planning requests and adds goal-run sections nobody asked for; the F1 regression row checks that. Tier `product` because the team config is installed into users' agent dirs, and class `none` because no auth, schema, wire contract or shared state changes.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: Model sessions vary, so five F1 rows with one session per scenario do not prove that every future session follows the skill; the rows show that the text is followed and that it catches the planted defects, and the transcripts are kept for later comparison.
- **Out of scope for blocking**: The goal runtime and its prompts (D5 dropped that change, with its evidence), the existing roadmaps and goal records of other repositories, and metrics tooling for goal runs.
