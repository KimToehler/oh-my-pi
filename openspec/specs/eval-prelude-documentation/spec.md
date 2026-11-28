# eval-prelude-documentation Specification

## Purpose
Defines how an eval prelude's documentation reaches the model: written into the eval tool description, linked as a readable topic, or sent as a guide after the prelude's first use, so that capabilities stay usable without paying for their documentation in every request.

## Requirements

### Requirement: Computer documentation delivery is selectable
The setting `computer.documentation` SHALL accept `inline` and `first-call`, defaulting to `inline`. With `inline` and the `computer` prelude enabled, the eval tool description SHALL contain the full `computer` documentation, as it does without this setting.

#### Scenario: Default keeps the documentation inline
- **WHEN** a session with `computer.enabled: true`, the `read` tool and no `computer.documentation` value builds its eval tool description
- **THEN** the description contains the full `computer` documentation block

#### Scenario: Negative control
- **WHEN** the same session is built with `computer.documentation: first-call`
- **THEN** a check that the description contains the full `computer` documentation block MUST fail

### Requirement: First-call mode lists computer in one line
With `computer.documentation: first-call`, the `computer` prelude enabled and the `read` tool active, the eval tool description SHALL list `computer` among the preludes whose guide follows the first call, with its one-line summary and its `help://eval/computer` topic, and SHALL NOT contain the full documentation. The `computer` system-prompt guidance block SHALL stay.

#### Scenario: Description carries only the listing
- **WHEN** a session with `computer.enabled: true`, `computer.documentation: first-call` and the `read` tool builds its system prompt
- **THEN** the eval tool description lists `computer` in the first-call block with `help://eval/computer`, omits the full documentation, and the system prompt still contains the computer-use guidance block

#### Scenario: Negative control
- **WHEN** the description of that session is checked for the inline `computer` documentation block
- **THEN** a check that the block is present MUST fail

### Requirement: First-call mode delivers the full documentation after first use
With `computer.documentation: first-call` and the `read` tool active, after the tool batch holding the first eval cell that names or calls `computer`, the session SHALL send the full `computer` documentation (the text inline mode would show, with the active `computer.takeover` wording) as a hidden guide message. It SHALL send it again only when the context no longer holds it.

#### Scenario: Guide follows the first computer cell
- **WHEN** a first-call session runs an eval cell whose code names `computer` (for example `typeof computer`)
- **THEN** the next model request contains a hidden guide message holding the full `computer` documentation, and a later cell naming `computer` while that message is still in context adds no second copy

#### Scenario: Negative control
- **WHEN** a first-call session runs only eval cells that never name `computer`
- **THEN** a check that a model request contains the `computer` documentation MUST fail

### Requirement: Sessions without read keep inline topics
A session without the `read` tool SHALL get every eval documentation topic, including `computer`'s, inline in the eval tool description and SHALL receive no first-call guide, whatever `computer.documentation` says.

#### Scenario: No read tool overrides first-call
- **WHEN** a session with `computer.enabled: true`, `computer.documentation: first-call` and no `read` tool builds its eval tool description and then runs a cell naming `computer`
- **THEN** the description contains the full `computer` documentation and no hidden guide message is sent

#### Scenario: Negative control
- **WHEN** that session's eval tool description is checked for a `help://eval/computer` link without the documentation text
- **THEN** a check that only the link is present MUST fail

### Requirement: The delivery mode is fixed for a running session
A session SHALL read `computer.documentation` once, when it creates its `computer` prelude, and SHALL keep that mode for its lifetime: changing the setting afterwards SHALL NOT change the eval tool description sent to the provider nor the session's guide behaviour. Sessions created after the change SHALL use the new value.

#### Scenario: Mid-session change leaves the provider-bound description unchanged
- **WHEN** a running session with the `computer` prelude created and `inlineToolDescriptors: off` has its `computer.documentation` value changed from `inline` to `first-call`, and another from `first-call` to `inline`, and each then sends its next model request
- **THEN** each next request carries an eval tool description byte-identical to the one its session sent before the change

#### Scenario: Negative control
- **WHEN** a new session is created after the value changed from `inline` to `first-call`
- **THEN** a check that its eval tool description equals the first session's description MUST fail
