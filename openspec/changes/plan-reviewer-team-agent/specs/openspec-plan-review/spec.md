# Spec Delta

## MODIFIED Requirements

### Requirement: Fixed reviewer briefs on a pinned model

Every full-round plan-reviewer task SHALL carry the brief fixed in the schema verbatim with only the repository and change paths filled in, followed by its depth's fixed scope paragraph and nothing else; a delta check SHALL carry the schema's fixed delta brief with only the paths, the fix entries and the patch path filled in. The `plan-reviewer` definition the team config installs SHALL name exactly one `provider/model` with an effort, and the team seed SHALL set no override for it.

#### Scenario: Standard dispatch

- **WHEN** a `standard` change starts round 1 in an agent directory freshly installed from the team config and signed in to the provider the installed `plan-reviewer` definition names
- **THEN** the one `plan-reviewer` task carries the fixed brief and the all-scopes paragraph, and its run resolves to the model and effort that definition names

#### Scenario: Negative control

- **WHEN** an instruction adds its own focus, a file list or a summary of the change to a brief, or the installed `plan-reviewer` definition names no model, a role reference such as `@advisor`, a list, or a model without an effort, or the seed sets `task.agentModelOverrides.plan-reviewer`
- **THEN** review of that instruction, or the check of that definition or seed, MUST fail
