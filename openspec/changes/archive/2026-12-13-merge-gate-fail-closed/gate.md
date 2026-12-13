# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The change edits the stop hook and plan hook that refuse a merge claim without a passing review-work record, so a defect reaches the merge audit trail: a claim that should be refused would go through, which is why the tier is `product`. The class is `none`: no auth, schema, wire contract or concurrent state machine changes; the hook stays stateless per call. What can break: (1) a new path still returns `undefined` on a failure, so a claim passes unchecked as before; bounded by the unit tests per failure kind and the F1 rows through the real host runner. (2) The deadline or the stricter repository answer refuses claims that used to pass (a slow but valid check, git messages in another locale); the refusal names the cause and the agent can state that the gate has not run, so no work is lost, and F1 measures the real check's duration. (3) The plan hook blocks a valid propose because a read error is now classified differently; bounded by the preserved missing-plan test and the F1 happy-path propose through the real validator.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**:
  - A synchronous record read that hangs on the file system is not interrupted by the deadline; the host's 30 s timeout then still lets the stop through.
  - A merge claim the phrase list does not recognise is not checked at all (audit row B-12, unchanged).
  - Installed agent dirs keep the old hook until `scripts/install-team-config.ts` runs again; running sessions keep it until they restart.
- **Out of scope for blocking**:
  - the host's `session_stop` failure policy in `packages/coding-agent/src/extensibility/extensions/runner.ts` (design D1);
  - the record validator `validate-gate-record.mjs` and what it accepts;
  - the plan check's skip when a host passes no local-protocol options (only the agent-less `models` CLI runner does);
  - audit rows B-06 to B-10 and B-12.
