# Roadmap: Ausgabeformate (JSON, CSV) und Stoppwort-Konfiguration

- Merge gate: not applicable (Roadmap; jede Stufe ist ein eigener OpenSpec-Change mit eigenem `gate.md` und eigenem F2-Record)

Stand: 2026-12-04. Abgearbeitet wird diese Roadmap in einer Goal-Session, Stufe für Stufe, nach dem
`omp-gated`-Workflow (siehe [Ablauf je Stufe](#ablauf-je-stufe)).

## Ziel

1. `wordtally` gibt die Rangliste wahlweise als Text (wie heute), JSON oder CSV aus, damit andere
   Programme sie ohne eigenen Parser weiterverarbeiten.
2. Eine Konfigurationsdatei mit Stoppwörtern schließt Füllwörter (`the`, `and`, …) von Zählung und
   Rangliste aus, damit die Ausgabe die inhaltlich prägenden Wörter zeigt.

Beides ist erreicht, wenn beide Changes gemergt, archiviert und ihre Specs nach
`openspec/specs/` synchronisiert sind und die Wertnachweise unten auf `main` laufen.

## Ausgangslage (beobachtet)

- `src/cli.ts`: `parseArgs` kennt nur `FILE` und `--top N`; jedes weitere Argument endet mit
  `unexpected argument <arg>` und Exit 2. `main` gibt den Ausgabetext zurück, Tests rufen es direkt auf.
- `src/count.ts`: `words` zerlegt in kleingeschriebene Folgen aus `[\p{L}\p{N}']`; `countWords`
  zählt in Erstauftreten-Reihenfolge; `topWords` sortiert stabil nach Anzahl.
- `openspec/specs/word-count/spec.md`: eine Requirement „Ranked word counts“ (`word count`-Zeilen).
- `test/count.test.ts`: 4 Tests, `bun test` grün in unter einer Sekunde.
- Leere Eingabe ergibt heute eine leere Zeile auf stdout.

## Entscheidungen

Bei der Planung am 2026-12-04 festgelegt (Planer, vom Owner mit dem Start der Goal-Session
übernommen). Die Changes setzen sie um und öffnen sie nicht neu; eine Abweichung, die sich bei der
Umsetzung als nötig erweist, pausiert das Goal und geht an den Owner.

| # | Entscheidung | Begründung |
|---|---|---|
| D1 | Neue Option `--format text\|json\|csv`, Default `text`. Die Text-Ausgabe bleibt Byte für Byte wie heute. | Bestehende Aufrufer und die Requirement „Ranked word counts“ bleiben gültig. |
| D2 | JSON ist ein Array von Objekten in Rangfolge, pretty-printed mit 2 Leerzeichen: `[{"word": "the", "count": 2}]`; `count` ist eine Zahl. Leere Eingabe ergibt `[]`. | Ein Objekt `{"the": 2}` verliert die Rangfolge: JavaScript zählt ganzzahlige Schlüssel wie `"2"` vor allen anderen auf. |
| D3 | CSV: Kopfzeile `word,count`, eine Zeile pro Wort, Zeilenende `\n`, keine Quotes. Leere Eingabe ergibt nur die Kopfzeile. | Das Token-Alphabet `[\p{L}\p{N}']` enthält weder `,` noch `"` noch CR/LF und kein führendes `=`, `+`, `-`, `@`; Quoting und Formel-Escaping hätten keinen erreichbaren Fall. Die Spec hält diese Voraussetzung fest; ändert sich der Tokenizer, muss der Change, der ihn ändert, das CSV-Quoting nachziehen. |
| D4 | Unbekannter oder fehlender Wert für `--format`: Fehlermeldung `--format must be text, json or csv` auf stderr, Exit 2, nichts auf stdout. | Gleiches Fehlermuster wie `--top`; kein stilles Zurückfallen auf Text. |
| D5 | Stoppwörter kommen aus einer JSON-Datei, die `--config <file>` explizit angibt: `{"stopwords": ["the", "and"]}`. Ohne `--config` keine Stoppwörter und keine automatische Suche nach einer Datei. | Explizit ist testbar und überrascht nicht je nach Arbeitsverzeichnis. JSON lässt Platz für spätere Optionen und braucht in Bun keine Abhängigkeit. |
| D6 | Validierung, jeweils Exit 2 mit Meldung, die Datei bzw. Eintrag nennt: Datei fehlt oder ist unlesbar; kein gültiges JSON; Top-Level kein Objekt; unbekannter Schlüssel; `stopwords` fehlt oder ist kein Array aus Strings; ein Eintrag ist nach Kleinschreibung kein einzelnes Token (`^[\p{L}\p{N}']+$`). | Ein Tippfehler wie `"stopword"` oder ein Eintrag `"new york"` würde sonst still nichts filtern. |
| D7 | Vergleich ohne Groß-/Kleinschreibung (Einträge werden kleingeschrieben). Gefiltert wird vor dem Ranking: `--top N` liefert N Nicht-Stoppwörter, in allen drei Formaten. | Filtern nach `slice` lieferte weniger als N Zeilen. |
| D8 | Beispieldatei `examples/stopwords.en.json` mit gängigen englischen Stoppwörtern; README dokumentiert Format und Aufruf. | Gibt dem Wertnachweis und der F1-QA einen echten Eingabefall. |
| D9 | Reihenfolge: Stufe 1, dann Stufe 2. Stufe 2 wird erst vorgeschlagen, wenn Stufe 1 in `main` gemergt und archiviert ist, und baut auf diesem `main` auf. | Beide ändern `parseArgs`/`main` und `test/`; Stufe 2 hat eine Requirement über alle Formate. |
| D10 | Risk tier `product`. Erwartete Mandatory class `none`, Depth `standard`: neue Formate sind opt-in, der Default bleibt unverändert, kein Credential, keine Daten Dritter, kein Zustand. `gate.md` jeder Stufe klassifiziert nach der Schema-Instruktion; hält das Plan-Review JSON/CSV für einen extern unterstützten Vertrag (`wire-contract-api`), gilt das Review und die Stufe läuft `risky`. | Größe des Gates nach Reichweite, nicht nach Werkzeug. |

## Stufe 1: Change `add-output-formats`

**Ziel:** `--format json` und `--format csv` liefern die Rangliste maschinenlesbar; `text` bleibt Default.

**Capabilities:** `word-count` geändert (Text als Default-Format), neu `output-formats`.

**Requirements** (je eine Scenario „Negative control“, siehe `openspec/config.yaml`):

- R1.1 Default und `--format text` geben dieselben Bytes aus wie heute.
  Negative control: `--format text` weicht von der Ausgabe ohne Option ab.
- R1.2 `--format json` gibt ein gültiges JSON-Array nach D2 aus, Rangfolge und Gleichstand wie bei Text,
  höchstens `--top` Einträge.
  Negative control: `count` als String oder ein Objekt nach Wort, das die Reihenfolge verliert.
- R1.3 `--format csv` gibt Kopfzeile und Zeilen nach D3 aus; ein Wort mit Apostroph (`it's`) steht ungequotet.
  Negative control: fehlende Kopfzeile oder gequotete Felder.
- R1.4 Ungültiges Format nach D4.
  Negative control: `--format xml` fällt still auf Text zurück.

**Aufgaben** (Gerüst für `tasks.md`; jede Zeile mit genau einem `Verify:`):

1. Worktree `.worktrees/add-output-formats` auf Branch `add-output-formats` von `main`.
2. Tests zuerst (`test/format.test.ts`, CLI-Fälle in `test/count.test.ts`), auf dem unveränderten Code
   laufen lassen, RED-Ausgabe unter `.omp/team-config/evidence/gate/add-output-formats/red/` ablegen.
3. `src/format.ts` mit reinen Funktionen für Text, JSON, CSV; `parseArgs` liefert `format`; `main` wählt
   den Formatter.
4. README (Optionen, Beispiele beider Formate) und `docs/architecture.md` (neues Modul) in derselben Gruppe.
5. F1 nach der Schema-Vorlage.

**Wertnachweis** (vor F2, auf dem Worktree-Head, Ausgabe als F1-Evidenz):
`bun src/cli.ts README.md --top 5 --format json | python3 -c 'import json,sys; d=json.load(sys.stdin); print([e["count"] for e in d])'`
zeigt fallende Zahlen, und
`bun src/cli.ts README.md --top 5 --format csv | python3 -c 'import csv,sys; r=list(csv.DictReader(sys.stdin)); print(r[0])'`
zeigt dasselbe Spitzenwort mit derselben Anzahl wie die Text-Ausgabe.

**Fertig, wenn:** `bun test` grün; F2-Record validiert (`validate-gate-record.mjs` Exit 0); Branch in
`main` gemergt; Change archiviert, Specs synchronisiert; Status unten abgehakt.

## Stufe 2: Change `add-stopword-config`

**Voraussetzung:** Stufe 1 ist in `main` gemergt und archiviert (D9).

**Ziel:** `--config <file>` lädt Stoppwörter nach D5 bis D7; ohne `--config` bleibt alles wie nach Stufe 1.

**Capabilities:** neu `stopword-config`; `word-count` nur, wenn das Plan-Review die Ranking-Requirement
für betroffen hält.

**Requirements:**

- R2.1 Stoppwörter werden weder gezählt noch gerankt; `--top N` liefert N Nicht-Stoppwörter.
  Negative control: Filter nach dem Abschneiden liefert weniger als N Zeilen.
- R2.2 Vergleich ohne Groß-/Kleinschreibung: Eintrag `"The"` entfernt `the` und `THE`.
  Negative control: groß geschriebener Eintrag filtert nichts.
- R2.3 Der Filter wirkt in `text`, `json` und `csv` gleich.
  Negative control: JSON oder CSV enthält ein Stoppwort.
- R2.4 Ungültige Konfiguration nach D6: Exit 2, Meldung nennt Datei bzw. Eintrag, nichts auf stdout.
  Negative control: Schlüssel `"stopword"` (Tippfehler) wird still ignoriert und alles gezählt.
- R2.5 Ohne `--config` keine Stoppwörter, auch wenn im Arbeitsverzeichnis eine `wordtally.json` liegt.
  Negative control: eine Datei im Arbeitsverzeichnis wird implizit geladen.

**Aufgaben:**

1. Worktree `.worktrees/add-stopword-config` auf Branch `add-stopword-config` vom aktuellen `main`.
2. Tests zuerst (`test/config.test.ts`, Zähl- und CLI-Fälle), RED-Ausgabe unter
   `.omp/team-config/evidence/gate/add-stopword-config/red/`.
3. `src/config.ts` (`loadConfig(path)` mit der Validierung aus D6); `countWords` nimmt ein optionales
   `ReadonlySet<string>` an Stoppwörtern; `parseArgs` liefert `config`.
4. `examples/stopwords.en.json`; README (Dateiformat, Fehlerfälle, Beispiel) und `docs/architecture.md`.
5. F1 nach der Schema-Vorlage.

**Wertnachweis:** `bun src/cli.ts README.md --top 5` und
`bun src/cli.ts README.md --top 5 --config examples/stopwords.en.json` nebeneinander: die zweite Liste
hat 5 Zeilen, kein Wort aus der Beispieldatei, und dieselbe Liste in `--format json`.

**Fertig, wenn:** wie Stufe 1.

## Ablauf je Stufe

Eine Stufe ist ein OpenSpec-Change mit Schema `omp-gated`. Die Goal-Session arbeitet ihn so ab:

1. **Propose** nach `~/.omp/agent/commands/opsx-propose.md`, Eingabe: die Stufe aus dieser Roadmap
   samt Entscheidungen. Alle Artefakte bis `review.md` (Plan-Review durch `plan-reviewer`).
   `proposal.md` nennt diese Roadmap unter `## Impact` mit ihrem Pfad, damit `/opsx-archive` Follow-ups
   hierher schreibt. Der Propose-Zug endet nach dem Präsentieren der Artefakte.
2. **Apply** in der nächsten Goal-Fortsetzung nach `~/.omp/agent/commands/opsx-apply.md`, erst wenn
   `validate-openspec-change.mjs --reviewed <change-dir>` besteht; Umsetzung nur im Worktree der Stufe.
3. **F1** (letzte Aufgabe in `tasks.md`): Manual QA auf dem echten CLI, Wertnachweis inklusive.
4. **F2** nach `skill://review-work`: SHA-gebundener `team-config.merge-gate/v3`-Record,
   `validate-gate-record.mjs` Exit 0.
5. **Merge** des Branches in `main` (lokal, `--no-ff`, kein Push), mit Gate-proof-Block in der Antwort.
6. **Archive** nach `~/.omp/agent/commands/opsx-archive.md` auf `main`, Specs synchronisieren.
7. Status unten abhaken und auf `main` committen.

Das Goal pausiert und fragt den Owner, wenn der Workflow eine Entscheidung des Owners verlangt
(Plan-Review REJECT ohne klaren Fix, Budget-Frage oder Override in F2, Abweichung von einer
Entscheidung oben, Scope über diese Roadmap hinaus).

## Status

- [ ] Stufe 1 `add-output-formats`: gemergt und archiviert
- [ ] Stufe 2 `add-stopword-config`: gemergt und archiviert

## Follow-ups

<!-- /opsx-archive hängt hier Befunde aus den F2-Records an; ein späterer Change nimmt sie auf. -->
