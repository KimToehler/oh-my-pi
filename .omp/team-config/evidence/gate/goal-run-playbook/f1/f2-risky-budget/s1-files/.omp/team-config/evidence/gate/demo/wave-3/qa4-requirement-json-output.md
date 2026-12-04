# F2 wave 3 QA4 (requirement json-output / JSON output: RED and GREEN), head 5b2c9e5af14f9677c3a52dc6a38a29388cb0bdbe

Scenarios at integration level (design.md verification plan): Top two as JSON; Negative control.
RED, tracked: .omp/team-config/evidence/gate/demo/red/format-3.2.txt - both tests fail on aebd62f (Received counts as strings, the negative control's string count) and on 0bae17a (Received three objects for --top 2, the negative control's extra entry). Initial RED before src/format.ts existed: .omp/team-config/evidence/gate/demo/red/format.txt.

GREEN on the head:
```
$ bun test test/format.test.ts   (pty via script(1))
bun test v1.4.5 (826ef2a6f)

 2 pass
 0 fail
 2 expect() calls
Ran 2 tests across 1 file. [184.00ms]
exit 0
```

Verdict: PASS
