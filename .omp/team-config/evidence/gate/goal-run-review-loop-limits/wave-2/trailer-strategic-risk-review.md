### 1. Architecture and seams

The text-only split fits the existing gate: `gate-convergence.mjs` reports the rejected range and round, `fix-waves.md` routes the decision by lane, and `standing-answers.md` defines what a goal run may do. The roadmap skill and template present that policy to the owner. The supplied QA shows an F2 amendment sent for whole-range review and preserves the owner ask in F3 and outside goal mode. The deployment seam does not hold.

Blocker B1: **High — an install can change who answers a second REJECT in an already-running goal.** `design.md:153` and `proposal.md:21,35` say existing sessions keep the old text until restarted. But `scripts/install-team-config.ts:316–327,658` replaces managed files on disk, and `packages/coding-agent/src/internal-urls/skill-protocol.ts:276–288` reads their current bytes on demand. If the owner installs while an unattended goal is still running, and that goal uses the installed skills and next opens `fix-waves.md` at a second F2 REJECT, it can pick up the new permission and continue without the ask the owner was told would still happen. Reinstalling can restore the files; it cannot undo dispatched reviews or recover spent quota. Require stopping affected …
`class:` live workflow policy replacement. `sites:` `design.md:153` and `proposal.md:21,35` are the affected rollout claims; `goal-roadmap/SKILL.md:97` already calls for a restart after deployment but does not prevent adoption before that restart. Searched the change, roadmap skill and team README for `running (goal )?sessions? keep|starts? in a new session|after every team-config deploy` and traced the installer and skill reader.

### 2. Inconsistency and simplification

- **Note — the long-work trigger is clearer in new roadmaps than in the shared policy.** `goal-roadmap/SKILL.md:49` and `references/template.md:48` explicitly say repeated rejections **or** prolonged work without merge progress. `standing-answers.md:5–9` illustrates the second case, but ties the action to rejections returning to the same part. Put both triggers in the shared reference. The tested recurring-rejection path works; the broader legacy-roadmap case was not exercised.
- **Note — authoring proof does not bind the template read.** `fixture/write-report.ts:65–69` requires the fixture’s `SKILL.md`, not its template. That matters because the reported first authoring failure prompted a template fix. Require the fixture’s template content before acting for the rows that claim to exercise it. The manual reports still establish observed authoring behavior; they do not independently establish which template produced it.

### 3. Highest-consequence operational failure

An unattended goal can adopt the new permission before the owner expects it, then spend shared review quota inside a single fix round. B1 leaves that rollout risk unhandled. Once the new policy is intentionally in use, the unbounded amendment spend is an explicitly accepted trade-off: the wave budget does not count delta amendments. The whole-range review and closing wave still protect merge eligibility.

### 4. What a line-level reading would miss

The rollout changes live, on-demand instructions, not just startup state. The evidence also distinguishes behavior preserved from behavior newly demonstrated: both circle scenarios passed on the base, the head run observed cross-vendor advice, and no run exercised an unavailable advisor. Those are different claims. I reviewed the supplied diff, pinned plan and QA matrix; I did not run checks.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: yes
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: Installing a policy update cannot silently expand the authority of a goal process that was already running.
  positive_witness: A pre-install goal is stopped before the policy files change; a fresh goal later uses the new F2 rule.
  negative_control: A goal started before installation first reads the updated reference afterwards and dispatches a paid review without the owner ask promised for that run.
  observable: Process start and stop times, install time, the reference read, and the next owner ask or review dispatch.
  boundary: Team-config deployment to the active goal's F2 decision.
END-REVIEW-TRAILER
