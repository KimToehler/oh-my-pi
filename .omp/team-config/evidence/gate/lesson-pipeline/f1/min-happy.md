# min-happy — the shipped rule set reaches a session

M: `onara/cc/claude-opus-5-5`. No model call: the system prompt comes from `get_state` of `omp --mode rpc --no-session` (`captures/harness/prompt.ts`) with `PI_CODING_AGENT_DIR` on the head agent dir, in an empty git directory.

Captures: `captures/min-happy/system-prompt.txt` (whole prompt), `domain-rules.txt` (the listing, lines cut at 90 columns), `check.txt`.

Result: PASS. The listing has 15 rules; `lesson-filing`, `lesson-persistence-compat` and the five renamed lessons (`lesson-bash32-strict-mode`, `lesson-bun-test-load-order`, `lesson-migrating-onto-shared-engine`, `lesson-terminal-artifact-discovery`, `lesson-verify-the-constraint`) are listed; none of the 20 checked removed or renamed-away names (`lesson-scope`, the 14 deleted or merged lessons, the five old hash-suffixed names) occurs anywhere in the prompt (`check.txt`: 7 listed, 20 absent).
