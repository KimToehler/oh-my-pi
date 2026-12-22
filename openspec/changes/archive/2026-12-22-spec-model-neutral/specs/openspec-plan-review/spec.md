# Spec Delta

## MODIFIED Requirements

### Requirement: Fixed reviewer briefs on a pinned model

Every full-round plan-reviewer task SHALL carry the brief fixed in the schema verbatim with only the repository and change paths filled in, followed by its depth's fixed scope paragraph and nothing else; a delta check SHALL carry the schema's fixed delta brief with only the paths, the fix entries and the patch path filled in. The team seed SHALL pin `plan-reviewer` through `task.agentModelOverrides` to exactly one `provider/model` with an effort.

#### Scenario: Standard dispatch

- **WHEN** a `standard` change starts round 1 in an agent directory seeded from the team config and signed in to the provider of the seed's `plan-reviewer` pin
- **THEN** the one `plan-reviewer` task carries the fixed brief and the all-scopes paragraph, and its run resolves to the model and effort that pin names

#### Scenario: Negative control

- **WHEN** an instruction adds its own focus, a file list or a summary of the change to a brief, or the seed leaves `plan-reviewer` unpinned, on a role reference such as `@advisor`, or on a model without an effort
- **THEN** review of that instruction or seed MUST fail

### Requirement: A dispatch counts only on its pinned model

Before a review's first dispatch, and before each resumed or repeated round, the instruction SHALL resolve the pin of `plan-reviewer` and of `blocker-verifier`, as requirement "A gate agent's pin comes from the member's configuration" defines, before it enters the architecture consultation or dispatches a reviewer. The consultation resolves the `architecture-oracle` pin on its own entry, as requirement "A consultation counts only on its pinned model" defines. When any resolution fails, it SHALL dispatch nothing, write no record, and tell the user which setting the resolution named.

After every dispatch the instruction SHALL read the `provider/model` of every turn in the dispatch's session file and record them per dispatch under `- **Models**:` in `review.md`. It SHALL compare each turn's model name with the pin's model name, as the last `/` segment without its effort suffix; the provider SHALL NOT take part in the comparison. A dispatch with any turn on another model name SHALL count as one without a structured result. The pin SHALL be resolved again from the configuration for every check, never remembered from an earlier session. Each counted dispatch's independence label from the author's models SHALL be recorded under `- **Warnings**:` when it is not `cross-provider`.

#### Scenario: Credential fallback to the parent model

- **WHEN** the pinned `plan-reviewer` model has no working credentials, so both attempts of a `standard` round-1 dispatch run on the parent session's model
- **THEN** neither verdict counts, the round is incomplete, no `review.md` is written, and the user is told which model the dispatch ran on instead of its pin

#### Scenario: Retry chain switches a reviewer mid-run

- **WHEN** scope A's session records its last turns on `anthropic/claude-d` after the retry chain switched it from its pin, and its fresh retry runs on the pin throughout
- **THEN** the round continues with the retry's verdict, the Reviewer field lists the retry's id, and `- **Models**:` lists both attempts, the switched one marked as having no verdict

#### Scenario: Pinned model through another provider

- **WHEN** the configuration pins `plan-reviewer` to `gpt-a:high` and every turn of the dispatch ran on `openai-codex/gpt-a`, or the pin is `router/cx/gpt-a:high` and every turn ran on `openai-codex/gpt-a`
- **THEN** the dispatch counts, and `- **Models**:` records `openai-codex/gpt-a` for it

#### Scenario: Pin through a role

- **WHEN** the configuration sets `task.agentModelOverrides.plan-reviewer` to `@review` and `modelRoles.review` to `anthropic/claude-a:high`, and every turn of the dispatch ran on `anthropic/claude-a`
- **THEN** the dispatch counts, while a dispatch whose turns ran on `openai-codex/gpt-b` does not

#### Scenario: Substituted verifier

- **WHEN** both verifier attempts of a rejecting round run on a model other than the verifier's pin
- **THEN** the round is recorded REJECT with Awaiting `triage` and its findings untriaged, as for a verifier without a structured result

#### Scenario: Installation without the pin

- **WHEN** the configuration has no `task.agentModelOverrides` entry for `plan-reviewer` and the agent directory has no definition naming its model, as on an installation updated without merging the new seed entry
- **THEN** the review dispatches nothing, writes no `review.md`, and tells the user to add `task.agentModelOverrides.plan-reviewer`

#### Scenario: Verifier role not set

- **WHEN** `plan-reviewer` resolves, but the override for `blocker-verifier` is `@verify` and the configuration sets no `modelRoles.verify`
- **THEN** no `plan-reviewer` is dispatched either, and the user is told to set `modelRoles.verify`

#### Scenario: Reviewer shares the author's vendor

- **WHEN** the session that wrote the plan ran on `anthropic/claude-a` and the counted `plan-reviewer` dispatch ran on its pin `anthropic/claude-b`
- **THEN** its verdict counts, and `- **Warnings**:` names that dispatch with `same-provider`

#### Scenario: Negative control

- **WHEN** an instruction counts a verdict or triage result from a dispatch whose session records a model name other than its pin's, compares with the definition's model while an override for that agent is set, dispatches a reviewer before every pin of the review resolved, refuses a dispatch only because its provider differs from the pin's or its label is `same-provider` or `same-model`, or writes a record whose `- **Models**:` omits a dispatch of the recorded round
- **THEN** review of that instruction MUST fail
