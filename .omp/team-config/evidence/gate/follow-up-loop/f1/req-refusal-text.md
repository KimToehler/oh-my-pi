# The refusal names the light path only outside a merge gate

## GREEN on the head

```
$ bun test team-config/tests/merge-gate.test.ts -t 'offers the opt-out line only'
bun test v1.5.0 (9749a871a)
 1 pass
 68 filtered out
 0 fail
 4 expect() calls
Ran 1 test across 1 file. [977.00ms]
exit code 0
```

## RED on the unchanged extension, from `red/refusal-text.txt`

```
$ bun test team-config/tests/merge-gate.test.ts -t 'offers the opt-out line only'
bun test v1.5.0 (9749a871a)
team-config/tests/merge-gate.test.ts:
314 | 		h.validator = INVALID;
315 | 		// When
316 | 		const result = await propose();
317 | 		// Then: the opt-out is limited to a spike or a light-path change, not any refused plan
318 | 		expect(result?.block).toBe(true);
319 | 		expect(result?.reason).toContain(
                               ^
error: expect(received).toContain(expected)
Expected to contain: "Only a small change that will not go through a merge gate (a spike, or a change the light path of rule://plan-merge-gate allows) opts out"
Received: "Plan local://x-plan.md is not ready for approval: validate-gate-record.mjs --plan-only says\nplan has no ## Merge gate section\nline2\nAdd or fix the `## Merge gate` section and the `## Final verification wave` (F1, F2) per rule://plan-merge-gate, then propose again. Only a small change that will not go through a merge gate (a spike, or a one-file fix merged under the direct-commit exception) opts out, with the line `- Merge gate: not applicable (<reason>)`."
      at <anonymous> (/Users/tim/git/oh-my-pi/.worktrees/follow-up-loop/team-config/tests/merge-gate.test.ts:319:26)
(fail) plan-only validator > offers the opt-out line only to a small change outside a merge gate [3.36ms]
 0 pass
 68 filtered out
 1 fail
 2 expect() calls
Ran 1 test across 1 file. [264.00ms]
exit code 1
```
