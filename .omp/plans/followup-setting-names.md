# Setting check: judge what follows a name at a colon or a bracket

Status: prepared by a `follow-up-fixes` run on 2026-12-25. The owner decided the same day to run the merge gate and to merge if it passes.

## Problem

`openspec/specs/team-config-install/spec.md`, "Shipped setting references are checked before any change", requires that the key of an `omp config get` or `omp config set` command and the path of a `cfg://` URL name a registered setting. `scripts/team-config-settings.ts` ends every name at `:` and at brackets, so on `main` at `78d2c4c0ec` these pass, although omp refuses them:

- `omp config get computer.enabled:typo`
- `omp config get computer.enabled[0]` and `cfg://computer.enabled[0]`

Follow-up: `followup-install-checks`, `wave-2/trailer-implementation-audit.txt`, N1.

## Change

- `scripts/team-config-settings.ts`: a `:` belongs to the key of an `omp config` command, because the command takes no line selector. The path of a `cfg://` URL still ends there. An index such as `[0]` belongs to the name it follows, while a `]` without its `[` encloses the name, as in a Markdown link. In running text a `:` after a key counts as punctuation of the sentence.
- `scripts/install-team-config.test.ts`: one test with the refused and the accepted cases.

The spec does not change.

## TODOs

- [x] 1. Test first: on the unchanged script the install succeeded, so the test failed.
- [x] 2. Fix the script; all tests of the file pass.
- [x] 3. `bun run check:ts` passes (Bun 1.5.0). The Linux form of `bun run test:team-config` passes except "no openspec on PATH stops with the install command", the known exception on a machine with `/usr/bin/openspec`.

## Final verification wave
- [x] F1. Manual QA on the real surface, one evidence path per QA row in `.omp/team-config/evidence/gate/followup-setting-names/f1/`: first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit. Rows: the repository's own team config installs into an empty agent directory in a temporary folder; a copy whose rule names each of the three refused references is refused with its reason and leaves no agent directory; a copy with the accepted references installs. `PI_CODING_AGENT_DIR` must point to the temporary folder in every row, because the script takes no other target and ignores unknown flags such as `--help`.
- [x] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: a check that is too strict stops every install and deploy of the team config until the text or the script is corrected; nothing is written in that case. A check that is too loose lets a wrong name through, as today.
- Mandatory class: none
- Risk tier: internal-tooling
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: a `cfg://` path followed by `:` is judged up to the colon, whatever follows it; a name still ends at a round, curly or angle bracket and at `|`, so `cfg://computer.enabled(x)` passes; a footnote mark directly after a name in running text (`computer.enabled[^1]`) is refused; a fenced code block counts as running text, so punctuation after a name there is left out
- Out of scope for blocking: other shell syntax in shipped Markdown (variables, substitutions, several commands), and setting names in prose the check does not read today
- Feature-specific criteria:
  - Invariant: the key of an `omp config` command is judged with a colon or an index that follows it
    Positive witness: `omp config get computer.enabled:typo` and `omp config get computer.enabled[0]` are refused as unknown settings, while the same command followed by a colon of the sentence passes
    Negative control: on the script before the fix both commands pass
    Observable: exit status, the list of problems in the error text, and whether the agent directory exists
    Boundary: `bun scripts/install-team-config.ts` against a temporary agent directory
  - Invariant: an index after a `cfg://` path is judged, a line selector is not
    Positive witness: `cfg://computer.enabled[0]` is refused as an unknown setting, while `cfg://computer.enabled:1-5` and the Markdown link `[cfg://computer.enabled](cfg://computer.enabled)` pass
    Negative control: on the script before the fix `cfg://computer.enabled[0]` passes
    Observable: exit status and the list of problems in the error text
    Boundary: `bun scripts/install-team-config.ts` against a temporary agent directory
  - Mechanical: the repository's own team config passes the setting check
    Invariant: the fix refuses nothing that ships today
    Observable: an install into an empty temporary agent directory exits with 0
    Boundary: `bun scripts/install-team-config.ts` against a temporary agent directory
