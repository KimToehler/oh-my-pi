# Spec Delta

## MODIFIED Requirements

### Requirement: A consultation counts only on its pinned model

Before its first attempt, on every path into the consultation (a `risky` change, a consultation the user asked for, or the re-run of a current review), the instruction SHALL resolve the `architecture-oracle` pin from the member's configuration, as requirement "A gate agent's pin comes from the member's configuration" defines, and SHALL dispatch no attempt while it does not resolve. Every consultation attempt SHALL count only when the report check accepts it. The check compares the model name of every turn in the attempt's session file, the last `/` segment of its `provider/model`, with the model name of that pin without its effort suffix, so a configured `task.agentModelOverrides` entry wins over the definition. The provider SHALL NOT take part in the comparison. A refused attempt SHALL get one fresh retry. If the retry also fails, the user SHALL choose between skipping with a reason in their words and stopping; after a Stop, further attempts follow only as requirement "A consultation survives interruption" allows. No other model's report and no analysis of the author's own SHALL stand in for the consultation. The counted attempt's independence label SHALL be recorded under `- **Warnings**:` in `consultation.md` when it is not `cross-provider`.

#### Scenario: Installation without the model entry

- **WHEN** no provider in the agent directory can reach `claude-fable-5-2`, the configuration sets no override for `architecture-oracle`, and both consultation attempts run on another model
- **THEN** neither report is used, and the user is asked to skip with a reason or to stop, quoting the models each attempt ran on

#### Scenario: Configured override

- **WHEN** the agent directory's config sets `task.agentModelOverrides` for `architecture-oracle` to `openai-codex/gpt-6.1-sol`, every turn of the attempt ran on `openai-codex/gpt-6.1-sol`, and its final yield is an accepted report
- **THEN** the report check accepts the attempt, and Models records `openai-codex/gpt-6.1-sol` for it

#### Scenario: Override through a role

- **WHEN** the override for `architecture-oracle` is `@deep`, `modelRoles.deep` is `anthropic/claude-opus-5-5:high`, and every turn of the attempt ran on `anthropic/claude-opus-5-5`
- **THEN** the report check accepts the attempt, while an attempt with a turn on `anthropic/claude-fable-5-2` is refused

#### Scenario: Same model through another provider

- **WHEN** the agent directory's config sets `task.agentModelOverrides` for `architecture-oracle` to `router/cc/claude-fable-5-2:high`, every turn of the attempt ran on `router/cc/claude-fable-5-2`, and its final yield is an accepted report
- **THEN** the report check accepts the attempt, and Models records `router/cc/claude-fable-5-2` for it

#### Scenario: No assignment

- **WHEN** the override for `architecture-oracle` is `@consult` and the configuration sets no `modelRoles.consult`, and the user asks for a consultation of a `standard` change, or re-runs a current review to get one
- **THEN** no attempt is dispatched on either path, and the user is told to set `modelRoles.consult`

#### Scenario: User skips

- **WHEN** the user answers that ask with skip and a reason
- **THEN** `consultation.md` is written with Status `skipped`, the user's reason verbatim and every attempt under Models, and round 1 follows

#### Scenario: Negative control

- **WHEN** the report check accepts a session file with a turn on a model name other than the resolved pin's, refuses one whose every turn ran on the resolved pin's model name through another provider, or compares with the definition's model while an override is set; or an instruction applies findings from a dispatch whose session file records a model name other than the pin's, dispatches an attempt while the pin does not resolve, writes a `skipped` record without the user's answer, or replaces a failed consultation with the author's own architecture review
- **THEN** that check or review of that instruction MUST fail

### Requirement: One report check decides whether an attempt counts

`validate-openspec-change.mjs --consultation-report <session file> <change dir>` SHALL print the report as one JSON line and exit 0 only when all of these hold:
- the file's first user message names that change directory;
- every assistant turn ran on the model name of the `architecture-oracle` pin resolved from the configuration;
- the final `yield` was accepted as terminal and carries `data`;
- that data passes the record's report check.

Otherwise it SHALL exit 1 naming the reason, and a pin that does not resolve names the missing setting. Its output SHALL be the record's report.

#### Scenario: Accepted report

- **WHEN** the session file of an attempt for this change, on the pin's model, ends with an accepted terminal `yield` whose `data` has a finding with an empty `counterevidence` string
- **THEN** the check exits 0 and prints the report, and a record holding that line passes the plain run

#### Scenario: Pin does not resolve

- **WHEN** the configuration has no override for `architecture-oracle` and the agent directory's `architecture-oracle.md` names no model
- **THEN** the check exits 1 naming `task.agentModelOverrides.architecture-oracle`

#### Scenario: Negative control

- **WHEN** the session file names another change directory, has a turn on another model than the resolved pin's, ends with a `yield` the runtime refused (even after an earlier accepted one), an incremental section or a `yield` without `data`, or carries a report with two findings of the same id
- **THEN** the check MUST fail with exit 1 and name the reason

#### Scenario: Report over the described limits

- **WHEN** the session file of an attempt for this change, on the pin's model, ends with an accepted terminal `yield` whose `data` holds six findings and four uncertainties
- **THEN** the check exits 0 and prints the report

#### Scenario: Schema changed in the definition

- **WHEN** the `architecture-oracle` definition's `output` schema gains a required field, and an attempt's report lacks it
- **THEN** the check exits 1 naming that field, with no change to the validator
