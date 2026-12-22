# Repository ignore policy

Head 415b25d25666116bb607ece0019858c0dd89a32c; scripts of this checkout, disposable repositories.
Verdict: PASS

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo.json .omp/team-config/evidence/demo/f2/trailer-implementation-audit.txt
exit code 1

Scenario: Addable gate outputs: 2 paths, ignored
observed 0, as expected

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/wave-1/terminal.png .omp/team-config/evidence/gate/demo/f1/a-new-guidance.md
exit code 1

Scenario: Addable QA output below a record's evidence directory: 2 paths, ignored
observed 0, as expected

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/f1/sample.md .omp/team-config/evidence/gate/demo/f1/sample.MD .omp/team-config/evidence/gate/demo/f1/sample.txt .omp/team-config/evidence/gate/demo/f1/sample.TXT .omp/team-config/evidence/gate/demo/f1/sample.json .omp/team-config/evidence/gate/demo/f1/sample.JSON .omp/team-config/evidence/gate/demo/f1/sample.log .omp/team-config/evidence/gate/demo/f1/sample.LOG .omp/team-config/evidence/gate/demo/f1/sample.xml .omp/team-config/evidence/gate/demo/f1/sample.XML .omp/team-config/evidence/gate/demo/f1/sample.yaml .omp/team-config/evidence/gate/demo/f1/sample.YAML .omp/team-config/evidence/gate/demo/f1/sample.yml .omp/team-config/evidence/gate/demo/f1/sample.YML .omp/team-config/evidence/gate/demo/f1/sample.sh .omp/team-config/evidence/gate/demo/f1/sample.SH .omp/team-config/evidence/gate/demo/f1/sample.js .omp/team-config/evidence/gate/demo/f1/sample.JS .omp/team-config/evidence/gate/demo/f1/sample.mjs .omp/team-config/evidence/gate/demo/f1/sample.MJS .omp/team-config/evidence/gate/demo/f1/sample.ts .omp/team-config/evidence/gate/demo/f1/sample.TS .omp/team-config/evidence/gate/demo/f1/sample.py .omp/team-config/evidence/gate/demo/f1/sample.PY .omp/team-config/evidence/gate/demo/f1/sample.png .omp/team-config/evidence/gate/demo/f1/sample.PNG .omp/team-config/evidence/gate/demo/f1/sample.jpg .omp/team-config/evidence/gate/demo/f1/sample.JPG .omp/team-config/evidence/gate/demo/f1/sample.jpeg .omp/team-config/evidence/gate/demo/f1/sample.JPEG .omp/team-config/evidence/gate/demo/f1/sample.webp .omp/team-config/evidence/gate/demo/f1/sample.WEBP
exit code 1

Scenario: Every listed type is addable, in either letter case: 32 paths, ignored
observed 0, as expected

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/f1/out.jsonl
exit code 0

Scenario: Scratch-named QA output stays ignored: 1 paths, ignored
observed 1, as expected

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/f1/session.jsonl .omp/team-config/evidence/gate/demo/f1/capture.html .omp/team-config/evidence/gate/demo/f1/run.mp4 .omp/team-config/evidence/gate/demo/f1/noextension
exit code 0

Scenario: Raw types below a record's evidence directory: 4 paths, ignored
observed 4, as expected

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/demo/wave-1/terminal.png
exit code 0

Scenario: Local QA output: 1 paths, ignored
observed 1, as expected

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/raw/demo/trailer-copy.txt
exit code 0

Scenario: Raw directory: 1 paths, ignored
observed 1, as expected

$ git -C <this repository> -c core.ignorecase=false check-ignore --no-index .omp/team-config/ledger.jsonl .omp/team-config/gate-deltas/F2-x-wave-1.snapshot.json
exit code 0

Scenario: Negative control: ledger and gate deltas: 2 paths, ignored
observed 2, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo.json .omp/team-config/evidence/demo/f2/trailer-implementation-audit.txt
exit code 1

Scenario: Addable gate outputs: 2 paths, ignored
observed 0, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/wave-1/terminal.png .omp/team-config/evidence/gate/demo/f1/a-new-guidance.md
exit code 1

Scenario: Addable QA output below a record's evidence directory: 2 paths, ignored
observed 0, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/f1/sample.md .omp/team-config/evidence/gate/demo/f1/sample.MD .omp/team-config/evidence/gate/demo/f1/sample.txt .omp/team-config/evidence/gate/demo/f1/sample.TXT .omp/team-config/evidence/gate/demo/f1/sample.json .omp/team-config/evidence/gate/demo/f1/sample.JSON .omp/team-config/evidence/gate/demo/f1/sample.log .omp/team-config/evidence/gate/demo/f1/sample.LOG .omp/team-config/evidence/gate/demo/f1/sample.xml .omp/team-config/evidence/gate/demo/f1/sample.XML .omp/team-config/evidence/gate/demo/f1/sample.yaml .omp/team-config/evidence/gate/demo/f1/sample.YAML .omp/team-config/evidence/gate/demo/f1/sample.yml .omp/team-config/evidence/gate/demo/f1/sample.YML .omp/team-config/evidence/gate/demo/f1/sample.sh .omp/team-config/evidence/gate/demo/f1/sample.SH .omp/team-config/evidence/gate/demo/f1/sample.js .omp/team-config/evidence/gate/demo/f1/sample.JS .omp/team-config/evidence/gate/demo/f1/sample.mjs .omp/team-config/evidence/gate/demo/f1/sample.MJS .omp/team-config/evidence/gate/demo/f1/sample.ts .omp/team-config/evidence/gate/demo/f1/sample.TS .omp/team-config/evidence/gate/demo/f1/sample.py .omp/team-config/evidence/gate/demo/f1/sample.PY .omp/team-config/evidence/gate/demo/f1/sample.png .omp/team-config/evidence/gate/demo/f1/sample.PNG .omp/team-config/evidence/gate/demo/f1/sample.jpg .omp/team-config/evidence/gate/demo/f1/sample.JPG .omp/team-config/evidence/gate/demo/f1/sample.jpeg .omp/team-config/evidence/gate/demo/f1/sample.JPEG .omp/team-config/evidence/gate/demo/f1/sample.webp .omp/team-config/evidence/gate/demo/f1/sample.WEBP
exit code 1

Scenario: Every listed type is addable, in either letter case: 32 paths, ignored
observed 0, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/f1/out.jsonl
exit code 0

Scenario: Scratch-named QA output stays ignored: 1 paths, ignored
observed 1, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/gate/demo/f1/session.jsonl .omp/team-config/evidence/gate/demo/f1/capture.html .omp/team-config/evidence/gate/demo/f1/run.mp4 .omp/team-config/evidence/gate/demo/f1/noextension
exit code 0

Scenario: Raw types below a record's evidence directory: 4 paths, ignored
observed 4, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/demo/wave-1/terminal.png
exit code 0

Scenario: Local QA output: 1 paths, ignored
observed 1, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/evidence/raw/demo/trailer-copy.txt
exit code 0

Scenario: Raw directory: 1 paths, ignored
observed 1, as expected

$ git -C <project with the README block> -c core.ignorecase=false check-ignore --no-index .omp/team-config/ledger.jsonl .omp/team-config/gate-deltas/F2-x-wave-1.snapshot.json
exit code 0

Scenario: Negative control: ledger and gate deltas: 2 paths, ignored
observed 2, as expected

RED on the unchanged blocks: `red/ignore.txt`.
