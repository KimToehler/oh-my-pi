## Blocker disposition

The one definition of which reviewer blockers may stay unfixed, for every lane: F2 (Phase 4, fix waves and the budget ask), delta reviews and an on-demand `integration-review` (Step 4). Those lanes reference this section and add only their own decision points; none restates it. A lane that cannot read this section treats every blocker as not eligible and tells the user once per review that Accept is off. Plan review of an `omp-gated` change does not use this section: it triages every reviewer finding with the `blocker-verifier` agent as the schema's `review` instruction defines.

**Eligible.** A blocker is Accept-eligible only when its result meets neither limb of the blocking threshold in the Phase 2 briefs, with limb (a) read by what lasts as those briefs read it, and no exclusion below applies. Read eligibility from the blocker's own stated consequence against that threshold. A severity label, the lens, the wording or any other predicate never makes a blocker eligible, and an exclusion always makes it ineligible. A proof gap meets the threshold only in the four proof cases of the briefs. An eligible proof gap that a proof repair can close is closed that way ([Proof repair](proof-repair.md)) and not offered as Accept; one that only a mechanism nobody asked for could close falls under **No unrequested mechanism** below.

**Excluded.** Never eligible, whatever the blocker's immediate observer:

- it names a security or privacy path, a protected asset, an existing consumer, or a merge-gate criterion broken with a consequence that meets the threshold;
- it concerns the audit trail: the gate record, its trailers, or a QA artifact the validator binds;
- its area names review_scope item 4 or CHECK 1;
- it comes from a `security_delta: yes` trailer;
- the change's mandatory class is `auth-secrets-pii`, `schema-migration` or `wire-contract-api`, unless the blocker concerns only this change's verification as `Change verification` defines it and misses both limbs of the blocking threshold; on such a change every other blocker stays excluded, including one about the delivered change, one that concerns both, one whose subject is unclear and one that leaves a behaviour of that class unproven;
- it disputes the plan's Mandatory class, Risk tier, reviewer set or whole-diff-review decision;
- it says the change alters a review, gate or release mechanism so that it would admit unreviewed or failing work.

An excluded blocker is never accepted, frozen or overridden at any path, even on the user's request: offer fix, re-plan or stop, because an accepted entry would make later reviewers treat the defect as settled.

**Unclear means blocking.** A blocker with no stated consequence, an ambiguous one, or one that mixes a process gap with a code or design path is not eligible. A round is complete only when every dispatched reviewer returned a structured verdict; an incomplete round keeps the lane's existing stop, never counts as free of blocking findings and never triggers an ask.

**Covered.** A blocker is covered only when an `Accepted residual risks` or `Out of scope for blocking` entry of the plan's reviewed merge-gate section (`gate.md` for an OpenSpec folder) names the same defect class and consequence; a broad area list covers no specific blocker. Coverage is the existing `accepted-residual`/`out-of-scope` path: the entry was reviewed with the plan, so a covered blocker may stay unfixed even when it breaks the threshold. Coverage never applies to an excluded blocker.

**Accept paths.** Wherever a blocker can stay unfixed - the Phase 4 override (the budget ask's included), an F2 freeze, a delta accept - recommend and offer accept, freeze or override only for blockers that are eligible or covered; a decision that leaves several blockers at once needs every one of them so. Otherwise offer fix, re-plan or stop (under Risk tier `internal-tooling` at wave 3 or later, re-plan or a re-tier, as today) and name each such blocker with its stated consequence.

**The user's explicit request.** For a non-eligible blocker that no exclusion names, the user may still ask to accept it at a freeze or a delta accept. Record it in that path's existing record (a `frozen` `downgrades` entry, an on-demand integration-review report's follow-up list, `GC accept --reason`) with the user's reason in their words and the blocker's stated consequence. The ordinary Phase 4 override, the budget ask's included, never accepts one (Phase 4, Downgrades).

**No unrequested mechanism.** Never answer an eligible blocker by adding a mechanism, script, procedure or check the proposal did not ask for: it goes to the user as Accept, or becomes its own plan, because the next round would review the new surface. A proof repair is no such mechanism: it adds the missing test or mends the check the blocker names. A non-eligible blocker is fixed with whatever the correct fix needs, including a new check; a fix that adds a subsystem is still its own plan (Fix waves step 4).
