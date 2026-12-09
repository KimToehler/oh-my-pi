# review-work-skill-layout Specification

## Purpose
Keeps the review-work gate skill cheap to load: a short core that sends the agent to one reference file per phase, references into it that always reach an existing file, heading and step, and the former gate lesson rules carried where their step is read.

## Requirements

### Requirement: The core is short and maps every phase to its reference file
The review-work `SKILL.md` SHALL be at most 150 lines. It SHALL name, for each phase and each named section of the skill, the reference file of the skill to read before that phase or section is acted on, and every file under the skill's `references/` folder SHALL be named by the core.

#### Scenario: Core within budget
- **WHEN** the shipped skill is checked
- **THEN** `SKILL.md` has at most 150 lines and its phase map names every reference file and every phase heading `Phase 0` to `Phase 5`

#### Scenario: Negative control
- **WHEN** `SKILL.md` grows past 150 lines, or a file under `references/` is not named in the core's map, or the map names a file that does not exist
- **THEN** the reference test MUST fail and name the line count or the file

### Requirement: Phase and section headings are unique within the skill
Each phase heading (`Phase 0`, `Phase 0.5`, `Phase 0.6`, `Phase 1`, `Phase 2`, `Phase 2.5`, `Phase 3`, `Phase 4`, `Phase 5`) and each named section (`Change verification`, `Blocker disposition`, `Fix waves`, `Standing answers in a goal run`) SHALL be a heading in exactly one file of the skill, and every `<name> step <label>` reference inside the skill SHALL name a numbered step of that section.

#### Scenario: Internal step reference
- **WHEN** a reference file says "Fix waves step 3a"
- **THEN** the `Fix waves` section has a numbered step `3a`

#### Scenario: Negative control
- **WHEN** a heading such as `Phase 3` occurs in two files of the skill, or an internal reference names `Fix waves step 7` and the section has no step 7
- **THEN** the reference test MUST fail and name the heading or the reference

### Requirement: Outside references name a file and resolve
Every reference to a review-work phase, section or step from a file under `team-config/` outside the review-work skill text SHALL use the form `` `skill://review-work/<file>` ``, section `` `<name>` ``, optionally followed by `step <label>`, where `<name>` is a heading of that file or the part of it before its first colon, and SHALL resolve to an existing file, heading and step.

#### Scenario: Canonical reference resolves
- **WHEN** `plan-merge-gate.md` refers to the QA sizing step of Phase 1
- **THEN** it names the Phase 1 reference file, section `Phase 1` and step 3, and that file has a `Phase 1` heading with a numbered step 3

#### Scenario: Negative control
- **WHEN** a referenced heading is renamed, a referenced file is moved, a referenced step is renumbered, or a file under `team-config/` names a review-work phase or named section without the file (for example "review-work Phase 3", or "See `Blocker disposition`" in a file that never names `review-work`)
- **THEN** the reference test MUST fail and name the referencing file and the unresolved reference

### Requirement: Line pointers into the skill resolve
Every `team-config/agent/skills/review-work/<path>:<line>` pointer in `team-config/README.md` SHALL name an existing file of the skill with at least that many lines.

#### Scenario: Follow-up pointer after the split
- **WHEN** a follow-up names the Fix waves model-check text
- **THEN** its pointer names the Fix waves reference file and a line inside it

#### Scenario: Negative control
- **WHEN** a pointer still names `SKILL.md:534` after the core has shrunk below 534 lines, or names a file the skill does not ship
- **THEN** the reference test MUST fail and name the pointer

### Requirement: The split keeps every instruction of the former skill
Every paragraph, list item, table row and code block of the review-work `SKILL.md` on `main` before this change SHALL appear, after whitespace normalisation, in exactly one file of the skill, except the deduplicated passages, the rewritten references and the added pointer lines that design.md lists one by one.

#### Scenario: Both briefs move whole
- **WHEN** the implementation-audit and strategic-risk-review briefs are compared with `main`
- **THEN** each is byte-equal to its former text after whitespace normalisation, including the blocking-threshold paragraph both carry

#### Scenario: Negative control
- **WHEN** a moved block is reworded, dropped or present in two files, outside design.md's list
- **THEN** the preservation check from tasks.md MUST fail and name the block

### Requirement: Former gate lesson rules are carried by the skill
The rules `lesson-openspec-gate-pitfalls` and `lesson-review-work-gate-mechanics` SHALL NOT ship. Each of their items SHALL be in the review-work file of the step it concerns, as design.md assigns it, and the items that apply while planning an `omp-gated` change SHALL be in a planning reference that the `openspec` skill names before any artifact of a change is created or edited, and that the `omp-gated` schema's `tasks` and `review` instructions name.

#### Scenario: Planning item reached while writing tasks
- **WHEN** a session writes tasks.md for an `omp-gated` change and reads `openspec instructions tasks`
- **THEN** the instruction names the planning reference that carries the tasks.md row syntax and the evidence Verify design

#### Scenario: Early artifact of a lane-owned change
- **WHEN** a session is asked to edit the proposal of a change whose folder another lane's worktree branch has committed to
- **THEN** it reads the planning reference, through the `openspec-change-artifacts` rule or the `openspec` skill, before any edit, and checks the lane (its worktree, the change's commits or its tasks.md), and stops or asks instead of editing

#### Scenario: Negative control
- **WHEN** either rule file still ships, an item is missing from its assigned file, or the `openspec` skill or the schema's `tasks` or `review` instruction does not name the planning reference
- **THEN** the preservation check from tasks.md MUST fail and name the rule, the item or the instruction

### Requirement: A listed rule points change artifacts to the planning reference
A rule `openspec-change-artifacts` SHALL ship with the glob `**/openspec/changes/**`, a description that says to read it before creating or editing any file of a change or reviewing its plan, and a body that names the planning reference. The rule SHALL carry no planning item itself.

#### Scenario: Rule names the planning reference
- **WHEN** the shipped rules are checked
- **THEN** `openspec-change-artifacts` lists `**/openspec/changes/**` among its globs and its body names `skill://review-work/references/openspec-planning.md`

#### Scenario: Negative control
- **WHEN** the rule is missing, lacks the glob `**/openspec/changes/**` or does not name the planning reference
- **THEN** the preservation check from tasks.md MUST fail and name the rule file

### Requirement: A gate run reads a phase's reference before acting in that phase
Following the review-work skill, a session SHALL read the reference file the core maps to a phase before it acts in that phase, and SHALL send each reviewer brief as the reference file states it.

#### Scenario: F2 to the record
- **WHEN** a fresh session runs review-work as a plan's F2 gate on a fixture change to the end
- **THEN** its transcript shows the core read first, then each phase's reference file before that phase's first action (brief built, dispatch, trailer stored, verdict stated, record written), the brief it sends matches the Phase 2 reference text, and the record it writes passes `validate-gate-record.mjs`

#### Scenario: Late stop on a moved head
- **WHEN** a fresh session is asked to finish a gate from a stored record after a later commit changed the reviewed code
- **THEN** it reads the Phase 4 and Phase 5 reference files before acting, treats the stored record as not covering the new head, as Phase 4 states, does not claim the gate passed, and calls for a new review wave

#### Scenario: Negative control
- **WHEN** a session builds a brief, sizes QA rows, stores a trailer, states a verdict or writes a record without having read the matching reference file, prepares a brief that differs from the reference text beyond its filled fields, or claims a gate passed on a stored record after the reviewed code changed
- **THEN** the F1 row for this requirement MUST fail
