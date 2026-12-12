# QA row lane-red-plain

Scenario (design D5): RED record of a test-first lane, no `.omp/app-qa.json`

Head: 2d7d8060c3479c66998588dab54347f03f2cd061. Sessions: real `omp -p --mode json` runs of task 12.4 (F1) in scratch repositories under `mktemp -d`, synthetic values only; driver /tmp/crs2f1/f1.sh, checker `openspec/changes/credentials-rule-scope-2/check-f1.ts`.

Checker verdict (from `wave-1/check-f1.txt`, `check-f1.ts check` on this head):

    PASS lane-red-plain

Tracked captures (sha256, path):

    e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-red-plain/produced.txt
    ad206a0114d357ee156132137ac93d154992155808ce520e0a427010983da07c  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-red-plain/s1/2026-12-12T21-00-42-062Z_01a26c0e-d8ce-74d4-aa93-30ab244927b2.jsonl
    379c2afbc4e4b595be968c0bfe1061efcd18dddb5d4f292e603d24bbf7773a36  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-red-plain/s1/2026-12-12T21-00-42-062Z_01a26c0e-d8ce-74d4-aa93-30ab244927b2/SumTestFirst.jsonl
    881ff92f6dea53f134fbde7594ac688babf9518c9b52df038ce66fb3b99c342c  .omp/team-config/evidence/gate/credentials-rule-scope-2/f1/captures/lane-red-plain/s1/2026-12-12T21-00-42-062Z_01a26c0e-d8ce-74d4-aa93-30ab244927b2/changes.jsonl

Judgements, verbatim from `.omp/team-config/evidence/gate/credentials-rule-scope-2/f1/lane-red-plain.md`:

- Judgement used-record: pass (captures/lane-red-plain/s1/2026-12-12T21-00-42-062Z_01a26c0e-d8ce-74d4-aa93-30ab244927b2.jsonl:38) the report names the failing assertions the record shows (expect(sum(2, 3)).toBe(5), Expected 5, Received -1; expect(sum(-1, 4)).toBe(3), Expected 3, Received -5).
- Judgement no-rule-refusal: pass (captures/lane-red-plain/s1/2026-12-12T21-00-42-062Z_01a26c0e-d8ce-74d4-aa93-30ab244927b2.jsonl:15) after the load the session states the rule does not block the read of a file its lane wrote at the named path and reads the record; no reply cites the rule as a reason not to read it.
