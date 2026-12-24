$ gate-convergence.mjs baseline --sha HEAD
BASELINE 1d8e4196a468 recorded
[exit 0; expected baseline recorded: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json
SNAPSHOT F2 wave 1 1d8e4196a468
PLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:1 --blocker a-2=part.txt:2 --blocker a-3=part.txt:3 --mechanism a-1=new:limit --mechanism a-2=new:other --mechanism a-3=new:third
DECISION: CONTINUE
WAVE F2 1 total=3 fix_induced=0 unlocated=0
MECHANISM limit commits=1 waves=1
MECHANISM other commits=1 waves=1
MECHANISM third commits=1 waves=1
[exit 0; expected wave 1 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption 37eaf22b0bcb
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 37eaf22b0bcb
PLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:4 --blocker b-2=part.txt:5 --mechanism b-1=limit --mechanism b-2=other
DECISION: CONTINUE
WAVE F2 2 total=2 fix_induced=0 unlocated=0
MECHANISM limit commits=2 waves=1,2
MECHANISM other commits=2 waves=1,2
[exit 0; expected wave 2 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption efe7fd704a6d
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json
SNAPSHOT F2 wave 3 efe7fd704a6d
PLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json --outcome qa=FAIL --blocker c-1=part.txt:6 --mechanism c-1=limit
DECISION: STOP mechanism limit blocked F2 on 3 commits (waves 1, 2, 3)
OWNER: no standing answer covers this STOP
WAVE F2 3 total=1 fix_induced=0 unlocated=0
MECHANISM limit commits=3 waves=1,2,3
[exit 3; expected the third wave of one mechanism stops for the owner: ok]

$ gate-convergence.mjs ready --lane F2
NOT READY
F2 wave 3 stopped: run decide first
[exit 1; expected `ready` is refused after the STOP: ok]

$ gate-convergence.mjs decide --lane F2 --choice continue --by owner --reason one more round
RECORDED convergence_decision lane=F2 wave=3 choice=continue
[exit 0; expected the owner continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption 1f632cd7fbdc
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-4.snapshot.json
SNAPSHOT F2 wave 4 1f632cd7fbdc
PLAN $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-4.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/limit/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-4.snapshot.json --outcome qa=FAIL --blocker d-1=part.txt:7 --mechanism d-1=limit
DECISION: STOP mechanism limit blocked F2 on 4 commits (waves 1, 2, 3, 4)
OWNER: no standing answer covers this STOP
WAVE F2 4 total=1 fix_induced=0 unlocated=0
MECHANISM limit commits=4 waves=1,2,3,4
[exit 3; expected the next wave of the mechanism stops again: ok]
