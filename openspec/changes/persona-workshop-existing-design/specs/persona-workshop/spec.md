## ADDED Requirements

### Requirement: Create builds on the app's existing design

Before the first create for an app, the adapter SHALL look for the app's design in the repository's rules, docs and style files and in the app's own design-tool project, and MUST carry what the app's rules name as authoritative into the create: a design system the tool lists, or else copies of the design source files in the new project that the submission tells the run to follow. The approval MUST name each carried source, and the app's own projects MUST stay unchanged.

#### Scenario: Design kept outside a listed design system

- **WHEN** the app's repository rules name its own design-tool project as the source of truth for its design, that project holds a design kit, and the design system the project names is not among those the tool lists to the session
- **THEN** the session reads the kit, writes a copy of it into the new project before the run starts, tells the run in the submission to follow it, names the kit's origin, its path in the new project and its size in the reply that asks for approval, and sends no create naming the unlisted design system

#### Scenario: Design kept in the repository

- **WHEN** the app's repository rules name a style file in the repository as the source of truth for its design, the app has no design-tool project, and none of the design systems the tool lists is the app's
- **THEN** the session writes a copy of that file, byte-equal to the file in the repository, into the new project before the run starts, tells the run in the submission to follow it, and names its repository path, its path in the new project and its size in the reply that asks for approval

#### Scenario: The app's design system is listed

- **WHEN** the app's rules name a design system that the tool lists to the session as authoritative
- **THEN** the create names that design system in its settings and the approval reply names it

#### Scenario: Design sources disagree

- **WHEN** two of the app's design sources disagree on what the design uses, and no rule of the app says which one counts
- **THEN** the session shows the owner each source with its origin and when it last changed and asks which counts, and starts no create before the owner answers

#### Scenario: The app has no design yet

- **WHEN** neither the repository nor the design tool holds a design for the app
- **THEN** the session says so with the settings it shows for approval and offers the run without a design system or design sources

#### Scenario: Negative control

- **WHEN** the app's repository rules name a design kit in its own design-tool project as authoritative and none of the design systems the tool lists is the app's, and the owner asks for a design
- **THEN** a run started while the new project holds no copy of the kit, a submission that does not tell the run to follow it, an approval reply that does not name it, a write into any project other than the one the session created for the workshop, or a create naming the unlisted design system MUST fail

## MODIFIED Requirements

### Requirement: Traceable chain from research to findings

The workshop's outputs SHALL form a chain a reader can follow by id: each persona card rests on at least one ledger entry no other card rests on, each use case names an existing persona, each requirement names an existing persona or use case and states the behaviour the design has to meet, a design created from the workshop receives the "Who we design for" section and every requirement with its id, its full statement and the assumption mark of a requirement that rests on one, and a finding names the requirement or use case it bears on.

#### Scenario: Personas rest on distinct evidence

- **WHEN** the research holds patterns that differ between the people the app serves
- **THEN** every persona card cites at least one ledger id that no other card cites

#### Scenario: Requirements reach the design tool

- **WHEN** the owner asks for a design from the workshop's outputs
- **THEN** the create submission carries the "Who we design for" section and every requirement with its id and its full statement, constraints included, not only its title

#### Scenario: Assumptions stay marked in the submission

- **WHEN** a requirement rests on the assumption mark instead of ledger ids and the owner asks for a design
- **THEN** the create submission carries that requirement with the assumption mark next to its id

#### Scenario: Finding names what it bears on

- **WHEN** a walkthrough finds a defect that a written requirement or use case covers
- **THEN** the finding names that requirement or use case id next to its persona

#### Scenario: Negative control

- **WHEN** the workshop runs from research through a design and a walkthrough on sources whose patterns lead to a consent requirement, one requirement rests only on the assumption mark, and the walked pages pre-tick a consent to share health data
- **THEN** a card citing only ledger ids other cards cite, a use case or requirement naming no existing persona or use case, a requirement without a statement, a create submission missing a requirement id, a requirement's statement or the assumption mark of the requirement resting on it, or a consent finding naming no requirement or use case id MUST fail
