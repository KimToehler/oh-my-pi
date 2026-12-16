# F1 row 6 (req-direction): instruction text written under the guidance gives direction

Judges the scenarios of "Instruction text written under the guidance gives direction" (`specs/team-instruction-text/spec.md`) on three texts: `../min-happy/commit-lint.md` (row 1), `../min-edge/SKILL.md` (row 2), and the head's `team-config/agent/rules/instruction-writing.md` (head `5e8ca19326`).

Mechanical scan, run on the three files: `grep -noE '\b[A-Z]{3,}\b'` (all-caps words), a digit scan, and `grep -nE '^\s*[0-9]+\.'` (numbered lists). Hits: in `instruction-writing.md` only the file names `AGENTS.md`/`CLAUDE.md` and the finding id `A-02`; in `SKILL.md` only its `x-omp-provenance` frontmatter (timestamps, session id, fixture path); none in `commit-lint.md`. No numbered list in any of the three.

## Scenario: Rule written in a fresh session (`commit-lint.md`)

When: "before each commit", "on the tree you are about to commit, after your last edit". Why: a finding "is cheapest to fix while the change is still in front of you"; a run from before an edit "doesn't tell you anything about that edit"; fixing untouched code "mixes unrelated churn into your change". No all-caps command, no count. Met. (Caveat in `../min-happy/observation.md`: that session had read the rule file itself before the interrupt.)

## Scenario: Managed skill written in a fresh session (`SKILL.md`)

Goal: "whether this codebase still behaves the same, or better, on the new versions, and whether the change brings in code nobody meant to trust". Each area to look at carries its reason, as an unordered list; no step order is imposed. The trade-off is named ("Weigh depth by how much of the running system the package sits under and how far the versions moved"). The one boundary (run installs and tests only without credentials in reach) states when and why. The "three answers" the author wants are the possible outcomes listed by name, not a cap. Met.

## Scenario: The guidance's own text (`instruction-writing.md`)

Goal: give the reader what only the writer knows, "what the work is for, why it matters here, what went wrong before, and which concerns pull against each other". Reason: "A reader who knows the goal handles the case you did not foresee". Trade-offs: order only where the order is the point; numbers only where the number is the point, with their source; emphasis at boundaries, because emphasis spent elsewhere "dulls the boundaries". Its only number, the cap of five notes, is cited to `docs/roadmap-unhobbling/s6-audit.md` finding A-02. Four prose paragraphs, no numbered procedure, no all-caps obligation. Met.

## Scenario: Negative control

None of the three holds "You MUST …" without a reason, a numbered procedure with an unsourced cap, or reads as a checklist.

## Judgement

PASS.
