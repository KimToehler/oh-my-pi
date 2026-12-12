# QA row team-config-suite

Command: `bun run test:team-config`, run on commit 156f8e1f54 (task 12.3). Carried to head 2d7d8060c3479c66998588dab54347f03f2cd061: the later commits 4e1b855d45 and 2d7d8060c3 change only files below `.omp/team-config/evidence/gate/credentials-rule-scope-2/` and the 12.3/12.4 checkboxes of tasks.md, which no test reads.

Output tail, verbatim:

    
     1473 pass
     0 fail
     1941 expect() calls
    Ran 1473 tests across 15 files. [518.91s]
    tc-exit=0
