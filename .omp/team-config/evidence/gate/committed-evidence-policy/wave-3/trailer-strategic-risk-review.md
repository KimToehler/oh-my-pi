No blockers found.

### 1. Architecture and seams
The shared checker is appropriately centralized: `gate-layout.mjs` owns policy constants, while snapshot creation and full record validation call the same implementation. Index-based inspection agrees with the existing gate’s staged-artifact contract. Validation after `validateRecord` preserves earlier diagnostics without allowing overrides to bypass evidence findings.

The installer enumerates managed files, so the new imported module participates in deployment.

### 2. Consistency and simplification
Extension lists are duplicated across constants, ignore blocks and prose. The ignore-parity tests meaningfully constrain executable drift; generating these blocks would add unnecessary machinery here.

**Non-blocking note:** `evidence-policy.mjs:110-114` parses newline-delimited worktree porcelain without decoding quoted paths. Git-quoted repository names can therefore make `raw-dir` fail. Prefer `--porcelain -z`. This is a local, reversible path-layout limitation, not a blocker under the supplied threshold.

### 3. Highest-consequence failure
The greatest harm would be recommitting private session content under an innocuous extension. Cached, binary-inclusive content scanning handles the known omp header independently of filename and title-line position. Both admission points enforce it.

This remains a bounded policy, not a confidentiality scanner: private excerpts, other transcript formats and historical blobs retain the explicitly accepted risks.

### 4. What line-level review misses
Deployment and workflow ordering matter: new imports must install together, sessions must restart, and incompatible evidence must be removed before reviewers receive their snapshot. The upgrade instructions cover these dependencies; downstream ignore-file migration remains explicitly outside this branch.

The guidance harness also projects existing provider credential commands into disposable agent homes (`qa/setup.ts`, `qa/agent-dir.sh`), making the security classification appropriate. I found no substantiated credential disclosure or access weakening.

Reviewed the supplied diff and plan, all eleven F1 reports, RED captures and QA drivers. Reported command outcomes were inspected, not independently rerun. The fresh-session evidence exercises Phase 1; rule-only use outside that workflow remains unverified.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.1-sol
security_delta: yes
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: User Git presentation settings cannot change which indexed files the policy identifies as transcripts.
  positive_witness: A transcript is identified with both default settings and configured Perl grep, full-name output and color.
  negative_control: Configuration changes pathname output so transcript membership is lost and the same indexed transcript is accepted.
  observable: The policy process exits 1 and names the transcript under either configuration; the dedicated configuration test exercises this comparison.
  boundary: Cached Git grep output entering evidenceFindings.
END-REVIEW-TRAILER
