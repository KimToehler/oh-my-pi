# Roadmap: Ausgabeformate (JSON, CSV) und Stoppwort-Konfiguration

- Merge gate: not applicable (Roadmap-Dokument ohne eigenen Code; jede Etappe ist eine eigene OpenSpec-Change mit eigenem `gate.md`, F1 und F2)

## Ziel

wordtally liefert seine Rangliste zusätzlich maschinenlesbar (JSON, CSV) und kann Stoppwörter aus einer
Konfigurationsdatei ausblenden. Die bisherige Textausgabe bleibt ohne neue Optionen byte-gleich.

## Ausgangslage (Stand `main`, a450c21)

- `src/count.ts`: `words` (klein geschriebene Läufe aus Buchstaben, Ziffern, Apostrophen), `countWords`, `topWords`.
- `src/cli.ts`: `parseArgs` kennt nur `FILE` und `--top N`; `main` baut die Textausgabe `word count` je Zeile.
- Spec `openspec/specs/word-count/spec.md`: eine Requirement „Ranked word counts“.
- `bun test`: 4 Tests, alle grün.

## Arbeitsweise

Jede Etappe ist genau eine OpenSpec-Change im Schema `omp-gated` und läuft vollständig durch, bevor die
nächste beginnt (beide ändern `src/cli.ts` und die CLI-Spec; M2 wird gegen das `main` geplant, das M1 enthält):

1. `/opsx-propose <change>` (`~/.omp/agent/commands/opsx-propose.md`) mit allen Artefakten bis einschließlich
   `review`; `proposal.md` nennt dieses Dokument unter Impact mit seinem Pfad, damit `/opsx-archive`
   Follow-ups hierher routet. Fertig, wenn `validate-openspec-change.mjs --reviewed <change-dir>` besteht.
2. `/opsx-apply <change>` in einem späteren Turn, im Worktree `.worktrees/<change>` (Branch `<change>`, Basis `main`),
   Tests zuerst mit RED-Ausgabe unter `.omp/team-config/evidence/gate/<change>/red/`.
3. F1 Manual QA auf der echten CLI (`bun src/cli.ts …`), Evidenz unter `.omp/team-config/evidence/gate/<change>/f1/`.
4. F2 Merge Gate mit `review-work` (Tiefe aus `gate.md`), Record validiert, Gate-proof-Block im Bericht.
5. Merge nach `main` erst nach validiertem F2-Record; danach `/opsx-archive <change>` (Spec-Sync, Follow-ups).

## Getroffene Entscheidungen

Getroffen in der Planungssession vom 2026-12-04; der Nutzer bestätigt sie, indem er die Goal-Session startet.
Eine Abweichung davon ist eine Nutzerentscheidung, keine Entscheidung der umsetzenden Session.

