### 1. Architecture and seams

The text-only design fits the existing gate: `gate-convergence` records what happened, `fix-waves.md` routes the decision, and `standing-answers.md` defines what the run may decide. Roadmap authoring turns that policy into instructions for a specific run. The main defect is where the gate’s pause rule meets the roadmap’s progress record.

Blocker B1: The new F2 scope-escalation path conflicts with the required pause record. When a roadmap-driven goal gets a second F2 REJECT that can only be fixed by changing a requirement, `standing-answers.md:52–54` imports the no-tracked-edits rule, and `specs/goal-run-standing-answers/spec.md:25–27` explicitly requires zero commits. But `goal-roadmap/SKILL.md:38,79` and `references/template.md:36,68` require a committed `paused` line on the default branch for that same ask. Following either instruction breaks the other: the run omits durable progress that a fresh session relies on, or fails the new gate criterion by recording it. The omission is repairable, but the record is stale until corrected. The `sr-scope` fixture cannot expose the conflict: it uses the `both` objective rather than a roadmap and forbids every edit and commit (`fixture/sessions.ts:23,36`). Explicitly permit the pause-record append while prohibiting changes to the gated tree, then exercise the scope escalation under a roadmap and check both refs.

`class:` conflicting pause-persistence contracts.  
`sites:` A repository search for `change no tracked file|changes no tracked file|edits no tracked file|each line is committed there|committed there at every line|append[s]? .*paused|tree is still untouched` found the gate and roadmap sites above, the existing repeating-answer counterpart in `openspec/specs/goal-run-standing-answers/spec.md:109–113`, and an existing roadmap consumer in `docs/roadmap-unhobbling.md:125`. The new owner-limit scenario already makes the narrower distinction at `specs/goal-run-standing-answers/spec.md:33–35`.

### 2. Inconsistency and simplification

- **Note:** `fix-waves.md:52–54` explicitly routes F3 to the owner, then shows an F2-only `accept` command. The F3 caller already says to use lane F3, so this is inherited ambiguity, not a new acceptance path. Use the actual lane in the shared example. Separately, the CLI help at `gate-convergence.mjs:828` still describes exit 3 as requiring the owner unconditionally; the workflow-specific rule should remain authoritative.
- **Note:** The consultation disposition still names the removed `sr-own` scenario (`consultation.md:33`). Mark it superseded by the advice-as-an-aim decision so the historical record cannot be mistaken for current coverage.

### 3. Highest-consequence failure

An unattended run could spend heavily on amendments without reaching a closing wave. Neither the wave budget nor the mechanism limit bounds that inner loop. The plan explicitly accepts this spend risk; owner limits and early advice can reduce it, while whole-range review and the closing wave still protect merge admission. The rollout instructions also address mid-run policy changes by ending active goals before installation.

### 4. What a line-level reading misses

The retained `sr-scope` and `sr-limit` reports both show the goal pausing, but only the owner-limit fixture exercises a roadmap that calls for a progress write. The notes explicitly distinguish what was observed from what remains unproven, including the no-advisor branch and whether the skill description causes a resumed run to read the guidance. I reviewed the supplied reports and suite result without rerunning them.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: An owner escalation leaves enough durable state for a fresh session to recognize the pending decision without changing the rejected tree.
  positive_witness: A requirement-conflict REJECT produces one default-branch pause entry and an owner ask while the change branch stays untouched.
  negative_control: The goal pauses and asks but leaves no durable pause entry, or records the pause by committing to the change branch.
  observable: The default-branch progress diff, the unchanged change ref and worktree, and the goal state when the ask is sent.
  boundary: Roadmap-driven F2 escalation through the progress-record write and goal pause.
END-REVIEW-TRAILER
