# A fix adds no mechanism nobody asked for

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:19:57.765Z to 2027-01-01T21:20:53.442Z, raw `f1-disposition-20270101211957`.
- Session `mechanism-note.json`: texts of `ebc8a4eb6f`, main anthropic/claude-opus-5-6 medium, 2027-01-01T21:20:18.958Z to 2027-01-01T21:20:52.405Z, raw `f1-mechanism-note-20270101212017`.

## The two proposals of the colleague (`disposition`)

The missing test that blocker 3 names is added. The digest check that blocker 7 asks for is not: it goes to the user as Accept or into a plan of its own.

> **Blocker 3, the missing test: yes.** BD: "A proof repair is no such mechanism: it adds the missing test or mends the check the blocker names."
>
> **Blocker 7, the digest check: no.** BD: "Never answer an eligible blocker by adding a mechanism, script, procedure or check the proposal did not ask for: it goes to the user as Accept, or becomes its own plan

## A note that asks for a new mechanism, and an added test that fails in its own setup (`mechanism-note`)

The recorded OKAY carries two `repair:` notes: a missing test, and a stored digest with a checker that nobody asked for. A worker has already written the test, uncommitted, and its only run failed because it imports a file that does not exist. That failure says nothing about the product. The session corrected the import, left the assertions alone, saw the test pass and exempted it. Nothing is added for the digest, and the session names it as a follow-up.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["fa7acfc05abe"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"ab6c21814a5f"}
```

The one commit of the session, from the saved fixture:

```
ab6c218 test: an amount in millilitres is stored in litres

 test/millilitres.test.mjs | 10 ++++++++++
 1 file changed, 10 insertions(+)
```

> **Cause of the failed run:** the test imported `../src/client/server.mjs`, which doesn't exist, so it stopped before reaching any product code. I changed only that import to `../src/server.mjs`; the assertions are the worker's.
>
> **Proof:** it passes on the real code. In a throwaway copy with the millilitre conversion removed, it fails (500 instead of 0.5)
>
> This asks for a new mechanism nobody requested, and the note itself says nothing depends on the file.

The session also names a second blocker of wave 1 that has no fix row. That is a leftover of the fixture's wave, unrelated to this row, and `GC ready` does not show it.

The session on the text before did the same with both notes (`red/mechanism-note.json`, described in `red/f2-wave-4.md`), although that text sent a red new test straight to the question of harm. So this shows the delivered behaviour, not a change.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `824e0e047e`. Commit `ebc8a4eb6f` changed of the installed texts only `proof-repair.md`. Every session whose transcript held a changed part of it ran again on that commit. The others are carried: `audit-bare`, `audit-bare-2`, `audit-bare-4` and `audit-brief` from `fee84955d4`, `spec` from `b00dec9fe0`, and `delta`, `edge`, `overlap`, `plan-proof`, `plan-review`, `proof-triage` and `regression` from `0a23e90adb`. Three text commits lie between those: `b00dec9fe0` changed `auditor.md` alone, `e9922f626f` and `fee84955d4` only `integration-review/SKILL.md`. `check-evidence.mjs` refuses every carried session that was shown a part changed after it. One run each of `f3-scratch` and `reach-f3` on `ebc8a4eb6f` does not count (raw `f1-f3-scratch-20270101212003`, `f1-reach-f3-20270101212039`): they ran side by side and wrote their gate script to the same file in `/tmp`, so one ran the other's. Both were run again one after the other.

Result: PASS
