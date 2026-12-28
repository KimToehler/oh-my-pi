# Prelude status: keep the fixed failure text of the prelude that ran

Status: prepared by a `follow-up-fixes` run on 2026-12-28. The merge gate has not run; the owner decides whether it does.

## Problem

`openspec/specs/app-qa-driver/spec.md`, "Computer use reads one target window at a time", requires that no `computer` error message and no other app's window title reaches the transcript or the raw stream. For that the `computer` prelude sets `statusError: "failed"`, which the eval bridge records in place of the error text.

The bridge looked that text up after the call, among the preludes enabled at that moment. When `computer.enabled` is switched off, or the prelude is replaced, while a call runs, the lookup finds nothing and the full error is recorded. A missed window's error lists the window titles of every app, and the record lands in the session file even when the cell catches the error.

Follow-up: `app-qa-computer-use-exception`, `wave-2/implementation-audit-trailer.md`, N1.

## Change

- `packages/coding-agent/src/eval/preludes.ts`: `invokeEvalPrelude` reports the definition whose handler it is about to run through the optional `onExecute` of its context.
- `packages/coding-agent/src/eval/js/tool-bridge.ts`: a call's status, failed or successful, follows that definition. Until a handler runs, it follows the definition enabled when the call arrived. JavaScript and Python cells share this path.
- `packages/coding-agent/test/core/js-tool-bridge.test.ts`: three tests (disabled during the call, replaced during the call, replaced during authorization).
- `packages/coding-agent/CHANGELOG.md`: one entry under Fixed.

One effect beyond the failure text: a successful call whose prelude is switched off meanwhile now records its usual status line, where it recorded none before.

The spec does not change. The files are upstream's, so the change can conflict in a later upstream merge.

## TODOs

- [x] 1. Tests first: on the unchanged source the first two failed with the window titles in the recorded status. The third passed there too; it guards against binding the definition too early.
- [x] 2. Fix the source; the tests of the bridge and of its callers pass.
- [x] 3. Policy checks at `b7196b416d`: `bun run check:ts` passes with Bun 1.5.0; under 1.4.4 its type check is red on `main` too (`TS7016` on the `./prelude.js` imports). The Linux form of `bun run test:team-config` passes except "no openspec on PATH stops with the install command", the known exception on a machine with `/usr/bin/openspec`.

## Final verification wave
- [ ] F1. Manual QA on the real surface, one evidence path per QA row in `.omp/team-config/evidence/gate/followup-prelude-status/f1/`: first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit. Rows: the three minimum rows and one per criterion below. Use a synthetic window title, never a real one, in everything that is kept.
- [ ] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: a wrong binding would record the error text of a `computer` call, which can hold another app's window title, or hide the error text of a prelude that sets no fixed text; the cell's own result does not change.
- Mandatory class: auth-secrets-pii
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (no known risk is left open)
- Out of scope for blocking: what a cell prints itself, and preludes that set no fixed failure text
- Feature-specific criteria:
  - Invariant: a failed call of a prelude with a fixed failure text records only that text, also when the prelude is disabled or replaced while the call runs
    Positive witness: a `computer` call that fails after `computer.enabled` was switched off records `failed`, and the synthetic window title is absent from the session file
    Negative control: on the source before the fix the same call records the error with the title
    Observable: the status events of the cell and the session file
    Boundary: `callSessionTool` with a `__prelude__` call, from a JavaScript and a Python cell
  - Invariant: when the prelude is replaced during authorization, the definition that ran decides the recorded text
    Positive witness: a call authorized under a definition without a fixed text and run by a replacement with `failed` records `failed`
    Negative control: a bridge that keeps the definition from the start of the call records the error text
    Observable: the status events of the cell
    Boundary: `callSessionTool` with a `__prelude__` call
  - Invariant: the cell still receives the full error, and a prelude without a fixed text still records its error text
    Positive witness: the rejected call carries the whole message, and a probe prelude without `statusError` records `navigation timed out`
    Negative control: a bridge that records `failed` for every prelude, or replaces the thrown error, fails the check
    Observable: the thrown error and the status events of the cell
    Boundary: `callSessionTool` with a `__prelude__` call