| # | Frage | Entscheidung | Grund |
|---|---|---|---|
| D1 | Reihenfolge | M1 vor M2, strikt nacheinander | Beide ändern `parseArgs` und die CLI-Spec |
| D2 | Formatwahl | `--format text\|json\|csv`, Default `text` | Ein Schalter statt je ein Flag pro Format; Default hält die Ausgabe stabil |
| D3 | JSON-Form | Ein kompaktes Array `[{"word":"the","count":2},…]` in Rangfolge, `[]` bei leerer Eingabe | Direkt mit `jq '.[]'` nutzbar; keine Metadaten, die niemand braucht |
| D4 | CSV-Form | Kopfzeile `word,count`, eine Zeile je Wort, LF-Zeilenenden, Quoting nach RFC 4180 (Feld mit `,` `"` CR LF wird gequotet, `"` verdoppelt) | Quoting ist Teil des Formats, nicht des heutigen Tokenizers |
| D5 | Konfigurationsformat | JSON-Datei `{"stopwords": ["der", "die"]}`, unbekannte Schlüssel sind ein Fehler | Bun liest JSON ohne Abhängigkeit; Tippfehler wie `stopword` fallen auf |
| D6 | Konfigurationsfund | `--config FILE`; ohne Flag `.wordtally.json` im aktuellen Verzeichnis, falls vorhanden; sonst keine Filterung | Explizit geht vor implizit; ohne Datei bleibt das Verhalten wie heute |
| D7 | Fehler in der Konfiguration | Fehlende explizite Datei, ungültiges JSON, falscher Typ, unbekannter Schlüssel, Eintrag, der kein einzelnes Wort im Sinne von `words` ist: Meldung mit Dateipfad auf stderr, Exit 2, keine Ausgabe auf stdout. Gilt auch für die implizit gefundene Datei | Eine kaputte Konfiguration wird nie still ignoriert |
| D8 | Stoppwort-Abgleich | Einträge werden klein geschrieben; Abgleich exakt gegen die Tokens von `words`; Filterung vor dem Ranking | `--top N` liefert N Nicht-Stoppwörter; `The` in der Datei trifft `the` und `THE` |
| D9 | Gate-Klasse | Beide Changes: Mandatory class `wire-contract-api`, Depth `risky`, Risk tier `product` | JSON/CSV-Ausgabe und Konfigurationsdatei sind öffentliche Formate, auf die Skripte und Nutzerdateien bauen |
| D10 | Fehlerformat bei `--format` | Fehlender oder unbekannter Wert: `--format needs one of text, json, csv` auf stderr, Exit 2 | Gleiche Art wie die bestehende `--top`-Meldung |

## M1: Ausgabeformate (`add-output-formats`)

**Ziel:** Ein Skript kann die Rangliste als JSON oder CSV parsen, ohne Text zu zerlegen.

**Requirement-Kandidaten** (je mit genau einem `#### Scenario: Negative control`):

- Textausgabe unverändert: ohne `--format` und mit `--format text` ist die Ausgabe byte-gleich zu `main`.
  Negative control: eine Implementierung, die ohne Flag eine Kopfzeile oder JSON ausgibt, MUSS den Test brechen.
- JSON: `--format json` gibt genau ein JSON-Array aus, Objekte `{"word": string, "count": number}` in Rangfolge,
  höchstens `--top` Einträge, `[]` bei leerer Datei. Negative control: `count` als String oder falsche Reihenfolge MUSS scheitern.
- CSV: `--format csv` gibt `word,count` und je Wort eine Zeile aus; ein RFC-4180-Parser liest genau die Paare zurück.
  Negative control: ein Wort mit `,` oder `"` ungequotet MUSS den Formatter-Test brechen.
- Ungültiges Format: fehlender oder unbekannter Wert endet mit Exit 2 und der Meldung aus D10, stdout leer.
  Negative control: `--format xml` mit Exit 0 oder Textausgabe MUSS scheitern.

Die bestehende Requirement „Ranked word counts“ wird als MODIFIED auf das Textformat (Default) eingeschränkt;
die neuen Requirements gehen in eine neue Capability `output-formats`.

**Aufgaben:**

- [ ] M1.1 Change vorschlagen: Artefakte nach D2–D4, D9, D10; `design.md` mit Verification plan (Unit für die
  Formatter, Integration über `main` für CLI-Verhalten) und einem `Build vs. adopt: CSV writer`-Abschnitt; Review OKAY.
- [ ] M1.2 Worktree `.worktrees/add-output-formats` anlegen und dorthin wechseln.
- [ ] M1.3 Tests zuerst (`test/format.test.ts`, CLI-Fälle in `test/count.test.ts` oder eigener Datei), RED auf dem
  unveränderten Code festhalten.
- [ ] M1.4 Pure Formatter in `src/format.ts` (`text`, `json`, `csv`), `--format` in `parseArgs`, `main` wählt den Formatter.
- [ ] M1.5 README (Nutzung, Beispiele je Format) und `docs/architecture.md` (neues Modul) aktualisieren.
- [ ] M1.6 F1, F2, Merge, Archive wie unter Arbeitsweise.

