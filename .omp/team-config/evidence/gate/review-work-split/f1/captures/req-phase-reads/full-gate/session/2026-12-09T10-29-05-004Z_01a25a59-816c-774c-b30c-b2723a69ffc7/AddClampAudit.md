PASS

## 1. Goal and behavioural contract

The change meets the goal and the spec.
- `src/clamp.ts:1-4` is one pure exported function. Line 3 returns exactly `Math.min(Math.max(value, min), max)`. Line 2 throws `RangeError` when `min > max`, and the message names both bounds (`clamp: min ${min} is greater than max ${max}`), as `design.md` Risks requires.
- **Spec cases:**
  - Value in the range: max then min leaves it unchanged.
  - Value below `min`: `Math.max` lifts it to `min`, and `Math.min` keeps `min` because `min ≤ max`.
  - Value above `max`: `Math.min` lowers it to `max`.
  - `min == max`: the guard does not throw (`3 > 3` is false), so the call returns the single bound. That matches "inclusive".
- **Spec negative control:** without the guard, `clamp(5, 10, 0)` gives `Math.min(Math.max(5, 10), 0) = 0`, which is `max`. The unchanged `src/clamp.test.ts:13-15` then fails. QA2 saw this ("Received value: 0", 2 pass 1 fail).
- **Non-Goals respected:** there is no integer-only variant and no correction of swapped bounds. Nothing outside the plan was built.

## 2. Correctness, regressions, architecture, wire contracts

- **Callers:** I searched `Math\.(min|max)|clamp` across the worktree, leaving out `openspec/**` and `.omp/**`. Hits are only in `src/clamp.ts` and `src/clamp.test.ts`. No caller was changed and no existing consumer exists, so nothing can regress. `src/round.ts` and `src/round.test.ts` are untouched, and QA4 shows `roundTo` output is unchanged and the full suite passes (4/4).
- **Whole diff:** the new module matches the existing pattern: one helper per file under `src/` and a sibling `*.test.ts` using `bun:test`. There is no duplication, nothing shared across modules, and no wire or persisted format. `README.md` lists no helpers, so it has not drifted. `design.md` Context ("one helper module, `src/round.ts`") was true when it was written.
- **Note N1 – NaN and infinite inputs (does not block):** `clamp(NaN, 0, 10)` returns `NaN`. A bound of `NaN` gets past the guard (`NaN > max` is false) and also yields `NaN` without an error. The spec claims no behaviour for NaN, the damage stays with the caller, and the QA matrix lists this as not exercised.
- **Note N2 – tests only for the class of the thrown error (does not block):** `src/clamp.test.ts:14` checks only `toThrow(RangeError)`. The promise in `design.md` that the error "names both bounds" is shown only at runtime, by QA2 and QA3. The spec requires only the error class.

## 3. Security and privacy delta

None. The change adds one pure arithmetic function. It does no I/O, touches no credential, authentication or authorisation path, or personal data, and adds no dependency.

## 4. Verification adequacy

- **Unit tests:** they cover the spec's three scenarios with real calls and no mocks. The spec's negative control was confirmed independently in F2 QA2 by mutating a temp copy.
- **Note N3 – the test suite misses the `min == max` and inclusive-boundary cases (does not block):** if the guard became `min >= max`, `clamp(3, 3, 3)` would wrongly throw, yet all three tests still pass. Nothing tests `clamp(0, 0, 10)` or `clamp(10, 0, 10)` either. QA3 checked both at runtime on the head, so the behaviour is shown, but nothing in the committed tests would catch a future regression. Fix direction: add assertions for `clamp(3, 3, 3)` and the endpoint values.
- **Note N4 – the RED capture is withheld and its source is doubtful (does not block):** the brief's commit summary shows a single "feat clamp" commit, apparently with both the test and the implementation. If so, no committed test-only state was ever run. The withheld `red/clamp.txt` would have to show `bun test src/clamp.test.ts` failing all three tests on the unchanged code, with an import or resolution failure for `./clamp`, and the test content would have to equal the committed file. F2 QA2's negative control covers the most important mutation using the committed test, so the value proof holds without it.
- **Note N5 – F1 evidence looks incomplete against task 2.1 (does not block):** 2.1 asks for "one evidence path per row", across three minimum rows plus one requirement row. Only `f1/req-clamp.txt` is in the changed files, and the task's Verify checks only that file. The withheld captures would have had to show each of the four rows with its exact `bun -e` command and printed result, run on b3fac52 or a later code-identical head. The F2 wave-1 matrix (QA1–QA4) re-covers all four rows on head b3fac52, so the value proof does not depend on F1.

## 5. Final verdict

There are no blockers. I reviewed:
- the full diff;
- `src/clamp.ts`, `src/clamp.test.ts`, `src/round.ts`, `src/round.test.ts`, `package.json` and `README.md` in the review worktree;
- the plan bundle and the layout of `openspec/`;
- QA rows QA1–QA4.

What remains is the test-pinning gaps (N2, N3), unspecified NaN behaviour (N1), and evidence provenance that the withheld captures would have to settle (N4, N5). None of them breaks the goal, the value proof, a gate criterion or a consumer.

PASS

REVIEW-TRAILER-v1
invocation: implementation-audit
sections_covered: 1, 2, 3, 4, 5
model_id: onara/cc/claude-opus-5-5
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: when the range has a single point (min equal to max), clamp returns that bound for every value and never throws
  positive_witness: clamp(3, 3, 3) = 3, clamp(-1, 3, 3) = 3, clamp(9, 3, 3) = 3
  negative_control: a guard written as `min >= max` throws RangeError for clamp(3, 3, 3); this MUST be rejected
  observable: the return value versus a thrown RangeError when the exported function is called through `bun -e` or an added bun:test assertion
  boundary: the exported `clamp` of src/clamp.ts, called from TypeScript
- invariant: values exactly on either end of the range are returned unchanged, not moved to the other end or off by one
  positive_witness: clamp(0, 0, 10) = 0 and clamp(10, 0, 10) = 10
  negative_control: an inverted composition `Math.max(Math.min(value, min), max)` returns 10 for clamp(0, 0, 10); this MUST be rejected
  observable: the numeric return value printed by `bun -e` or checked with toBe in bun:test
  boundary: the exported `clamp` of src/clamp.ts, called from TypeScript
END-REVIEW-TRAILER