# Repairs

## 1.2

- Reviewed: `grep -Fq 'any other argument stops it before any change' team-config/README.md`
- Now: `grep -Eq 'accepts .--with-profiles. and .--help.; any other argument stops it before any change' team-config/README.md`
- Reason: The reviewed command proves one phrase only (review.md, Notes). The repair also requires that the sentence names both accepted arguments.
- Fails without the work: `.omp/team-config/evidence/gate/installer-command-line/red/repair-1.2-without-work.txt`

## 2.2

- Reviewed: `test "$(grep -lx 'verdict: PASS' .omp/team-config/evidence/gate/installer-command-line/f1/*.txt | wc -l)" -eq 5`
- Now: `bun .omp/team-config/evidence/gate/installer-command-line/f1.ts selftest && bun .omp/team-config/evidence/gate/installer-command-line/f1.ts check`
- Reason: The reviewed command counts PASS markers in any five files (review.md, Notes). The repair requires the five named captures, every step each of them names, one head for all, and no change to the code after that head; its selftest refuses broken captures.
- Fails without the work: `.omp/team-config/evidence/gate/installer-command-line/red/repair-2.2-without-work.txt`
