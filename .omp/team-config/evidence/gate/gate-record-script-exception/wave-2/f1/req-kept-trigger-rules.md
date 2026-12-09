# req-kept-trigger-rules

F2 wave 2. Paths `f1/…` are below `wave-2/`; `red/…` are task 1.1's RED captures below the evidence directory (`main`, unchanged by the fix). Requirement `Kept trigger rules keep their behaviour`. Result: **holds**.

- Baseline-pass on the unchanged code: `red/baseline-pass.txt` (333 pass, 0 fail).
- GREEN on the head `cbabb535a2e2bd97bcf4fbd6d380ca6386866649`: `f1/captures/req-kept-trigger-rules/green.txt`, the task 2.1 and 4.1 Verify output: `check-rule.mjs` selftest and check passed, `git diff --exit-code main` on the four files clean, 333 pass, 0 fail, `exit 0`.
