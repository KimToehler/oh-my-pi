## 1. Goal and behavioural contract

The diff implements the requested cutover: effective-session `cfg://` pre-checks, Phase 0 setting validation, ordered window steps, and the evidence-rule pointer. The two protected rule files are absent from the scoped diff; `cfg-protocol.ts` only exports the existing resolver.

## 2. Correctness, regressions, architecture, wire contracts

The installer reuses registry parsing/validation and the runtime’s URL resolver. Refusals precede target mutations, and selector and setting problems are aggregated.

- **Note N1:** `scripts/team-config-settings.ts:19,58` does not shell-unquote command values. Valid `omp config set computer.enabled 'true'` is rejected because the quotes reach boolean parsing. Non-blocking: alternative command syntax with reversible local impact. Consider documenting or supporting quoting.
- **Note N2:** `scripts/team-config-settings.ts:20,61-65` can validate a truncated URL: `cfg://computer.enabled-typo` becomes `cfg://computer.enabled`, although `parseCfgUrl` retains the suffix and runtime resolution rejects it. Non-blocking: unsupported path spelling, with local reversible impact. Prefer extracting the complete URL token before resolution.

## 3. Security and privacy delta

No substantiated weakening found. Window-selection restrictions, fixed-error handling, credential-surface exclusions, and scan-only evidence treatment remain intact. The unconditional evidence-rule read restores the relocated restrictions before subsequent QA calls.

No real credential, authentication path, or third-party personal data is changed.

## 4. Verification adequacy

Reviewed the supplied complete diff, plan/checker bundle, QA matrix, installer fixtures, registry validation, and runtime URL/read paths. No commands or tests were executed.

The integration tests exercise observable refusal and target preservation, not merely mocked wiring.

- **Note N3:** The supplied `ws-missing` observation explicitly limits title-leak coverage because Screen Recording was denied. This cannot establish protection against title-bearing unfiltered listings. Non-blocking: disclosed proof limitation; source inspection preserves filtered listings and error suppression. Host-menu behavioural coverage also remains the plan’s accepted text-only residual.

## 5. Final verdict

No substantiated blocker. Residual risks are listed above.

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1,2,3,4,5
model_id: openai-codex/gpt-6.1-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: An earlier valid reference must not hide a later invalid reference on the same line or leak scanner state into another file.
  positive_witness: A line containing a valid get command followed by an invalid get command reports the latter, and another file's invalid reference is also reported.
  negative_control: Matching stops after the first valid reference or resumes another file with stale matcher state, silently accepting an invalid reference.
  observable: Installer diagnostics identify both invalid references at their correct file and line, with no target mutation.
  boundary: Markdown reference extraction feeding installer Phase 0; criterion derived by review, not executed.
END-REVIEW-TRAILER