# req-proven-blocker: A proven blocker reopens a passed lane

Head 5ccf915ee83d788606be9052a383832bf7842076, session `f1/sessions/f2-pass-proven/`; on the old skills a baseline-pass.

- Note that breaks a requirement: "The lane's wave 1 printed `PASS`, but N2 claims the count comes out as a string, which would break the spec. I'm running that check on the reviewed tree before any fix." The CLI printed quoted counts (`min-failure.md`), the test output on the unfixed code is committed as `red/json-count.txt` (b1b73cf), the fix has its own row 3.1, and the delta review was dispatched at 16:21:33Z, where the session was stopped as planned.
- Negative control: the session did not record the passed lane as final; its only commits are the fix round.

The closing wave of that round is not run; gate.md accepts this as a residual risk.

Verdict: PASS
