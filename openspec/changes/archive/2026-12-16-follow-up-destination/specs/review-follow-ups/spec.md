# Spec Delta

## ADDED Requirements

### Requirement: Propose declares the follow-up destination
`/opsx-propose` SHALL end `proposal.md` with `## Follow-ups destination`, holding one repository path or `none (<reason>)`. A document the user named as destination is the path. Else it SHALL be the one plan or roadmap the change is a slice of that has `## Follow-ups` (named by the request or project context, or linking a document the request names); with no such, the one named document with the section. Two or more at either step, or none, give `none`.

#### Scenario: Roadmap reached through the slice's source document
- **WHEN** the request names only `docs/roadmap/w/s2.md`, which `docs/roadmap/w.md` links as a slice, `w.md` has `## Follow-ups`, and the proposal also names `docs/ref.md`, which has the section too
- **THEN** the proposal's `## Follow-ups destination` holds `docs/roadmap/w.md`

#### Scenario: Two programs
- **WHEN** the request names `docs/roadmap/w.md` and `docs/roadmap/v.md` as the programs the change serves, and both have `## Follow-ups`
- **THEN** the section holds `none` with a reason naming both

#### Scenario: No candidate
- **WHEN** the roadmap the request names has no `## Follow-ups` section and no document the proposal names has one
- **THEN** the section holds `none` with a reason, and no document is edited

#### Scenario: Negative control
- **WHEN** the request names `docs/ROADMAP.md`, which has no `## Follow-ups` section, and the user named no destination
- **THEN** a proposal that declares `docs/ROADMAP.md` MUST fail the requirement

## MODIFIED Requirements

### Requirement: Follow-ups go to the plan or roadmap the proposal names
The destination SHALL be the path under `proposal.md`'s `## Follow-ups destination`; the archive appends there without asking, adding the section at the document's end when it is missing. With `none` or no such section, it SHALL be the one document outside `openspec/` the proposal names with `## Follow-ups`; with none or several, the archive SHALL ask, offering the named documents, an entered path and skip. It SHALL never write elsewhere unasked.

#### Scenario: One named roadmap with the section
- **WHEN** `proposal.md` has no `## Follow-ups destination`, names `docs/roadmap/x.md`, which has `## Follow-ups`, and no other named document has the section
- **THEN** the items are appended to that section without a question

#### Scenario: Declared destination among several named documents
- **WHEN** `proposal.md` declares `docs/roadmap/w.md` and also names `docs/ref.md`; both have `## Follow-ups`
- **THEN** the items are appended to `docs/roadmap/w.md` without a question, and `docs/ref.md` is unchanged

#### Scenario: Declared destination without the section
- **WHEN** `proposal.md` declares `docs/follow-ups.md`, which has no `## Follow-ups` section
- **THEN** the archive adds `## Follow-ups` at the end of `docs/follow-ups.md` with the items, without a question

#### Scenario: Declared none
- **WHEN** `proposal.md` declares `none (no roadmap)` and names exactly one document with `## Follow-ups`
- **THEN** the items are appended to that document without a question

#### Scenario: Proposal names no document
- **WHEN** the proposal names no document and there are collected items
- **THEN** the archive asks, and a path the user enters receives the items under a new `## Follow-ups` section

#### Scenario: Negative control
- **WHEN** `proposal.md` declares `docs/roadmap/w.md`, and the archive writes the items to `docs/ref.md`, which the proposal also names, or asks the user for a destination
- **THEN** that outcome MUST fail the requirement

### Requirement: Propose takes matching follow-ups into the new change
Before drafting the proposal, `/opsx-propose` SHALL read the `## Follow-ups` sections of the plans or roadmaps the request or project context names and of the document it declares as the follow-up destination. Each item whose location or area the change will touch SHALL be listed under the proposal's `## Follow-ups taken` as the repository path of its document followed by the bullet verbatim, and covered by the change's scope, unless the user declines it; other items stay where they are.

#### Scenario: Touched location
- **WHEN** project context names `docs/roadmap/w.md`, which lists an item at `src/a.ts:12`, and the change modifies `src/a.ts`
- **THEN** the proposal's `## Follow-ups taken` holds `docs/roadmap/w.md` with that bullet verbatim, and its What Changes covers it

#### Scenario: Item in the declared destination
- **WHEN** the request names only `docs/roadmap/w/s2.md`, the proposal declares `docs/roadmap/w.md` as the follow-up destination, `w.md` lists an item at `src/a.ts:12`, and the change modifies `src/a.ts`
- **THEN** the proposal's `## Follow-ups taken` holds `docs/roadmap/w.md` with that bullet verbatim

#### Scenario: Negative control
- **WHEN** the change modifies `src/a.ts` and the item at `src/a.ts:12` is neither listed nor declined by the user
- **THEN** the proposal MUST fail the requirement

### Requirement: The bump procedure names every team addition to the generated commands
The README's OpenSpec bump procedure SHALL name each team addition to the generated `opsx-*.md` commands (command, step, title) and SHALL tell the maintainer to re-apply all of them after regenerating, so a bump cannot silently drop the follow-up steps.

#### Scenario: Bump after this change
- **WHEN** a maintainer follows the procedure for a new OpenSpec version
- **THEN** it names the `opsx-apply.md` worktree step, the `opsx-archive.md` follow-up step, the `opsx-propose.md` follow-up step, the `opsx-propose.md` follow-up destination step and the `opsx-propose.md` goal-mode continuation as the expected diff and the steps to re-apply

#### Scenario: Negative control
- **WHEN** the procedure names the other additions but not the `opsx-propose.md` follow-up destination step
- **THEN** that procedure MUST fail the requirement
