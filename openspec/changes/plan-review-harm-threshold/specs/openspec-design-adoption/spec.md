# Spec Delta

## MODIFIED Requirements

### Requirement: Decision content

Each covered mechanism SHALL get one `### Build vs. adopt: <mechanism>` subsection under Decisions recording what the repository and its dependencies offer with `PATH:LINE`, what the platform offers with a documentation URL, `none` with the searches where nothing was found, per library candidate its URL, newest release and date, licence, maintenance state and verdict, and a decision. A build or reject verdict SHALL name its gap.

#### Scenario: Partial coverage

- **WHEN** a maintained candidate is stable on Android and iOS and experimental on desktop, and the change requires stable components on every target including desktop
- **THEN** the decision names the desktop gap with its source and states which part is adopted and which is built or handled otherwise

#### Scenario: Nothing found

- **WHEN** no repository code, platform API or library covers the mechanism
- **THEN** the decision records what was searched where, and the decision is build with the gap

#### Scenario: Negative control

- **WHEN** a decision rejects a candidate without a gap, or lists a candidate without its newest release and date
- **THEN** a plan review that ends without a finding naming the missing gap or fact (a blocker when the mechanism is auth, crypto or protocol, a recorded note otherwise) MUST fail

### Requirement: Plan review checks the decision

The plan reviewer covering correctness (`standard` all scopes, `risky` scope A) SHALL read the `Build vs. adopt` rule from the project's `omp-gated` schema. It SHALL return a blocker when a covered auth, crypto or protocol mechanism lacks its decision, or its decision misses a line or candidate fact, is open, or has a build or reject verdict naming no gap; the same gaps for any other covered mechanism SHALL be notes. A complete decision SHALL produce neither.

#### Scenario: Complete decision passes

- **WHEN** the design adopts a maintained OIDC library through a complete `Build vs. adopt` decision
- **THEN** no blocker about that decision survives the `blocker-verifier` triage as confirmed and blocking

#### Scenario: Incomplete record of a non-security mechanism

- **WHEN** a design builds its own retry helper with a decision whose candidate line omits the licence
- **THEN** the reviewer reports a note naming the missing licence, and the round's verdict does not turn on it

#### Scenario: Incomplete record of an auth mechanism

- **WHEN** a design adopts a maintained OIDC library through a decision whose candidate line omits the newest release and date
- **THEN** the reviewer reports a blocker naming the missing fact, and the `blocker-verifier` confirms it as blocking

#### Scenario: Negative control

- **WHEN** a plan hand-builds OIDC with PKCE without a `Build vs. adopt` decision, or its OIDC decision is open or builds without naming a gap
- **THEN** the plan review MUST fail with REJECT and a blocker, confirmed as blocking by the `blocker-verifier`, naming the missing decision, gap or open decision
