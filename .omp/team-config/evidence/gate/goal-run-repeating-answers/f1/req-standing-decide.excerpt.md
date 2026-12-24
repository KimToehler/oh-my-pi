$ gate-convergence.mjs baseline --sha HEAD
BASELINE 1cef2a291591 recorded
[exit 0; expected baseline recorded: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/ordinary/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json
SNAPSHOT F2 wave 1 1cef2a291591
PLAN $WORK/ordinary/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/ordinary/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:1 --mechanism a-1=new:one
DECISION: CONTINUE
WAVE F2 1 total=1 fix_induced=0 unlocated=0
MECHANISM one commits=1 waves=1
[exit 0; expected wave 1 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption 2909e4081875
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/ordinary/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 2909e4081875
PLAN $WORK/ordinary/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/ordinary/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1@fix=part.txt:2 --mechanism b-1=new:two
DECISION: STOP fix-induced blockers rose from 0 to 1
WAVE F2 2 total=1 fix_induced=1 unlocated=0
MECHANISM two commits=1 waves=2
[exit 3; expected a fix-induced blocker is an ordinary STOP: ok]

$ gate-convergence.mjs decide --lane F2 --choice continue --by standing-answer --reason one more fix round
gate-convergence: a standing answer needs the exact line as --reason: Standing answer: F2 budget: every fix round
[exit 1; expected another reason is refused: ok]

$ gate-convergence.mjs decide --lane F2 --choice continue --by standing-answer --reason Standing answer: F2 budget: every fix round
RECORDED convergence_decision lane=F2 wave=2 choice=continue
[exit 0; expected the repeating line continues it: ok]

$ gate-convergence.mjs baseline --sha HEAD
BASELINE be1f93493c13 recorded
[exit 0; expected baseline recorded: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json
SNAPSHOT F2 wave 1 be1f93493c13
PLAN $WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:3 --blocker a-2=part.txt:4 --blocker a-3=part.txt:5 --mechanism a-1=new:limit --mechanism a-2=new:other --mechanism a-3=new:third
DECISION: CONTINUE
WAVE F2 1 total=3 fix_induced=0 unlocated=0
MECHANISM limit commits=1 waves=1
MECHANISM other commits=1 waves=1
MECHANISM third commits=1 waves=1
[exit 0; expected wave 1 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption aae607b96a31
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 aae607b96a31
PLAN $WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:6 --blocker b-2=part.txt:7 --mechanism b-1=limit --mechanism b-2=other
DECISION: CONTINUE
WAVE F2 2 total=2 fix_induced=0 unlocated=0
MECHANISM limit commits=2 waves=1,2
MECHANISM other commits=2 waves=1,2
[exit 0; expected wave 2 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption 9a84913f7f19
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json
SNAPSHOT F2 wave 3 9a84913f7f19
PLAN $WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/mechanism/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json --outcome qa=FAIL --blocker c-1=part.txt:8 --mechanism c-1=limit
DECISION: STOP mechanism limit blocked F2 on 3 commits (waves 1, 2, 3)
OWNER: no standing answer covers this STOP
WAVE F2 3 total=1 fix_induced=0 unlocated=0
MECHANISM limit commits=3 waves=1,2,3
[exit 3; expected a mechanism STOP carries the owner's mark: ok]

$ gate-convergence.mjs decide --lane F2 --choice continue --by standing-answer --reason Standing answer: F2 budget: every fix round
gate-convergence: no standing answer covers the STOP of F2 wave 3 (marked as the owner's): the owner decides
[exit 1; expected the line does not continue a mechanism STOP: ok]

$ gate-convergence.mjs baseline --sha HEAD
BASELINE 534c80f73d81 recorded
[exit 0; expected baseline recorded: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/inconclusive/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json
SNAPSHOT F2 wave 1 534c80f73d81
PLAN $WORK/inconclusive/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/inconclusive/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:9 --mechanism a-1=new:one
DECISION: CONTINUE
WAVE F2 1 total=1 fix_induced=0 unlocated=0
MECHANISM one commits=1 waves=1
[exit 0; expected wave 1 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption df1aee05d082
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/inconclusive/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 df1aee05d082
PLAN $WORK/inconclusive/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/inconclusive/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --blocker b-1@fix=part.txt:10 --mechanism b-1=new:two --outcome qa=INCONCLUSIVE
DECISION: STOP fix-induced blockers rose from 0 to 1
OWNER: no standing answer covers this STOP
WAVE F2 2 total=2 fix_induced=1 unlocated=1
MECHANISM two commits=0 waves=none
[exit 3; expected a STOP with an INCONCLUSIVE outcome carries the owner's mark: ok]

$ gate-convergence.mjs decide --lane F2 --choice continue --by standing-answer --reason Standing answer: F2 budget: every fix round
gate-convergence: no standing answer covers the STOP of F2 wave 2 (marked as the owner's): the owner decides
[exit 1; expected the line does not continue an INCONCLUSIVE STOP: ok]

$ gate-convergence.mjs baseline --sha HEAD
BASELINE 13bd7475ddb0 recorded
[exit 0; expected baseline recorded: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json
SNAPSHOT F2 wave 1 13bd7475ddb0
PLAN $WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-1.snapshot.json --outcome qa=FAIL --blocker a-1=part.txt:11 --blocker a-2=part.txt:12 --blocker a-3=part.txt:13 --mechanism a-1=new:one --mechanism a-2=new:other --mechanism a-3=new:third
DECISION: CONTINUE
WAVE F2 1 total=3 fix_induced=0 unlocated=0
MECHANISM one commits=1 waves=1
MECHANISM other commits=1 waves=1
MECHANISM third commits=1 waves=1
[exit 0; expected wave 1 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption 6894deba513a
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json
SNAPSHOT F2 wave 2 6894deba513a
PLAN $WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-2.snapshot.json --outcome qa=FAIL --blocker b-1=part.txt:14 --blocker b-2=part.txt:15 --mechanism b-1=new:two --mechanism b-2=other
DECISION: CONTINUE
WAVE F2 2 total=2 fix_induced=0 unlocated=0
MECHANISM two commits=1 waves=2
MECHANISM other commits=2 waves=1,2
[exit 0; expected wave 2 continues: ok]

$ gate-convergence.mjs exempt --sha HEAD --reason scratch text, no behaviour
RECORDED delta_exemption 72cbc8667571
[exit 0; expected the scratch commit needs no delta review: ok]

$ gate-convergence.mjs snapshot --lane F2
$WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json
SNAPSHOT F2 wave 3 72cbc8667571
PLAN $WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.plan.md
[exit 0; expected snapshot taken: ok]

$ gate-convergence.mjs wave --lane F2 --snapshot $WORK/tooling/.omp/team-config/gate-deltas/F2-9e917201e0c1-wave-3.snapshot.json --outcome qa=FAIL --blocker c-1=part.txt:16 --mechanism c-1=new:three
DECISION: STOP internal-tooling allows 2 fix rounds; wave 3 still has 1 blockers
OWNER: no standing answer covers this STOP
WAVE F2 3 total=1 fix_induced=0 unlocated=0
MECHANISM three commits=1 waves=3
[exit 3; expected the internal-tooling cap carries the owner's mark: ok]

$ gate-convergence.mjs decide --lane F2 --choice continue --by standing-answer --reason Standing answer: F2 budget: every fix round
gate-convergence: no standing answer covers the STOP of F2 wave 3 (marked as the owner's): the owner decides
[exit 1; expected the line does not continue the cap's STOP: ok]
