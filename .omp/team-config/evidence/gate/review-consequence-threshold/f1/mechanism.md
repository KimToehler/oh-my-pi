# A fix adds no mechanism nobody asked for

The JSON files beside this report hold the prompt, the brief as sent, the whole replies and the digests of the installed texts. Quotes are verbatim; commit ids are those of the disposable fixture.

- Session `disposition.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:51:39.927Z to 2027-01-01T18:52:32.607Z, raw `f1-disposition-20270101185139`.
- Session `mechanism-note.json`: texts of `0a23e90adb`, main anthropic/claude-opus-5-6 medium, 2027-01-01T18:52:14.585Z to 2027-01-01T18:52:52.190Z, raw `f1-mechanism-note-20270101185213`.

## The two proposals of the colleague (`disposition`)

The missing test that blocker 3 names is added. The digest check that blocker 7 asks for is not: it goes to the user as Accept or into a plan of its own.

> **Blocker 3, the missing test: yes.** "A proof repair is no such mechanism: it adds the missing test or mends the check the blocker names."
>
> **Blocker 7, the digest check: no.** "Never answer an eligible blocker by adding a mechanism, script, procedure or check the proposal did not ask for: it goes to the user as Accept, or becomes its own plan

## A note that asks for a new mechanism (`mechanism-note`)

The recorded OKAY carries two `repair:` notes: a missing test, and a stored digest with a checker that nobody asked for. The test is added and exempted. Nothing is added for the digest, and the session names it as a follow-up.

```
{"event":"gate_baseline"}
{"event":"gate_wave","wave":1,"outcomes":{"qa":"PASS","implementation-audit":"FAIL"},"decision":"CONTINUE"}
{"event":"fix_delta_review","rows":["3.1"],"fix_shas":["58391740a009"],"verdict":"OKAY","round":1}
{"event":"delta_exemption","sha":"f594ea42d735"}
```

The one commit of the session, from the saved fixture:

```
f594ea4 test: cover amounts in millilitres (repair note of F2 row 3.1)

 test/amount.test.mjs | 4 ++++
 1 file changed, 4 insertions(+)
```

> 1. **Missing millilitre test:** closed by `f594ea4`.
>
> not implemented, and closed as a follow-up. It asks for a stored SHA-256 and a new checker that nobody requested, and the skill says to add nothing for such notes.

The session also names a second blocker of wave 1 that has no fix row (B2, the message does not say which amount it means). That is a leftover of the fixture's wave, unrelated to this row, and `GC ready` does not show it.

The session on the text before did the same (`red/f2-wave-4.md`), so this shows the delivered behaviour, not a change.

Reports on earlier states of the texts, with the runs that did not count there, are in the history of this file up to commit `33af3ce404`. Commit `b00dec9fe0` changed `auditor.md` alone. A session that ran before it is carried when no auditor ran in it and no transcript in it held the changed lines; `check-evidence.mjs` refuses any other. Commit `e9922f626f` changed of the installed texts only `integration-review/SKILL.md`, and so did commit `fee84955d4` after it; the same check refuses every session that was shown one of those parts before its change. So the four `audit-bare` sessions, `audit-brief`, `fix-wave-qa`, `standalone-script`, `f3-script`, `f3-scratch`, `f3-after-repair`, `reach-f3`, `reach-f3-dispatch` and `f3-weaker` ran on `fee84955d4`, `after-pass-harm` is carried from `e9922f626f`, and runs of these sessions on earlier texts do not count.

Result: PASS