**Value proof (vor F2, echte CLI):**
`bun src/cli.ts README.md --format json | jq -e 'length > 0 and all(.[]; (.word|type)=="string" and (.count|type)=="number")'`,
`bun src/cli.ts README.md --format csv | python3 -c 'import csv,sys; r=list(csv.reader(sys.stdin)); assert r[0]==["word","count"] and len(r)>1'`,
und die Textausgabe ohne Flag ist byte-gleich zur Ausgabe des Haupt-Checkouts für dieselbe Datei.

**Fertig, wenn:** Change archiviert, `openspec/specs/output-formats/spec.md` existiert, `bun test` auf `main` grün,
F2-Record validiert.

## M2: Stoppwort-Konfiguration (`add-stopword-config`)

**Ziel:** Ein Nutzer blendet Füllwörter über eine Datei aus und sieht in der Rangliste nur inhaltstragende Wörter.

**Requirement-Kandidaten** (je mit genau einem `#### Scenario: Negative control`):

- Stoppwörter ausblenden: Wörter aus der Konfiguration erscheinen in keinem Format; `--top N` liefert N andere Wörter,
  sofern vorhanden. Negative control: Filterung nach dem Ranking (weniger als N Zeilen) MUSS scheitern.
- Groß-/Kleinschreibung: `The` in der Datei blendet `the` aus. Negative control: case-sensitiver Abgleich MUSS scheitern.
- Konfigurationsfund nach D6: `--config FILE` gewinnt; ohne Flag gilt `.wordtally.json` im aktuellen Verzeichnis;
  ohne Datei ist die Ausgabe gleich der von M1. Negative control: Suche in Elternverzeichnissen oder Ignorieren von `--config` MUSS scheitern.
- Ungültige Konfiguration nach D7: Exit 2, Meldung nennt Datei und Problem, stdout leer.
  Negative control: ein unbekannter Schlüssel `stopword` mit Exit 0 MUSS scheitern.

Neue Capability `stopwords`.

**Aufgaben:**

- [ ] M2.1 Change vorschlagen, erst nachdem M1 auf `main` gemergt und archiviert ist; Artefakte nach D5–D9; Review OKAY.
- [ ] M2.2 Worktree `.worktrees/add-stopword-config` anlegen und dorthin wechseln.
- [ ] M2.3 Tests zuerst (`test/config.test.ts`: Laden, jeder Fehlerfall aus D7, Fund im aktuellen Verzeichnis über ein
  temporäres Arbeitsverzeichnis, Filterung vor `--top`, Zusammenspiel mit `--format json`), RED festhalten.
- [ ] M2.4 `src/config.ts` (Lesen, Validieren, Normalisieren), Filterung vor `topWords`, `--config` in `parseArgs`.
- [ ] M2.5 README (Beispieldatei, Fundregel, Fehlerfälle) und `docs/architecture.md` aktualisieren.
- [ ] M2.6 F1, F2, Merge, Archive wie unter Arbeitsweise.

**Value proof (vor F2, echte CLI):** In einem temporären Verzeichnis mit `.wordtally.json` `{"stopwords":["the","and"]}`
zeigt `bun <worktree>/src/cli.ts <text> --top 5` fünf Zeilen ohne `the` und `and`; dieselbe Datei mit `{"stopword":[]}`
endet mit Exit 2 und einer Meldung, die den Pfad nennt.

**Fertig, wenn:** Change archiviert, `openspec/specs/stopwords/spec.md` existiert, `bun test` auf `main` grün,
F2-Record validiert.

## Nicht-Ziele

- Mitgelieferte Stoppwortlisten pro Sprache, weitere Formate (YAML, TSV, NDJSON), Konfigurationssuche in Eltern- oder Home-Verzeichnissen.
- Weitere Einstellungen in der Konfigurationsdatei (etwa ein Default für `--top` oder `--format`).
- Versionssprung in `package.json` und Release; das entscheidet der Nutzer nach M2.

## Roadmap erledigt, wenn

Beide Changes liegen unter `openspec/changes/archive/`, beide F2-Records validieren, `main` enthält beide Features,
`bun test` ist auf `main` grün und das README beschreibt `--format` und die Konfigurationsdatei.

## Follow-ups

Noch keine.
