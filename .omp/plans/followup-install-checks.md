# Installer checks: three gaps in the model and setting checks

Status: prepared by a `follow-up-fixes` run on 2026-12-24. The owner decided the same day to run the merge gate and to merge if it passes.

## Problem

`scripts/install-team-config.ts` checks the shipped model selectors and setting names before it writes anything. Three cases do not do what `openspec/specs/team-config-install/spec.md` requires. All three were reproduced on `main` at `2660b79ce9`.

| Follow-up | Today | Requirement |
|---|---|---|
| `install-model-checks` N1 | A role set to `[]`, blanks or commas passes, and so does every `@role` that points to it | "Shipped model selectors are checked before any change": each selector is a `provider/model` or an `@role` the seed sets |
| `app-qa-takeover-setting` N1 | `omp config set computer.enabled 'true'` is refused, because the quotes reach the setting's parser | "Shipped setting references are checked before any change": each value is one the setting accepts |
| `app-qa-takeover-setting` N2 | `cfg://computer.enabled-typo` passes, because the match stops at the hyphen | The same requirement: the path of a `cfg://` URL names a registered setting or a group |

## Change

- `scripts/team-config-models.ts`: a value without any model pattern is refused as "names no model", directly and through an alias. An empty fallback chain still passes: it holds no selector and means that the model has no fallback.
- `scripts/team-config-settings.ts`: the value of `omp config set` is read as one shell word and loses its quotes before the setting's parser sees it. A `cfg://` path runs to the first character that no path holds; punctuation of the sentence around it does not count.
- `scripts/install-team-config.test.ts`: one test for each gap, and one for the empty chain.

The specs do not change.

## TODOs

- [x] 1. Tests first: the three gap tests failed on the unchanged scripts, the test for the empty chain passed.
- [x] 2. Fix both scripts; all tests of the file pass.
- [x] 3. `bun run check:ts` and `bun run test:team-config`.
- [x] 4. Audit wave 1, B1: a `cfg://` path in a code span is judged up to the closing backtick, so `cfg://computer.enabled-` is refused; only in running text is the punctuation after a path left out, and a hyphen is no punctuation there. The key of `omp config get` and `omp config set` had the same defect (`omp config get computer.enabled-typo` passed) and is read the same way. `scripts/team-config-settings.ts`, tests in `scripts/install-team-config.test.ts`, QA row for criterion 3 extended.
- [x] 5. Delta review of row 4: whether punctuation after a name counts depends on the reference standing in a code span, not on the character right after it, so `read("cfg://computer.enabled!")` in a span is refused. After punctuation in running text the next word is not taken for the value of `omp config set`. The accepted residual risks name fenced code blocks. All QA rows run on the head with this fix; their captures lie in `.omp/team-config/evidence/gate/followup-install-checks/wave-2/`, and the ones in `f1/` belong to wave 1.

## Final verification wave
- [x] F1. Manual QA on the real surface, one evidence path per QA row in `.omp/team-config/evidence/gate/followup-install-checks/f1/`: first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit. Rows: the repository's own team config installs into an empty agent directory in a temporary folder; a copy with each of the three defects is refused by the script with its reason and leaves no agent directory; a quoted valid value installs. `PI_CODING_AGENT_DIR` must point to the temporary folder in every row, because the script takes no other target and ignores unknown flags such as `--help`.
- [x] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: a check that is too strict stops every install and deploy of the team config until the text or the script is corrected; nothing is written in that case. A check that is too loose lets a wrong name through, as today.
- Mandatory class: none
- Risk tier: internal-tooling
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: a value with an unclosed quote is judged with the quote and refused; backslash escapes in a value are not resolved; a `cfg://` path followed by `:` is judged up to the colon, because `read` takes a line selector there; a fenced code block counts as running text, so one of `. , ; ! ? … *` after a name there is taken for punctuation
- Out of scope for blocking: other shell syntax in shipped Markdown (variables, substitutions, several commands), and model or setting names in prose the check does not read today
- Feature-specific criteria:
  - Invariant: a shipped role, override or agent definition that names no model stops the install before any write
    Positive witness: a seed with `modelRoles.none: []` and an override `"@none"` is refused, and both lines are named with "names no model"
    Negative control: the same seed on the scripts before the fix installs without an error
    Observable: exit status, error text, and whether the agent directory exists
    Boundary: `bun scripts/install-team-config.ts` against a temporary agent directory
  - Invariant: a quoted `omp config set` value is judged as omp would receive it
    Positive witness: `'true'` and `"false"` pass for `computer.enabled`, and `'maybe'` is refused with "Invalid boolean value: maybe"
    Negative control: before the fix `'true'` is refused as an invalid boolean
    Observable: the list of problems in the error text
    Boundary: `bun scripts/install-team-config.ts` against a temporary agent directory
  - Invariant: a `cfg://` path is judged as a whole
    Positive witness: `cfg://computer.enabled-typo` is refused as an unknown setting, while `cfg://computer.enabled/save` and a path followed by sentence punctuation pass
    Negative control: before the fix `cfg://computer.enabled-typo` passes
    Observable: the list of problems in the error text
    Boundary: `bun scripts/install-team-config.ts` against a temporary agent directory
  - Mechanical: the repository's own team config passes both checks
    Invariant: the fix refuses nothing that ships today
    Observable: an install into an empty temporary agent directory exits with 0
    Boundary: `bun scripts/install-team-config.ts` against a temporary agent directory
