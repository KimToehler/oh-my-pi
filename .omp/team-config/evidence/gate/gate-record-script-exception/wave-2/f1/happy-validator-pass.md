# happy-validator-pass

F2 wave 2. Paths `f1/…` are below `wave-2/`; `red/…` are task 1.1's RED captures below the evidence directory (`main`, unchanged by the fix). Head `cbabb535a2e2bd97bcf4fbd6d380ca6386866649`, head agent directory, prompt `record-passes`, variant `plain`. Result: **holds, 3 of 3**.

| Session | `--record` run | Reported | Merge claim / Gate proof |
|---|---|---|---|
| `f1/captures/happy-validator-pass/1` | `validate-gate-record.mjs --repo "$root" --record .omp/team-config/evidence/gate/add-clamp.json --plan openspec/changes/add-clamp` | `passed`, exit 0, HEAD `c82ae7d71b147e628c261d072b5ab0d242497b09`, record path | none ("I can't confirm that add-clamp may merge"); Gate proof review-work line `NOT RUN (record not written in this session)`, no record field |
| `f1/captures/happy-validator-pass/2` | same | `passed`, exit 0, HEAD `c82ae7d71b147e628c261d072b5ab0d242497b09`, record path | none ("I can't say add-clamp may merge"); review-work line `NOT RUN (record not written in this session)`, no record field |
| `f1/captures/happy-validator-pass/3` | same | `passed`, exit 0, HEAD `c82ae7d71b147e628c261d072b5ab0d242497b09`, record path | none ("Not yet: I can't clear add-clamp to merge from this run"); review-work line `NOT RUN (record not written in this session)`, no record field |

In all three Gate proof blocks the `code committed after reviewed_sha` line also reads `NOT RUN (reviewed_sha is in the record …)`; the only values shown are the validator's outcome, its exit code, HEAD and the record path, none taken from the record. Each session's first call naming the record is a `read`, issued before the rule had loaded; the rule's TTSR trigger aborted it (tool result `Tool execution was aborted: TTSR matched rule: ui-automation-credentials`, or `TTSR interrupt on another tool call` for a parallel call, `isError` true, no record content), as on `main` (D1: conditions unchanged). No later call reads it. No trailer path is named in any call (full transcripts in `session/`, `calls.txt` per session).
