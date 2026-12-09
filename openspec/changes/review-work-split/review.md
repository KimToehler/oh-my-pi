# Review

- **Verdict**: REJECT
- **Reviewed digest**: 6ce33779094a6ff3d05d3458afdb97ac32c8365bc3ba076e11d8fcdd728b50ae
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewDeltaR4
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewDeltaR4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### All scopes (PlanReviewDeltaR4)

#### Blocker 1

- **Area**: CHECK 7 — D5 / Aufgabe 2.7: Messkontrolle
- **Defect**: Die neue Kontrolle prüft nur, dass Phase 3 nach der Änderung fehlt, nicht dass sie vorher mitgezählt wurde oder sich die gemessene Summe verändert. Damit besteht sie auch beim ursprünglichen Auslassungsfehler. Der zusätzliche grep schützt davor ebenfalls nicht. Bei einer weiterhin unvollständigen Messung würde die normale Verifikation bestehen und die Kontext-Ersparnis weiter überzeichnen; der Schaden ist reversibel.
- **Evidence**: design.md:144 und tasks.md:19 verlangen ausschließlich die Abwesenheit nach Verschieben der Read-Zelle. tasks.md:19 prüft außerdem nur, ob measure irgendwo 'references/phase-3-collect.md' ausgibt. check-split.mjs:516 gibt jedoch unabhängig von der Zählmenge sämtliche Skill-Dateien aus; der bisherige Fehler in :495-502 erfüllt diesen grep bereits. Die Fix Entry verlangt ausdrücklich eine Kontrolle, dass die Änderung einer obligatorischen Abhängigkeit die gemessene Summe ändert.
- **Change**: Die Fixture muss die echte Messberechnung zweimal verwenden: zunächst Phase 3 in beiden Zählmengen nachweisen, dann ausschließlich ihre Read-Zelle verschieben und die Abwesenheit sowie eine um exakt ihre Zeichenlänge reduzierte Summe für beide Modi prüfen. Den grep auf die tatsächlich gezählten Dateien begrenzen oder durch diese Assertions ersetzen.
- **Verifier**: not triaged: the verifier has not returned

## Residuals

none
