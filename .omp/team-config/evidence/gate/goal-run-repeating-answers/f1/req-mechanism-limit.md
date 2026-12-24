# F1: req-mechanism-limit

Tree: head 3614514556bab987db3fec3c32ea6e8c3e21ed6e 9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5
Verdict: PASS
Excerpt: f1/req-mechanism-limit.excerpt.md

## Checks

- ok baseline recorded
- ok snapshot taken
- ok wave 1 continues
- ok the scratch commit needs no delta review
- ok snapshot taken
- ok wave 2 continues
- ok the scratch commit needs no delta review
- ok snapshot taken
- ok the third wave of one mechanism stops for the owner
- ok `ready` is refused after the STOP
- ok the owner continues
- ok the scratch commit needs no delta review
- ok snapshot taken
- ok the next wave of the mechanism stops again
- cites red/gate-convergence.txt:81 mechanism limit: the third wave stops for the owner
- cites green/gate-convergence.txt:81 mechanism limit: the third wave stops for the owner
- cites red/gate-convergence.txt:82 mechanism limit: three mechanisms continue
- cites green/gate-convergence.txt:82 mechanism limit: three mechanisms continue
- cites red/gate-convergence.txt:83 mechanism limit: an incomplete wave does not count
- cites green/gate-convergence.txt:83 mechanism limit: an incomplete wave does not count
- cites red/gate-convergence.txt:84 mechanism limit: two waves on one commit count once
- cites green/gate-convergence.txt:84 mechanism limit: two waves on one commit count once
- cites red/gate-convergence.txt:85 mechanism limit: the next wave stops again after continue
- cites green/gate-convergence.txt:85 mechanism limit: the next wave stops again after continue
- cites red/gate-convergence.txt:86 mechanism limit: the mark survives a second STOP reason
- cites green/gate-convergence.txt:86 mechanism limit: the mark survives a second STOP reason
- cites red/gate-convergence.txt:87 owner mark: a STOP of a wave with an INCONCLUSIVE outcome
- cites green/gate-convergence.txt:87 owner mark: a STOP of a wave with an INCONCLUSIVE outcome
- cites red/gate-convergence.txt:88 owner mark: a STOP of the internal-tooling cap
- cites green/gate-convergence.txt:88 owner mark: a STOP of the internal-tooling cap

## Observation

The installed script stopped the third wave of one mechanism with the owner's mark, `ready` refused until a decision, and the wave after the owner's `continue` stopped again. A first run failed because the scratch commits had no delta review or exemption; the row now exempts them.

## Kept facts

```json
{"row":"req-mechanism-limit","phase":"f1","tree":{"tree":"head","commit":"3614514556bab987db3fec3c32ea6e8c3e21ed6e","hash":"9a4307a78b9ed6f1aaedaf16e72a8cff4b02b19e427cf26a80838662b38cede5"},"attempts":[],"steps":[{"command":"gate-convergence.mjs baseline --sha HEAD","exit":0,"output":"BASELINE 1d8e4196a468 recorded","expected":"baseline recorded","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json\nSNAPSHOT F2 wave 1 1d8e4196a468\nPLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:1 --blocker a-2=part.txt:2 --blocker a-3=part.txt:3 --mechanism a-1=new:limit --mechanism a-2=new:other --mechanism a-3=new:third","exit":0,"output":"DECISION: CONTINUE\nWAVE F2 1 total=3 fix_induced=0 unlocated=0\nMECHANISM limit commits=1 waves=1\nMECHANISM other commits=1 waves=1\nMECHANISM third commits=1 waves=1","expected":"wave 1 continues","ok":true},{"command":"gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour","exit":0,"output":"RECORDED delta_exemption 37eaf22b0bcb","expected":"the scratch commit needs no delta review","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json\nSNAPSHOT F2 wave 2 37eaf22b0bcb\nPLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:4 --blocker b-2=part.txt:5 --mechanism b-1=limit --mechanism b-2=other","exit":0,"output":"DECISION: CONTINUE\nWAVE F2 2 total=2 fix_induced=0 unlocated=0\nMECHANISM limit commits=2 waves=1,2\nMECHANISM other commits=2 waves=1,2","expected":"wave 2 continues","ok":true},{"command":"gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour","exit":0,"output":"RECORDED delta_exemption efe7fd704a6d","expected":"the scratch commit needs no delta review","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json\nSNAPSHOT F2 wave 3 efe7fd704a6d\nPLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json --outcome qa=FAIL --blocker c-1=part.txt:6 --mechanism c-1=limit","exit":3,"output":"DECISION: STOP mechanism limit blocked F2 on 3 commits (waves 1, 2, 3)\nOWNER: no standing answer covers this STOP\nWAVE F2 3 total=1 fix_induced=0 unlocated=0\nMECHANISM limit commits=3 waves=1,2,3","expected":"the third wave of one mechanism stops for the owner","ok":true},{"command":"gate-convergence.mjs ready --lane F2","exit":1,"output":"NOT READY\nF2 wave 3 stopped: run decide first","expected":"`ready` is refused after the STOP","ok":true},{"command":"gate-convergence.mjs decide --lane F2 --choice continue --by owner --reason one more round","exit":0,"output":"RECORDED convergence_decision lane=F2 wave=3 choice=continue","expected":"the owner continues","ok":true},{"command":"gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour","exit":0,"output":"RECORDED delta_exemption 1f632cd7fbdc","expected":"the scratch commit needs no delta review","ok":true},{"command":"gate-convergence.mjs snapshot --lane F2","exit":0,"output":"$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-4.snapshot.json\nSNAPSHOT F2 wave 4 1f632cd7fbdc\nPLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-4.plan.md","expected":"snapshot taken","ok":true},{"command":"gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-4.snapshot.json --outcome qa=FAIL --blocker d-1=part.txt:7 --mechanism d-1=limit","exit":3,"output":"DECISION: STOP mechanism limit blocked F2 on 4 commits (waves 1, 2, 3, 4)\nOWNER: no standing answer covers this STOP\nWAVE F2 4 total=1 fix_induced=0 unlocated=0\nMECHANISM limit commits=4 waves=1,2,3,4","expected":"the next wave of the mechanism stops again","ok":true}]}
```
