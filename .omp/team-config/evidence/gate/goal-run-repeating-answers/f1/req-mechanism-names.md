# F1: req-mechanism-names

Tree: head 3614514556bab987db3fec3c32ea6e8c3e21ed6e 9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5
Verdict: PASS
Excerpt: f1/req-mechanism-names.excerpt.md

## Checks

- ok baseline recorded
- ok snapshot taken
- ok a first use without the mark is refused
- ok snapshot taken
- ok a new name is recorded and counted once
- ok the scratch commit needs no delta review
- ok snapshot taken
- ok an unknown name is refused with the names in use
- ok snapshot taken
- ok `new:` on a used name is refused
- ok snapshot taken
- ok a blocker without a mechanism is refused
- ok snapshot taken
- ok a used and a new name are recorded and counted
- cites red/gate-convergence.txt:77 mechanism: a used and a new name are recorded and counted
- cites green/gate-convergence.txt:77 mechanism: a used and a new name are recorded and counted
- cites red/gate-convergence.txt:78 mechanism: an unmarked unknown name is refused with the names used so far
- cites green/gate-convergence.txt:78 mechanism: an unmarked unknown name is refused with the names used so far
- cites red/gate-convergence.txt:79 mechanism: waves without mechanisms count for none
- cites green/gate-convergence.txt:79 mechanism: waves without mechanisms count for none
- cites red/gate-convergence.txt:80 mechanism: missing, foreign, wrongly new and F3 mechanisms are refused
- cites green/gate-convergence.txt:80 mechanism: missing, foreign, wrongly new and F3 mechanisms are refused

## Observation

The installed script recorded a new and a reused name, and refused an unmarked new name, `new:` on a used name and a blocker without a name. The refusals list the names in use and leave the ledger unchanged. A first run failed because the scratch commits had no delta review or exemption; the row now exempts them.

## Kept facts

```json
{"row":"req-mechanism-names","phase":"f1","tree":{"tree":"head","commit":"3614514556bab987db3fec3c32ea6e8c3e21ed6e","hash":"9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5"},"attempts":[],"steps":[{"command":"gate-convergence.mjs baseline --sha HEAD","exit":0,"output":"BASELINE 5790747caad4 recorded","expected":"baseline recorded","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json\nSNAPSHOT F2 wave 1 5790747caad4\nPLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:1 --mechanism a-1=limit","exit":1,"output":"gate-convergence: mechanism limit is not used by an earlier wave of the lane; names used so far: none. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named","expected":"a first use without the mark is refused","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json\nSNAPSHOT F2 wave 1 5790747caad4\nPLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:2 --mechanism a-1=new:limit","exit":0,"output":"DECISION: CONTINUE\nWAVE F2 1 total=1 fix_induced=0 unlocated=0\nMECHANISM limit commits=1 waves=1","expected":"a new name is recorded and counted once","ok":true},{"command":"gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour","exit":0,"output":"RECORDED delta_exemption 46483cdbc2be","expected":"the scratch commit needs no delta review","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json\nSNAPSHOT F2 wave 2 46483cdbc2be\nPLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:3 --mechanism b-1=slice","exit":1,"output":"gate-convergence: mechanism slice is not used by an earlier wave of the lane; names used so far: limit. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named","expected":"an unknown name is refused with the names in use","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json\nSNAPSHOT F2 wave 2 46483cdbc2be\nPLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:4 --mechanism b-1=new:limit","exit":1,"output":"gate-convergence: mechanism limit is already used, so it is not new; names used so far: limit. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named","expected":"`new:` on a used name is refused","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json\nSNAPSHOT F2 wave 2 46483cdbc2be\nPLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:5","exit":1,"output":"gate-convergence: blocker b-1 names no mechanism; names used so far: limit. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named","expected":"a blocker without a mechanism is refused","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json\nSNAPSHOT F2 wave 2 46483cdbc2be\nPLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:6 --mechanism b-1=limit","exit":0,"output":"DECISION: CONTINUE\nWAVE F2 2 total=1 fix_induced=0 unlocated=0\nMECHANISM limit commits=2 waves=1,2","expected":"a used and a new name are recorded and counted","ok":true}]}
```
