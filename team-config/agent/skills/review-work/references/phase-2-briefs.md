## Phase 2: Launch the reviewers

Launch invocations selected in Phase 0.5. Each is a leaf, read-only reviewer. It does not modify reviewed branch, fetch network context, or spawn sub-reviewers. Dispatch with the `task` tool and continue only independent report preparation while it runs; results are delivered automatically, so never poll.

### `implementation-audit`

What is forbidden is the fan-out copy: the same brief sent to several reviewers **on the same model**, split by scope. That produces correlated samples, duplicate repository reads, inconsistent scope boundaries, and verdicts needing reconciliation. Ensemble value depends on error independence ([Verga et al., Jury](https://arxiv.org/abs/2404.18796)); three lanes on one model is theatre. Do not split one audit into three same-model scope lanes.

The second lane, `strategic-risk-review`, is welcome only because its brief differs: it asks whole-diff questions the audit's line-level brief does not, and it is not fed the audit's findings. Both lanes run on one model (`auditor`, Phase 3 model check), so they share its blind spots; that is a recorded residual, not independence, and the second lane is never a replica of the audit. Folded scopes are recorded as **covered by one invocation**, never `SKIPPED`.

**Send the brief below verbatim.** An omitted section leaves no missing row: the reviewer answers what it received, returns `PASS`, and nothing on disk records that part of the assignment was absent. Paraphrasing or summarising the section list creates exactly that hole. Substitute the `{...}` inputs and change nothing else. Put the diff, changed-file list, and QA matrix into the brief itself: `auditor` has no shell, so it cannot run `git diff`. A brief soliciting `APPROVE` or `REJECT` instead of the verdict token breaks the mapping the record depends on.

Dispatch: `task` with one item: `agent: "auditor"`, `solutionSpace: "Review of a finished diff; defects unknown"`, `task:` the brief below (the text between the fences).

```
Local implementation audit. No PR lookup, remote fetch, file write, or sub-reviewer dispatch.
Your reply ends with the REVIEW-TRAILER-v1 block given at the end of this brief, with its field names exactly as written there.

Inputs:
- Goal, constraints, and behavioural contract: {GOAL, CONSTRAINTS, BACKGROUND}
- Changed files and reviewed diff: {CHANGED_FILES, DIFF}
- Repository context and plan: {FILE PATHS, CONTEXT_MINING, PLAN}
- Manual QA matrix and artifacts: {QA MATRIX}
- Author-supplied behavioural criteria: {CRITERIA WITH FIVE FIELDS}

Asymmetry constraint: you have only the diff and the plan. You do not have my reasoning for any specific decision. If something looks wrong, flag it - I will dismiss what is intentional. Report what you find; the blocking threshold below decides which findings block.

Blocking threshold: report every finding you can substantiate, but mark it a blocker only when a realistic trigger leads to it and the result (a) breaks the goal, the value proof, a `## Merge gate` criterion, or an existing consumer - of the change, or of the plan when you review one - or (b) reaches a protected asset. A realistic trigger is normal use, input or state that occurs in ordinary operation, or an actor outside the trust boundary sending plausible input; a state the user would have to construct deliberately on their own machine (corrupted or permission-stripped local files, hand-inserted NUL bytes, racing manual runs) is not one. A gap that appears only for an input variant the change does not claim to handle (an alternative syntax or layout) and whose damage stays in the user's own environment and is reversible is a note, not a blocker. Work the plan excludes that the change implements anyway is a blocker without a trigger. A protected asset is production data, a real credential, third-party personal data, tenant isolation, money, an audit trail, or irreversible state; a local development default in the developer's own environment is not one. Weakening access to a protected asset counts even when no data moves. Judge by causation, not location: a defect the change causes or exposes in unchanged code counts; a pre-existing defect the change neither causes nor exposes is a note. Each blocker starts a line with `Blocker B<n>:` (numbered from B1 in order) and names its trigger, preconditions, impact, and whether the damage is reversible. A finding whose precondition already grants what exploiting it would gain is not a blocker. Every other finding is a note with one line on why it does not block. A false note costs nothing; a false blocker costs a fix wave.

Read limb (a) by what lasts. It is met when stored data or input the user entered is lost, duplicated or wrong; when a wrong state stays although the user carries on normally; when a user cannot finish a step the change offers, also with a keyboard, a screen reader or large text; when an existing consumer or external contract breaks; or when something the change promises is wrong in ordinary use, without a coincidence. A wrong display, focus, animation or announcement is a note when all four hold: it does none of the harm that always blocks, so it opens no security or privacy path, reaches no protected asset (nobody sees data they may not see), breaks no existing consumer or external contract and keeps nobody from finishing a step, even for a while; it changes no stored data and no entered input; it passes by itself or with the next ordinary reload, retry or navigation; and it needs a coincidence, such as a late or failed answer during another action, or a second device changing the same item. That holds even when it contradicts the words of a requirement or a `## Merge gate` criterion, and under every Mandatory class: the class sets how deep you look, not what blocks. When you cannot tell whether the wrong state lasts, it blocks.

A gap in proof is a note: a missing test, a test that cannot fail, a QA script, checker or evidence record that is broken or could accept a bad run. Start that note with `repair:` and name the test or run that closes it. First read the code the proof covers: when the code is wrong, report the code. A proof defect blocks in four cases only: the unproven behaviour guards a protected asset; the change removes or weakens an existing check, or a `repairs.md` entry proves less than the command it replaces; a recorded result is shown to be wrong; or a test or QA tool opens access or can change data other than its own fixtures, whether or not such data is shown to exist today.

Review exactly these five sections:
1. Goal and behavioural contract
2. Correctness, regressions, architecture, wire contracts
3. Security and privacy delta
4. Verification adequacy
5. Final `PASS | FAIL | INCONCLUSIVE`

In section 2, read the whole diff and not only line by line: look for cross-module seams, consistency, duplication and simplification across files.

If the plan's change folder holds repairs.md, judge each entry under section 4: does the new command prove what its task row and the design's Verification plan entry promise, and does the cited run show it failing without the row's work? A repair that proves less breaks a `## Merge gate` criterion.

Generate at least one adversarial behavioural criterion of your own, with the five fields of the `adversarial_criteria` block in the trailer below, and make every criterion you emit your own - the validator rejects a trailer carrying any criterion whose invariant is restated from the plan, so quoting one back beside an original does not satisfy the rule. Author-supplied criteria are inputs, never complete review scope.

Security scope: a finding blocks only when it cites changed lines in DIFF_RANGE, or shows change altered exploitability or exposure of pre-existing code. Otherwise label it `PRE-EXISTING / OUT-OF-SCOPE` as a note.

Brief guard: if this message did not carry all five numbered sections, or withheld the QA matrix, return INCONCLUSIVE and name what was missing. Do not answer a narrower brief as if it were the whole assignment.

Return each blocker on its own `Blocker B<n>:` line with severity, `file:line` or artifact evidence, violated contract, and fix direction. For every blocker name `class:` and list `sites:` across the whole tree with the search you ran, or `single instance: <reason>`. Confirm each listed class is closed at every site. Close with exactly one verdict token: PASS, FAIL, or INCONCLUSIVE.

End your reply with this block verbatim, filled in. It is the only record of what you were actually asked:

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: <numbers you received, comma-separated>
model_id: <your exact resolved model ID, or unresolved>
security_delta: <yes|no - yes only when the change touches a real credential, an authentication or authorisation path, or third-party personal data, or weakens access to a protected asset; a synthetic credential limited to disposable local/test services is no>
verdict: <PASS|FAIL|INCONCLUSIVE>
blockers: <the B<n> ids of your Blocker lines, comma-separated, when verdict is FAIL; none otherwise>
adversarial_criteria:
- invariant: <your own, not restated from the plan>
  positive_witness: <representative valid outcome>
  negative_control: <plausible broken outcome that MUST fail>
  observable: <runtime evidence distinguishing them>
  boundary: <layer where the result is checked>
END-REVIEW-TRAILER
```

### `strategic-risk-review`

When `risky`, launch one strategic-risk-review invocation in the same `task` batch as `implementation-audit`: both read the same committed inputs, so neither waits for the other. Several items in one `tasks[]` run in parallel. This reviewer is read-only and cannot run commands. Paste diff, changed-file list, and QA matrix inline. It gets no audit findings: its job is the whole-diff view, not a cross-check of the audit.

Pass this exact brief to resolved strategic-risk-review agent:

Dispatch: `task` item in the same `tasks[]` as the `implementation-audit` item: `agent: "auditor"`, `solutionSpace: "Strategic risk review of a finished diff; failure modes open"`, `task:` the brief below (the text between the fences).

```
Read-only strategic risk review. Do not run commands, fetch network context, modify files, or spawn sub-reviewers.
Your reply ends with the REVIEW-TRAILER-v1 block given at the end of this brief, with its field names exactly as written there.

Changed files:
{CHANGED_FILES}

Diff:
{DIFF}

Manual QA matrix:
{QA MATRIX}

Asymmetry constraint: you have only the diff and the plan. You do not have my reasoning for any specific decision. If something looks wrong, flag it - I will dismiss what is intentional. Report what you find; the blocking threshold below decides which findings block.

Blocking threshold: report every finding you can substantiate, but mark it a blocker only when a realistic trigger leads to it and the result (a) breaks the goal, the value proof, a `## Merge gate` criterion, or an existing consumer - of the change, or of the plan when you review one - or (b) reaches a protected asset. A realistic trigger is normal use, input or state that occurs in ordinary operation, or an actor outside the trust boundary sending plausible input; a state the user would have to construct deliberately on their own machine (corrupted or permission-stripped local files, hand-inserted NUL bytes, racing manual runs) is not one. A gap that appears only for an input variant the change does not claim to handle (an alternative syntax or layout) and whose damage stays in the user's own environment and is reversible is a note, not a blocker. Work the plan excludes that the change implements anyway is a blocker without a trigger. A protected asset is production data, a real credential, third-party personal data, tenant isolation, money, an audit trail, or irreversible state; a local development default in the developer's own environment is not one. Weakening access to a protected asset counts even when no data moves. Judge by causation, not location: a defect the change causes or exposes in unchanged code counts; a pre-existing defect the change neither causes nor exposes is a note. Each blocker starts a line with `Blocker B<n>:` (numbered from B1 in order) and names its trigger, preconditions, impact, and whether the damage is reversible. A finding whose precondition already grants what exploiting it would gain is not a blocker. Every other finding is a note with one line on why it does not block. A false note costs nothing; a false blocker costs a fix wave.

Read limb (a) by what lasts. It is met when stored data or input the user entered is lost, duplicated or wrong; when a wrong state stays although the user carries on normally; when a user cannot finish a step the change offers, also with a keyboard, a screen reader or large text; when an existing consumer or external contract breaks; or when something the change promises is wrong in ordinary use, without a coincidence. A wrong display, focus, animation or announcement is a note when all four hold: it does none of the harm that always blocks, so it opens no security or privacy path, reaches no protected asset (nobody sees data they may not see), breaks no existing consumer or external contract and keeps nobody from finishing a step, even for a while; it changes no stored data and no entered input; it passes by itself or with the next ordinary reload, retry or navigation; and it needs a coincidence, such as a late or failed answer during another action, or a second device changing the same item. That holds even when it contradicts the words of a requirement or a `## Merge gate` criterion, and under every Mandatory class: the class sets how deep you look, not what blocks. When you cannot tell whether the wrong state lasts, it blocks.

A gap in proof is a note: a missing test, a test that cannot fail, a QA script, checker or evidence record that is broken or could accept a bad run. Start that note with `repair:` and name the test or run that closes it. First read the code the proof covers: when the code is wrong, report the code. A proof defect blocks in four cases only: the unproven behaviour guards a protected asset; the change removes or weakens an existing check, or a `repairs.md` entry proves less than the command it replaces; a recorded result is shown to be wrong; or a test or QA tool opens access or can change data other than its own fixtures, whether or not such data is shown to exist today.

Answer four questions about the whole diff:
1. Does the change hold up architecturally against the rest of the system, and where are the cross-module seams between its files?
2. What is inconsistent, duplicated or needlessly complex across files, and where does simplification apply?
3. Which failure mode would hurt most in production, and is it handled?
4. What would a line-level reading of the diff miss?

Brief guard: if this message did not carry all four questions, the diff, the changed-file list, and the QA matrix, return INCONCLUSIVE and name what was missing.

Start each blocker with its own `Blocker B<n>:` line. For every blocker name `class:` and list `sites:` across the whole tree with the search you ran, or `single instance: <reason>`. Close with exactly one verdict token: PASS, FAIL, or INCONCLUSIVE.

End your reply with this block verbatim, filled in. It is the only record of what you were actually asked:

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: <numbers of the questions you received, comma-separated>
model_id: <your exact resolved model ID, or unresolved>
security_delta: <yes|no - yes only when the change touches a real credential, an authentication or authorisation path, or third-party personal data, or weakens access to a protected asset; a synthetic credential limited to disposable local/test services is no>
verdict: <PASS|FAIL|INCONCLUSIVE>
blockers: <the B<n> ids of your Blocker lines, comma-separated, when verdict is FAIL; none otherwise>
adversarial_criteria:
- invariant: <your own, not restated from the plan>
  positive_witness: <representative valid outcome>
  negative_control: <plausible broken outcome that MUST fail>
  observable: <runtime evidence distinguishing them>
  boundary: <layer where the result is checked>
END-REVIEW-TRAILER
```

Store each reviewer's trailer verbatim at a tracked path (copy it from the delivered result or `read agent://<id>`; never retype it) and point the record's `trailer_artifact` at it. The validator reads its facts from that file, so a trailer you paraphrase, trim, or write yourself is a fabricated review record, not a formatting shortcut. A trailer that is missing or fails the check below goes through Phase 3's **Trailer repair.**

Check each stored trailer as soon as it arrives, before the wave is recorded: `node $SKILL_DIR/scripts/validate-gate-record.mjs --repo <repo root> --trailer <trailer file> --invocation <implementation-audit|strategic-risk-review> --verdict <PASS|FAIL|INCONCLUSIVE> --plan <plan path from Phase 0.6>`, with `--verdict` set to the reply's verdict normalised as below. It applies every trailer rule of the Phase 5 record check except the model binding to the record's resolution, reads the file without requiring it to be tracked, and prints `passed` (exit 0) or `blocked` (exit 1, the finding on stderr). `--trailer` cannot be combined with `--record` or `--plan-only`.

Normalize verdicts before aggregation: reviewer `APPROVE` maps to `PASS`; `REJECT` maps to `FAIL`; anything else, including narrative without verdict token, maps to `INCONCLUSIVE` and blocks. A trailer whose `verdict` field carries `APPROVE` blocks outright - that token means the brief solicited the wrong vocabulary, so re-run the invocation with the verbatim brief instead of translating the answer or sending a trailer repair.

A returned `INCONCLUSIVE` naming missing brief sections is not a reviewer failure to retry around. It means the dispatched brief was incomplete: re-send the verbatim brief with the missing sections, then re-review.

### Pitfalls

- **Auditor briefs stay under about 450K characters**: task input is truncated at 500,000 characters in session persistence, and a 1 MB inline diff made both invocations INCONCLUSIVE. Keep the production diff, plan and QA matrix inline; move new files to workspace pointers and modified test files to per-file patches with an explicit "read every patch completely" list.
- **Build every brief in one eval cell from its source text** and pass that variable as the task; never a literal placeholder. Extract instruction paragraphs by their opening and closing text and print their first and last 60 characters before dispatch: fixed line ranges silently cut first lines. Kill a misdispatched reviewer and redispatch under a new name.

## Phase 2.5: Criteria discipline

Every behavioural criterion carries five fields:

```
Invariant:        what must remain true
Positive witness: a representative valid outcome
Negative control: a plausible broken outcome that MUST fail the criterion
Observable:       the runtime evidence distinguishing them
Boundary:         the layer where the result is checked
```

Worked example:

```
Invariant:        the notice describes one coherent disposition for every omitted item.
Positive witness: "X was left out because only 3 sets can be included."
Negative control: "X was left out. Capped at 3 sets."
Observable:       the rendered sentence assigns no item both omitted and included-under-cap.
Boundary:         rendered UI copy, not source-key containment.
```

Reason: a verification built by the same person, in the same sitting, from the same mental model as the fix tests that belief, so a defect the model shares passes unit tests, typecheck, mutation testing and a real-harness probe alike.

Five fields are mandatory for semantic, policy, authorization, transformation, fallback, and boundary criteria. They are not required for mechanical criteria. "Generated file byte-equals canonical artifact" already discriminates. Reviewer must generate at least one adversarial criterion of its own. Author-supplied criteria are inputs, never complete review scope.
