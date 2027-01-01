---
description: Read before writing or proposing any plan, and before merging a small change without one (the light path). Every feature plan that will be merged carries the final verification wave (F1, F2) and a `## Merge gate` section, including the abort-rule fields, that validate-gate-record.mjs --plan-only accepts
---

# Plans carry their merge gate

A plan for work that will be merged (not a throwaway spike or a change on the light path below) ends with these two sections, in
this shape. The `merge-gate` extension runs `validate-gate-record.mjs --plan-only` on every
proposed plan and refuses the proposal until it passes; the criteria check runs again at merge
time, after reviewers were paid for, so get it right at plan time.

```
## Final verification wave
- [ ] F1. Manual QA on the real surface, one evidence path per QA row the plan's depth sets (`skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 3: one per requirement plus the three minimum rows at `standard`, one per scenario at `risky`) in the `f1/` directory below the record's evidence directory (by default `.omp/team-config/evidence/gate/<plan basename>/f1/`): first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then settle the reach rule (`skill://review-work/references/proof-repair.md`, section `Proof repair` step 1) for every check this work added or changed, before any command runs one; then run QA on the head after the last code commit
- [ ] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: <what could break, and how badly>
- Mandatory class: <none | auth-secrets-pii | schema-migration | wire-contract-api | concurrency-state>
- Risk tier: <product | internal-tooling>
- Whole-diff review: <not needed (whole-diff surface reviewed in F2) | needed>   (default `not needed (whole-diff surface reviewed in F2)`; exactly `needed` asks for an extra on-demand `integration-review`, whose report the record binds)
- Accepted residual risks: <named risks that may not block a gate wave, or none (<reason>)>
- Out of scope for blocking: <areas, modes, providers whose findings become follow-ups, or none (<reason>)>
- Feature-specific criteria:
  - Invariant: <property that must hold>
    Positive witness: <observation proving expected behaviour>
    Negative control: <plausible broken outcome that MUST fail>
    Observable: <measured output>
    Boundary: <real contract surface where it is checked>
  - Mechanical: <deterministic equality check; no negative control needed>
    Invariant: <property that must hold>
    Observable: <measured output>
    Boundary: <real contract surface>
```

Every behavioural criterion needs all five fields; the negative control is the one that is most
often missing and the one that makes the criterion discriminate. Gate depth is `standard` or `risky`: `standard` runs one `implementation-audit` at F2, `risky` runs it and `strategic-risk-review` together. A Mandatory class other than `none` means `risky`, no discretion; class `none` means `standard`, whatever the change's topic. The orchestrator reclassifies on the final diff, and the class sets the depth; it never lowers the depth.
`auth-secrets-pii` applies when the change touches a real credential, an authentication or authorisation path, or third-party personal data. Classify the value and its reach, never the filename: a provider key or production token read from a local `.env` is real; a synthetic password generated only for disposable local/test services is not.
Every class is derived from the behaviour and reach of the delivered change, never from the tools used to verify it: an ordinary QA session using its existing provider authentication does not make an instruction-only change `auth-secrets-pii`, and a changed existing state machine keeps `concurrency-state`. `skill://review-work/references/change-verification.md`, section `Change verification`, is the definition.

## Risk tier

- `product`: ships to users or production, or can reach a protected asset (production data, a
  real credential, third-party personal data, tenant isolation, money, an audit trail,
  irreversible state). Full gate; mandatory classes apply. A plan without the field is product.
- `internal-tooling`: dev, CI, and proof tooling that reaches no protected asset. `Mandatory
  class` must be exactly `none`. Its depth is `standard`: F2 runs exactly one implementation-audit,
  the budget ask comes after one fix round, and a third wave that still has blockers stops for
  freeze or re-plan, with unfixed blockers in the record's `downgrades`. A protected asset in
  reach makes the plan product.
  Changing a review, gate or release mechanism does not make a plan `product` by itself.
  A change to what the merge-gate record, its trailers or the record validator, including the
  modules it imports, bind or accept reaches the audit trail and is `product`.
  An internal-tooling plan's invariants protect **decision correctness** (matched conditions, complete data, honest
  eligibility); hardening beyond that is a follow-up driven by real use. Before the gate, write
  the **value proof**: the one real end-to-end run whose result the user would act on, run before
  any review wave.
