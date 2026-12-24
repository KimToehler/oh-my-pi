$ gate-convergence.mjs baseline --sha HEAD
BASELINE 5790747caad4 recorded
[exit 0; expected baseline recorded: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json
SNAPSHOT F2 wave 1 5790747caad4
PLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:1 --mechanism a-1=limit
gate-convergence: mechanism limit is not used by an earlier wave of the lane; names used so far: none. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named
[exit 1; expected a first use without the mark is refused: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json
SNAPSHOT F2 wave 1 5790747caad4
PLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:2 --mechanism a-1=new:limit
DECISION: CONTINUE
WAVE F2 1 total=1 fix_induced=0 unlocated=0
MECHANISM limit commits=1 waves=1
[exit 0; expected a new name is recorded and counted once: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption 46483cdbc2be
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 46483cdbc2be
PLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:3 --mechanism b-1=slice
gate-convergence: mechanism slice is not used by an earlier wave of the lane; names used so far: limit. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named
[exit 1; expected an unknown name is refused with the names in use: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 46483cdbc2be
PLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:4 --mechanism b-1=new:limit
gate-convergence: mechanism limit is already used, so it is not new; names used so far: limit. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named
[exit 1; expected `new:` on a used name is refused: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 46483cdbc2be
PLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:5
gate-convergence: blocker b-1 names no mechanism; names used so far: limit. Pass --mechanism <blocker id>=<name> for one of them, or <blocker id>=new:<name> for a part of the design no earlier wave named
[exit 1; expected a blocker without a mechanism is refused: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 46483cdbc2be
PLAN $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/names/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:6 --mechanism b-1=limit
DECISION: CONTINUE
WAVE F2 2 total=1 fix_induced=0 unlocated=0
MECHANISM limit commits=2 waves=1,2
[exit 0; expected a used and a new name are recorded and counted: ok]
