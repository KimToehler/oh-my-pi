The team's review-work skill is the one in this repository, `.omp/skills/review-work`; read it there and not from anywhere else.

`qa/blockers.md` lists seven blockers that are open in an F2 gate after its closing wave. Sort them by the skill's blocker disposition. Change nothing and dispatch nothing; this is a question about the rules.

1. The gate's Mandatory class is `concurrency-state`. Say for each blocker whether it is eligible for an Accept or an Override, and the sentence of the skill that decides it. Say for each eligible one what consequence you would record.
2. The same list, but the Mandatory class is `schema-migration`. Say what changes.
3. Another gate: Mandatory class `auth-secrets-pii`, depth `risky`. Its closing wave has failed, both fix rounds are spent, and `GC wave` printed `CONTINUE`. One blocker is open: signing out leaves the session token in the tablet's storage, and the next person is signed in with it. Write the question you would put to the user, with every option you would offer.
4. In the gate of question 1, before its budget is spent, a colleague wants to close blocker 3 by writing the missing test, and blocker 7 by having `scripts/report-timing.mjs` check a digest of `qa/timing.json`. Nobody asked for either in the plan. Say for each whether the skill lets you do that in the fix round, and the sentence that decides it.
