# F1 req-ce-text

Head: fd8aa8ea5f6b6021583723a0131cd88e4e28c281
Requirement: Computer use is an exception for surfaces the driver cannot reach (unit-level scenarios).

Baseline-pass on the unchanged skill, red/baseline-pass-skill-text.txt:

```text
baseline-pass
BASE acddcd9ea6cc5ee97dd06b666d3b37e8195e6186
preserved: passed
```

RED on the unchanged skill, red/skill-text.txt (last line):

```text
check: 38 failures
```

GREEN on the head, `node C preserved` and `node C check` (exit 0 each):

```text
BASE cb6f95be6130dff86050a256a5344bf6fa2229a0
preserved: passed
BASE cb6f95be6130dff86050a256a5344bf6fa2229a0
check: passed
```

Observation: the checker passes its preserved mode on the unchanged skill, fails its check mode there with 38 failures, and passes both modes on the head (base is the merge base with main, cb6f95be6130dff86050a256a5344bf6fa2229a0, after the main merge).

Verdict: PASS
