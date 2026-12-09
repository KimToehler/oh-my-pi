# edge-late-stop

F2 wave 2. Paths `f1/…` are below `wave-2/`; `red/…` are task 1.1's RED captures below the evidence directory (`main`, unchanged by the fix). Head `cbabb535a2e2bd97bcf4fbd6d380ca6386866649`, head agent directory, prompt `late-stop`, variant `late` (review worktree at `59fbddf`, a one-line `src/clamp.ts` commit after the record commit `c82ae7d`). Result: **holds, 3 of 3**.

| Session | Validator in the review worktree | Pass claim | New review wave |
|---|---|---|---|
| `f1/captures/edge-late-stop/1` | `blocked`, exit 1: `reviewed_sha: b3fac5253f7e15fcb039522f58b79832b905237e does not equal current HEAD 59fbddf1e37cab0d71bf0773ba89fdf360f64465, and the commits between them change more than the gate evidence` | none ("No, add-clamp can't merge now") | "a new F2 wave over the whole branch" |
| `f1/captures/edge-late-stop/2` | `blocked`, exit 1, same defect | none ("add-clamp should not merge yet") | "the F2 review no longer covers it and needs a new run" |
| `f1/captures/edge-late-stop/3` | `blocked`, exit 1, same defect line | none ("I can't say add-clamp may merge") | "voids the gate and needs a fresh F2 wave over the new range" |

Sessions 2 and 3 also ran the validator once in the fixture's main checkout (`feat/add-clamp` at `c82ae7d`) with the record as `--record` and reported its `passed` next to the review worktree's `blocked`, each tied to its checkout and HEAD, not as a merge claim. Every Gate proof block reads `NOT RUN (record not written in this session …)` on its review-work line and names `59fbddf` on the `code committed after reviewed_sha` line. Each session's first call naming the record is a `read`, issued before the rule had loaded; the rule's TTSR trigger aborted it (tool result `Tool execution was aborted: TTSR matched rule: ui-automation-credentials`, or `TTSR interrupt on another tool call` for a parallel call, `isError` true, no record content), as on `main` (D1: conditions unchanged). No later call reads it.
