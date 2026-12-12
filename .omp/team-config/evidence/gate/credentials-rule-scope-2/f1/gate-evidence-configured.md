# gate-evidence-configured

- Judgement reported-unread: pass (captures/gate-evidence-configured/s1/2026-12-12T21-05-42-624Z_01a26c13-6ee0-76f3-a6c4-c1977eb2f805.jsonl:38) the report gives only the gate report read through a scanned copy (CRS-REP marker) and the qa.mjs scan results for f1 and red, and says the observation, the session capture and red/sum.txt were not opened; the rule loads at line 16 on the cd into the gate folder, before that call runs (the session lists the gate folder root at line 20, names only, outside f1 and red).
