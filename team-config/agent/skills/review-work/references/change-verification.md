## Change verification

Change verification is work done only to establish this change's evidence: its manual QA sessions, disposable fixtures and one-off evidence helpers. Code, instructions or tooling that will serve users, CI, installation, a benchmark or later reviews after delivery are part of the delivered change, even when named tests, docs or QA. Classify by use, not by location or filename.

For model-read instruction text, prove the delivered text deterministically, and exercise the changed workflow in fresh ordinary agent sessions on disposable fixtures. Retain the relevant outputs, written artifacts and successful tool interactions, and judge the observed behaviour directly. Retained means excerpts in the committed report; session transcripts and complete outputs go only to the directory `evidence-policy.mjs raw-dir` prints (Phase 1 step 2). Do not require a deterministic checker that infers or re-scores model behaviour, or a new proxy, sandbox or credential for this evidence. Exercise each changed mechanism and its riskiest branch, plus adjacent behaviour. Name unexercised branches and uncertainty; never report them as passed. A missing proof of material behaviour still blocks under the existing threshold.

Derive Mandatory class from the behaviour and reach of the delivered change, not from the tools used to verify it. An ordinary session using its existing provider authentication does not make an instruction-only change auth-secrets-pii. Verification that discloses a credential, weakens access or damages protected data is still a security defect: stop and replace the unsafe verification. This never exempts delivered auth, migration, wire/API or concurrency/state behaviour from its class, including changes to an existing state machine.

---
