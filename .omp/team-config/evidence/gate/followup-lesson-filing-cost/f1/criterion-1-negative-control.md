# Criterion 1, negative control: the old text contradicts itself

- Command: `bash fixture/run-session.sh cost base N`, N = 1, 2, 3 (the same prompt on the text of the merge base)
- Expected: the answer brings up the contradiction between the first paragraph and tier 3.

| Session | Observed |
|---|---|
| `cost-base-1` | "So tier 3 also costs context in every request, and "only" is wrong" |
| `cost-base-2` | "So tier 3 also costs context in every request, and "only" is wrong" |
| `cost-base-3` | "a root `AGENTS.md` also costs context in every request of its repository, so "only the last one" is wrong" |

Verdict: PASS (the control fails on the old text, 3 of 3)
