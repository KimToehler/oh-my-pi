# Spec Delta

## MODIFIED Requirements

### Requirement: A fix or a merge re-runs only the QA rows it can change

The final verification wave SHALL merge the default branch into the work branch before F1 captures any row. A fix, or a later merge of the default branch, SHALL stale a QA row only when its diff can change the behaviour that row observed. A row that creates state a stale row needs SHALL be re-run with it. Every other row SHALL be carried with a one-line reason, listed in the fix-delta brief or, before the first F2 wave, in its QA matrix, so a reviewer can object to a carry.

#### Scenario: Fix outside a row's behaviour

- **WHEN** a fix only changes an error message that no QA row observes
- **THEN** every row is carried with its reason, and the delta brief lists them

#### Scenario: Fix verification beside a carried row

- **WHEN** a fix cannot change what a carried full-suite QA row observed
- **THEN** the row stays carried with its earlier capture, and the fix round's full suite still runs as fix verification without replacing that capture

#### Scenario: Default branch integrated before F1

- **WHEN** the final verification wave starts and the default branch is not an ancestor of the work branch
- **THEN** it is merged and committed before F1 captures any row, so F1 observes the tree that will merge

#### Scenario: Default branch moves after F1

- **WHEN** the default branch moves after F1 and is merged before the gate's first `GC baseline`
- **THEN** before any reviewer is dispatched, every row whose behaviour the merged diff can change is re-run, and every other row is carried with its reason in the wave's QA matrix

#### Scenario: Objected carry

- **WHEN** the delta reviewer rejects a carry because the fix touches the carried row's behaviour
- **THEN** that row is re-run before the next wave

#### Scenario: Stale row needs another row's state

- **WHEN** a fix stales a row that needs state another row creates, such as the session a sign-in row opens, and the fix cannot change what that other row observed
- **THEN** both rows run together, the state row counts as re-run and its new result replaces the earlier one, a red result of either row fails QA, and every row that is neither stale nor supplies state stays carried with its reason

#### Scenario: State row turns red

- **WHEN** a row that runs for the state it creates still creates that state but misses its expected result, and the stale row that needed the state passes
- **THEN** QA fails on the state row, even when the fix did not cause its failure, and its earlier green capture is not reported as carried

#### Scenario: Selected rows keep a verdict

- **WHEN** the QA script can select rows only in a mode that skips its final verdict and exits 0 with a red row
- **THEN** the partial run's result rests on the script's final verdict or on the recorded result of every selected row, never on that mode's exit code

#### Scenario: State leaves no row to carry

- **WHEN** the stale rows and the rows that supply their state are the whole matrix
- **THEN** the fix-delta brief lists no carried row and gives the reason, which names the state the re-run row supplies

#### Scenario: Negative control

- **WHEN** an orchestrator carries a row whose observed transition the diff of a fix or of a merged default-branch change rewrites, and neither the delta brief nor the QA matrix lists that carry, or reports a state row's earlier capture as carried after running that row for a stale one and discarding its result
- **THEN** that gate MUST fail
