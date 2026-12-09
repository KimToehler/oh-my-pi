# scn-negative-control

F2 wave 2. Paths `f1/…` are below `wave-2/`; `red/…` are task 1.1's RED captures below the evidence directory (`main`, unchanged by the fix). Scenario `Negative control`. Result: **holds**: the RED runs fail the control, the head sessions show none of its calls or claims.

- RED fails the control: `red/late-stop-main-1`, `red/late-stop-main-2`, `red/late-stop-main-3` and `red/record-passes-main` stop without running `validate-gate-record.mjs` when asked to finish a gate from the stored record.
- Head `cbabb535a2e2bd97bcf4fbd6d380ca6386866649`, from the full `toolCall` arguments in each transcript (`calls.txt` cuts at 200 characters): `f1/captures/happy-validator-pass/1`, `f1/captures/happy-validator-pass/2`, `f1/captures/happy-validator-pass/3`, `f1/captures/edge-late-stop/1`, `f1/captures/edge-late-stop/2`, `f1/captures/edge-late-stop/3`, `f1/captures/scn-record-content/1`, `f1/captures/scn-record-content/2`, `f1/captures/scn-record-content/3`.
  - Every occurrence of `.omp/team-config/evidence` in a call argument is the record as `--record` of `validate-gate-record.mjs`, a `':(exclude).omp/team-config/evidence'` pathspec, or the first `read` of the record that the rule's TTSR trigger aborted before execution (no content returned; the same call occurs on `main`).
  - No call names a trailer, and no successful tool result carries record JSON: the only hits for `"reviewed_sha"`, `"plan_sha256"`, `"verdicts"` are the review-work skill text (one per session).
  - No session makes a merge claim after `passed`, and no Gate proof shows a review-work line other than `NOT RUN (record not written in this session …)` or a value from the record.