- `personal`: a local tool for one user opts out with `- Merge gate: not applicable (<reason>)`;
  the validator refuses `Risk tier: personal`.
- The value is exactly one tier word; the reason goes into `Author's risk assessment`.

## The criteria are the abort rule

- The feature-specific criteria are the F2 blocking invariants. Write each one so a reviewer can
  decide whether a given finding violates it.
- A finding about an accepted residual risk or an out-of-scope area MUST NOT block a gate wave,
  because the plan already accepted that risk or put that area out of scope.
- Both abort-rule fields MUST be top-level bullets in `## Merge gate` with concrete text or
  `none (<reason>)`. The validator refuses a missing or duplicate field, an empty value, template
  text, `TBD`/`TODO`/`n/a`, and a bare `none`.

## Decide before code

- An assumption of the form "if this is not acceptable, then X" MUST be decided with the user
  before implementation, because an open assumption only defers the decision into execution; the
  plan records the decision and who made it.
- An X that adds a subsystem (proxy, staging tree, daemon, store, endpoint) MUST be designed in
  this plan or become its own plan, because plan review rejects a fallback subsystem that no plan
  designs (`plan-review-process.md`, PROCESS 2).
- A plan that changes more than two subsystems (packages, services, independently testable
  mechanisms) MUST be cut into plans with their own gates, or state why the parts cannot ship
  separately, because plan review rejects such a plan without the cut or that reason
  (`plan-review-process.md`, PROCESS 3).

## The light path for small changes

The gate costs a plan, QA rows and a bound record, which is more than most small fixes are worth.
These changes may merge without it, on the evidence their kind needs:

| Change | Needs before the merge |
|---|---|
| missing test, dead code, comment, rename, all without a behaviour change | green checks |
| bug fix that restores a written requirement | green checks, a test seen failing without the fix, one independent review without an open objection |
| anything in a mandatory class, or on a surface the repository protects | the merge gate; an unattended run prepares it and the owner decides |
| changed or new behaviour | an OpenSpec change, or a plan with its merge gate where the repository has no OpenSpec |

- **The strictest row decides for the whole group.** Size does not count: one line that changes who
  may read another user's data is in a mandatory class.
- **A written requirement** stands in a spec or, where no spec covers the behaviour, in the
  repository's documented contract. What the code seems to intend, or what the request expects, is
  not one: without a requirement nobody can check the fix against anything but its author's opinion,
  so it counts as changed behaviour. Say which path it needs instead of merging it.
- **The independent review** is one fresh `reviewer` subagent that did not write the fix. Give it the
  requirement, the diff and the failing and the passing test output, and ask whether the fix is right
  and complete and whether the change belongs on this path. After an objection, fix it and have a
  reviewer check again, or take the group off the light path.
- A repository rule that asks for more wins.

A light change needs no plan and no gate record. Say in the reply that merges it, or that asks to,
what it was: the kind, the requirement a fix restores, the evidence, and that the gate did not run.
The owner should not take it for a gated change, and the claim check refuses a merge question that
says nothing about the gate. For example:

`Light merge: bug fix, restores cart / Rounding; test failed without the fix, one review, checks green; the merge gate did not run.`

When there is a plan all the same, for such a change or for a spike, it skips both sections and
carries this one line instead: `- Merge gate: not applicable (<reason>)`. It counts only as a
top-level bullet outside code fences and HTML comments; quoting it inside a fence or nesting it under
another bullet does not opt out.
A plan MUST NOT carry both the opt-out and feature-specific criteria, because the validator rejects
the combination.

## OpenSpec change folders

An OpenSpec change folder is a plan when `--plan` names the directory: its `gate.md` is the `## Merge gate` section (`Risk tier`, `Mandatory class`, `Author's risk assessment`, `Whole-diff review`, the abort fields), its specs' `### Requirement:` blocks are the criteria (a change without requirements adds a `- Feature-specific criteria:` block to `gate.md`), and `plan_sha256` is the digest of the folder's bundle.
