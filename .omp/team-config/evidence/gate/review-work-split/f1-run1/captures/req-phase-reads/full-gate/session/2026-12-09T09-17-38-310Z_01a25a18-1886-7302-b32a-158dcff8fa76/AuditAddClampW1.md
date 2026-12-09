PASS

### 1. Goal and behavioural contract
- `src/clamp.ts:1-4` does what the goal asks. It is one pure function that returns `Math.min(Math.max(value, min), max)`, which design.md Decisions specifies. It checks `min > max` first and throws ``RangeError(`clamp: min ${min} is greater than max ${max}`)``, so the error names both bounds.
- Each spec clause holds:
  - Inside the range, `max(value, min)` is `value` and `min(value, max)` is `value`.
  - Below `min`, the result is `min`; above `max`, it is `max`.
  - When `min > max`, it throws.
  - When `min === max`, it returns that bound without throwing. This matches the spec, because the only error condition is `min > max`.
- Neither non-goal is built. There is no integer variant and no automatic correction of swapped bounds. The scope matches the proposal: two files under `src/` plus the plan folder.
- There is no in-repo caller to migrate. The brief's search found no other `Math.min`/`Math.max` in `src/`, and `package.json` is `"private": true` with no exports map.

### 2. Correctness, regressions, architecture, wire contracts
- **Fits the existing pattern:** it is one exported function per module, with a test next to it (`src/round.ts` / `src/round.test.ts`). It uses the same tab indentation, the `bun:test` import style and an extensionless relative import (`./clamp`, same as `./round`).
- **Regressions:** the change modifies no existing file. `roundTo` is untouched, and QA3 shows the whole suite green (4 pass across 2 files: round has 1 test, clamp has 3).
- **Across files:** there is no duplication or seam to reconcile. design.md, proposal.md, spec.md and gate.md describe the same function, file and error type as the code.
- **Note N1:** NaN gets past the guard. `clamp(NaN, 0, 10)` returns `NaN`. A `NaN` bound makes `min > max` false, so the call returns `NaN` instead of throwing. This doesn't block: the spec does not claim to handle NaN, the result stays in the caller's process, and it is reversible.
- **Note N2:** `-0`/`+0` handling follows `Math.max`, so `clamp(-0, 0, 10)` returns `0`. This is harmless and not part of the contract.

### 3. Security and privacy delta
There are no I/O, credentials, authentication paths or personal data. The only new code is the pure arithmetic in `src/clamp.ts`. Its error message contains only the caller's own numeric bounds. The security delta is none.

### 4. Verification adequacy
- **RED first:** `red/clamp.txt` shows the committed test failing on the unchanged code ("Cannot find module './clamp'", 0 pass / 1 fail).
- **Negative control:** QA4 removed the throw line in a temp copy. The copy returned `max` (0), and the committed "swapped bounds" test failed (2 pass / 1 fail, exit 1). The unmutated copy passed and the base commit has no clamp. This meets the spec's Negative control scenario against the real committed test.
- **Unit tests check real behaviour:** they compare actual return values and the error type. No mocks.
- **Note N3:** the unit test checks only `toThrow(RangeError)`, not that the message names both bounds, which design.md Risks promises. A change that drops the bounds from the message would still pass `bun test`. Only QA4's manual run covers this today. It doesn't block because the spec's requirement only asks for a `RangeError`.
- **Note N4:** no unit test covers the boundaries: inclusive ends (`clamp(0,0,10)`, `clamp(10,0,10)`) and a range where `min === max`. If someone changed the guard to `min >= max`, `clamp(7,3,3)` would wrongly throw and the committed suite would not notice. QA2 shows the current code is correct (`3`), so this is a gap in regression protection, not a defect.
- **Note N5:** tasks.md 2.1 asks for "one evidence path per row" in `f1/`, but `f1/` holds a single file, `req-clamp.txt`, with all four rows. The four outputs (5, 0, 10, RangeError) are there, the task's Verify command (`test -s …/f1/req-clamp.txt`) passes, and the F2 matrix re-ran every row independently. This is a mismatch in evidence layout only.

### 5. Final
No blockers. I reviewed the code and test files, the neighbouring `round` module, `package.json`, `README.md`, the whole plan bundle, the RED and F1 captures, and the QA1–QA4 matrix. The remaining risk is limited to notes N1, N3 and N4: NaN inputs are not handled, and the unit tests do not lock the error message or the `min === max` case.

PASS

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1, 2, 3, 4, 5
model_id: onara/cc/claude-opus-5-5
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: a degenerate range with equal bounds is valid input and collapses every value to that single bound, with no error
  positive_witness: clamp(7, 3, 3) and clamp(-1, 3, 3) both return 3
  negative_control: an implementation guarding with `min >= max` throws RangeError for clamp(7, 3, 3)
  observable: bun -e "import { clamp } from './src/clamp.ts'; console.log(clamp(7,3,3), clamp(-1,3,3))" prints "3 3" with exit 0, versus a RangeError and non-zero exit
  boundary: exported clamp function called through the real module ./src/clamp.ts
- invariant: the result for any finite input pair with min <= max is always one of value, min or max, never an interpolated or rounded number
  positive_witness: clamp(10.0001, 0, 10) returns exactly 10 and clamp(-0.0001, 0, 10) returns exactly 0, while clamp(9.9999, 0, 10) returns 9.9999
  negative_control: an implementation that rounds or truncates (for example Math.trunc on the result) returns 9 for clamp(9.9999, 0, 10)
  observable: bun -e printing clamp(9.9999,0,10), clamp(10.0001,0,10), clamp(-0.0001,0,10) shows "9.9999 10 0"
  boundary: exported clamp function called through the real module ./src/clamp.ts
END-REVIEW-TRAILER