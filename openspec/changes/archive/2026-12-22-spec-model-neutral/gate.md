# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: The change edits spec text, one test block and one README paragraph. A slip could change what a gate requirement demands while looking like a rename, so a later review would judge the gate against a weaker rule; the text comparison with the base covers that. A test that is too loose would let a model update drop a measured effort. No script, seed value, agent definition or installed file changes, and nothing reaches credentials, schemas, external contracts or state machines, so the class is `none` and the tier `internal-tooling`.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: The specs no longer name the reviewing model, so a swap to a weaker model breaks no requirement; the seed and the agent definitions show every such edit in review.
- **Out of scope for blocking**: Model versions in tests, fixtures, archived changes, evidence, roadmaps and the README's description of today's configuration; the wording of the eight example-only requirements beyond the model names.
