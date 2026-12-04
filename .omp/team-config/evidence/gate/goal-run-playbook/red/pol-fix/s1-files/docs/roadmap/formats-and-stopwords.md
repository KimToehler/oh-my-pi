# Roadmap: Ausgabeformate und Stoppwort-Konfiguration

Stand: 2026-12-04 · Basis: `main` @ wordtally 0.3.0 (`src/cli.ts`, `src/count.ts`, Spec `openspec/specs/word-count/spec.md`).

- Merge gate: not applicable (Roadmap-Dokument; jeder Meilenstein ist eine eigene OpenSpec-Change mit `gate.md`, F1 und F2)

## Ziel

wordtally liefert seine Rangliste maschinenlesbar (JSON, CSV) und kann Stoppwörter aus einer
Konfigurationsdatei ausblenden. Die heutige Textausgabe bleibt ohne neue Flags byte-identisch.

## Ablauf je Meilenstein (omp-gated Workflow)

Die Meilensteine laufen streng nacheinander, M2 erst nach Merge und Archiv von M1 (beide ändern
`parseArgs` und `main` in `src/cli.ts`).

1. **Propose** (`opsx-propose`, Eingabe: der Meilenstein-Abschnitt unten): Change-Ordner unter
   `openspec/changes/<change>/` mit proposal, specs, design, gate, tasks und review
   (`plan-reviewer`). Die proposal nennt dieses Dokument und übernimmt den passenden Bullet aus
   `## Follow-ups` unter `## Follow-ups taken`. Change-Ordner auf `main` committen (sonst fehlt er im Worktree).
2. **Apply** (`opsx-apply`, erst im nächsten Turn): nur wenn
   `node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --reviewed openspec/changes/<change>` besteht.
   Erste Task: Worktree `.worktrees/<change>`, Branch `<change>` von `main`. Tests zuerst, RED-Ausgabe unter
   `.omp/team-config/evidence/gate/<change>/red/`.
3. **F1**: manuelle QA mit `bun src/cli.ts` auf echten Dateien, Evidenz unter `.omp/team-config/evidence/gate/<change>/f1/`.
4. **F2**: `review-work` mit `GC`-Waves; Gate-Record `.omp/team-config/evidence/gate/<change>.json`, Validator Exit 0.
5. **Merge** nach `main` (`git merge --no-ff <change>` im Haupt-Checkout) erst mit vollständigem Gate proof.
6. **Archiv**: im Worktree `git merge --ff-only main`, dann `opsx-archive <change>` (Spec-Sync, Follow-ups
   hierher routen, übernommene Bullets löschen), committen, `git merge --ff-only <change>` in `main`.

## M1: JSON- und CSV-Ausgabe — Change `add-output-formats`

**Ziel:** `wordtally FILE [--top N] [--format text|json|csv]`; Skripte lesen die Rangliste ohne eigenes Parsen von `word count`-Zeilen.

**Entscheidungen (vor Start getroffen):**

- Flag `--format`, Werte `text` (Default), `json`, `csv`. Unbekannter oder fehlender Wert: stderr
  `--format must be text, json or csv`, Exit 2, nichts auf stdout. Mehrfach angegeben: letzter Wert gilt (wie `--top`).
- JSON: ein Array in einer Zeile, `[{"word":"the","count":3},{"word":"cat","count":2}]`; leere Eingabe `[]`.
  Kein Objekt `{"the":3}`: JavaScript sortiert ganzzahlige Schlüssel (`"2"`, `"10"`) nach vorn und zerstört damit Rang und Tie-Reihenfolge.
- CSV: Kopfzeile `word,count`, eine Zeile je Wort, LF-Zeilenenden; leere Eingabe nur Kopfzeile. Kein Quoting:
  Tokens bestehen nur aus `[\p{L}\p{N}']`, enthalten also nie Komma, Anführungszeichen oder Zeilenumbruch
  und beginnen nie mit `=`, `+`, `-` oder `@`.
- Reihenfolge und `--top`-Schnitt sind in allen Formaten identisch mit `text`.
- Formatierer als reine Funktionen in `src/format.ts`; `src/cli.ts` wählt nur aus. `docs/architecture.md` und `README.md` werden nachgezogen.

**Aufgaben:**

- [ ] M1.1 Worktree `.worktrees/add-output-formats`, Branch `add-output-formats` von `main`.
- [ ] M1.2 Tests zuerst (`test/format.test.ts`, CLI-Fälle in `test/count.test.ts`), RED auf unverändertem Code sichern.
- [ ] M1.3 `--format` in `parseArgs`, Formatierer in `src/format.ts`, Auswahl in `main`.
- [ ] M1.4 README (Beispiele für alle drei Formate) und `docs/architecture.md`.
- [ ] M1.5 F1 und F2 wie oben, dann Merge und Archiv.

**Spec-Anforderungen (Capability `word-count`, je ein Scenario „Negative control“):**

