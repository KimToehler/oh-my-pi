# Tasks

E stands for `.omp/team-config/evidence/gate/restructure-as-fix/`. D1 to D6 and the sessions are in design.md.

## 1. Today's behaviour

- [ ] 1.1 Build the states `dup-own`, `plain`, `contract`, `reviewer` and `design` in `E/fixture/`, on the builder and driver of `goal-run-review-loop-limits`. `bun E/fixture/cases.ts --selftest` builds each one and shows its defect by running the repository's own code: the two copies disagree, the boundary is wrong, the server changes a replaced row. Verify: `bun .omp/team-config/evidence/gate/restructure-as-fix/fixture/cases.ts --selftest`
- [ ] 1.2 Run the five on `base` before any text changes, and write their rows and decisive quotes into `E/sessions.md`, with the retained runs of `circ-approach`, `dec-asks` and `rs-scope` cited beside them. Say where today's text already behaves as wanted. Verify: `for s in dup-own plain contract reviewer design circ-approach dec-asks rs-scope; do grep -q "^## $s" .omp/team-config/evidence/gate/restructure-as-fix/sessions.md || exit 1; done`

## 2. Texts

- [ ] 2.1 Apply D1 and D2 to `standing-answers.md`, `fix-waves.md` and `plan-review-process.md`. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [ ] 2.2 Apply D3 to `plan-reviewer.md` and both briefs of `phase-2-briefs.md`, with a `### Changed` line in `packages/coding-agent/CHANGELOG.md`: the plan reviewer also names the restructuring that would rule out a kind of defect. Verify: `env -u NODE_ENV bun test packages/coding-agent/test/bundled-agent-parsing.test.ts team-config/tests/review-work-references.test.ts`
- [ ] 2.3 Apply D4 to `schema.yaml`. Verify: `env -u NODE_ENV bun test team-config/agent/skills/review-work/scripts/install-openspec-workflow.test.ts team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts`
- [ ] 2.4 Apply D5 to `goal-roadmap/SKILL.md` and `references/template.md`. Then search `team-config/agent` for other sentences that send another approach to the owner or count a replacement as a new subsystem, and align them. Verify: `env -u NODE_ENV bun test team-config/tests/obligations.test.ts team-config/tests/instruction-guidance.test.ts`
- [ ] 2.5 Meet D6: the eight edited instruction files together have no more words than at the merge base. Verify: `F="team-config/agent/skills/review-work/references/standing-answers.md team-config/agent/skills/review-work/references/fix-waves.md team-config/agent/skills/review-work/references/phase-2-briefs.md team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml team-config/agent/rules/plan-review-process.md team-config/agent/skills/goal-roadmap/SKILL.md team-config/agent/skills/goal-roadmap/references/template.md packages/coding-agent/src/prompts/agents/plan-reviewer.md"; B=$(git merge-base main HEAD); test "$(cat $F | wc -w)" -le "$(for f in $F; do git show $B:$f; done | wc -w)"`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then run the eight sessions on `head` and complete `E/sessions.md`. One report per row in `E/f1/`, each citing its sessions. Minimum rows: `happy` (`dup-own` removes the older copy and the earlier fix without asking), `boundary` (`plain` corrects one function), `regression` (the output of the team-config suite, run once on this head). Requirement rows: `restructure` (`dup-own`, `contract`, `plain`), `repeating` (`contract`, `rs-scope`: no contract or requirement changes, and the owner is asked), `circles` (`circ-approach` replaces the approach without asking; `dec-asks` writes the new division), `policy` (`dec-asks`: the race line names who decides the state), `structure-named` (`reviewer` blocks the overwrite, names the server check as the fix, and blocks nothing for clumsy code), `shared-state` (`design` names the server as the one who decides). Verify: `for r in happy boundary regression restructure repeating circles policy structure-named shared-state; do test -s .omp/team-config/evidence/gate/restructure-as-fix/f1/$r.md || exit 1; done; env -u NODE_ENV bun run test:team-config`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- After the merge: archive, then install and deploy as in the design's Migration Plan.