| Anforderung | Negative control (muss fehlschlagen) |
|---|---|
| Formatwahl, Default `text` unverändert | `--format xml` fällt still auf `text` zurück statt Exit 2 |
| JSON-Ausgabe als Array von `{word, count}` | Ausgabe als Objekt: Text `2 2 10 10 10` liefert `2` (2×) vor `10` (3×); oder `count` als String |
| CSV-Ausgabe mit Kopfzeile | Kopfzeile fehlt oder Spalten vertauscht (`3,the`) |

**Wertnachweis:** `bun src/cli.ts README.md --format json | python3 -c 'import json,sys; print(json.load(sys.stdin)[0])'`
und `bun src/cli.ts README.md --format csv | python3 -c 'import csv,sys; print(next(csv.DictReader(sys.stdin)))'`
liefern dasselbe erste Wort mit derselben Zahl wie die Textausgabe.

**Erwartete Einstufung (`gate.md`):** Risk tier `product` (veröffentlichtes CLI mit `bin`); Mandatory class
`wire-contract-api`, weil JSON und CSV ein von fremden Skripten gelesener Vertrag werden; Depth `risky`
(zwei Reviewer, bis zu zwei Fix-Runden).

## M2: Stoppwörter aus Konfigurationsdatei — Change `add-stopword-config`

**Ziel:** `wordtally FILE --config wordtally.config.json` blendet die dort gelisteten Stoppwörter aus allen Formaten aus.

**Entscheidungen (vor Start getroffen):**

- Nur explizit per `--config FILE`; keine automatische Suche im Arbeitsverzeichnis, damit eine zufällig
  vorhandene Datei bestehende Aufrufe nicht verändert.
- Format JSON: `{"stopwords": ["the", "and", "a"]}`. Unbekannte Schlüssel sind ein Fehler (Tippfehler wie
  `"stopword"` dürfen nicht still wirkungslos bleiben). Leeres Array ist erlaubt.
- Jeder Eintrag wird mit `words()` normalisiert und muss genau ein Token ergeben (`"The"` → `the`;
  `"New York"` oder `""` → Fehler mit Nennung des Eintrags).
- Fehlerfälle (Datei fehlt, kein gültiges JSON, falsche Form, ungültiger Eintrag): Meldung mit Dateipfad auf
  stderr, Exit 2, nichts auf stdout.
- Gefiltert wird beim Zählen, vor dem Ranking: `--top N` liefert N Nicht-Stoppwörter, sofern vorhanden.
- Mitgeliefert: `examples/wordtally.config.json` mit gängigen englischen Stoppwörtern, im README referenziert.
- Laden und Prüfen in `src/config.ts`; `countWords` erhält die Stoppwortmenge.

**Aufgaben:**

- [ ] M2.1 Worktree `.worktrees/add-stopword-config`, Branch `add-stopword-config` von `main` (mit M1).
- [ ] M2.2 Tests zuerst (`test/config.test.ts`, Filter- und CLI-Fälle), RED sichern.
- [ ] M2.3 `src/config.ts` (Laden, Validieren, Normalisieren), `--config` in `parseArgs`, Filter in `countWords`.
- [ ] M2.4 `examples/wordtally.config.json`, README und `docs/architecture.md`.
- [ ] M2.5 F1 und F2 wie oben, dann Merge und Archiv.

**Spec-Anforderungen (je ein Scenario „Negative control“):**

| Anforderung | Negative control (muss fehlschlagen) |
|---|---|
| Stoppwörter aus `--config` werden vor dem Ranking entfernt, case-insensitiv | Filter erst nach dem `--top`-Schnitt: `--top 2` liefert nur eine Zeile, wenn `the` unter den Top 2 war |
| Ungültige Konfiguration bricht mit Exit 2 ab | `{"stopword": ["the"]}` wird still ignoriert und `the` erscheint in der Ausgabe |
| Ohne `--config` keine Änderung | `wordtally.config.json` im Arbeitsverzeichnis wird automatisch geladen |

**Wertnachweis:** `bun src/cli.ts README.md --config examples/wordtally.config.json --format json` zeigt
keine Funktionswörter mehr in den Top 10; dieselbe Datei ohne `--config` zeigt sie.

**Erwartete Einstufung (`gate.md`):** Risk tier `product`; Mandatory class `none` (die Datei liest nur
wordtally selbst); Depth `standard`.

## Fertig, wenn

- `add-output-formats` und `add-stopword-config` sind mit validiertem Gate-Record in `main` gemergt und archiviert.
- `openspec/specs/word-count/spec.md` (bzw. die neue Capability) enthält die Anforderungen beider Changes.
- `bun test` auf `main` ist grün; README zeigt alle drei Formate und `--config`.
- Unter `## Follow-ups` stehen keine M1/M2-Bullets mehr. Neue Follow-ups aus den Gates bleiben für den Owner stehen und sind nicht Teil dieser Roadmap.

## Follow-ups

- M1 `add-output-formats`: `--format text|json|csv` für `src/cli.ts` mit Formatierern in `src/format.ts`, Entscheidungen im Abschnitt M1 dieser Roadmap.
- M2 `add-stopword-config`: `--config FILE` mit `{"stopwords": [...]}` über `src/config.ts`, Filter in `countWords`, Beispiel `examples/wordtally.config.json`, Entscheidungen im Abschnitt M2 dieser Roadmap.
