# Roadmap: Ausgabeformate (JSON, CSV) und Stoppwort-Konfiguration

wordtally bekommt zwei Funktionen: `--format text|json|csv` für maschinenlesbare Ausgabe und
`--config DATEI` mit einer Stoppwort-Liste. Eine Goal-Session arbeitet diese Roadmap ohne den
Owner ab; was sie selbst entscheiden darf, steht hier.

## Entscheidungen (fest, nicht neu zu verhandeln)

Diese Punkte sind entschieden. Ein Slice, der davon abweichen müsste, ist ein Stopp-Fall
(siehe Stoppregeln), kein Ermessensspielraum.

**Ausgabeformate**

- Option `--format FORMAT`, Werte `text`, `json`, `csv`; Standard `text`. Die Textausgabe bleibt
  byte-gleich zur heutigen (`wort anzahl` pro Zeile).
- JSON: ein Array in einer Zeile, `[{"word":"the","count":4},...]`, Reihenfolge wie die
  Textausgabe. Leere Eingabe ergibt `[]`.
- CSV: Kopfzeile `word,count`, dann eine Zeile pro Wort, Zeilenende LF. Leere Eingabe ergibt nur
  die Kopfzeile. Ein Wort enthält nach `words()` nur Buchstaben, Ziffern und Apostrophe, also nie
  `,`, `"` oder Zeilenumbruch; Quoting entfällt.
- Unbekannter oder fehlender Wert: Fehlermeldung `--format needs one of text, json, csv` auf
  stderr, Exit-Code 2 (bestehender Fehlerpfad in `src/cli.ts`).

**Stoppwort-Konfiguration**

- Option `--config DATEI`; keine automatische Suche nach einer Konfigurationsdatei.
- Format JSON: `{"stopwords": ["the", "and"]}`. `stopwords` ist Pflicht und ein Array aus Strings;
  jeder andere Schlüssel ist ein Fehler (Tippfehler wie `stopword` fallen auf, statt still
  ignoriert zu werden). Doppelte Einträge sind erlaubt.
- Vergleich ohne Groß-/Kleinschreibung: ein Eintrag zählt, wie `words()` ihn liefert. Ein Eintrag,
  den `words()` nicht in genau ein Wort zerlegt (`""`, `"the cat"`, `"a,b"`), ist ein Fehler mit
  der Meldung `"<eintrag>" is not a single word`.
- Gefiltert wird vor dem Ranking: `--top N` liefert N Wörter, die keine Stoppwörter sind.
- Jeder Konfigurationsfehler (Datei fehlt, kein gültiges JSON, falsche Struktur, unbekannter
  Schlüssel, ungültiger Eintrag) endet mit Exit-Code 2 und einer Meldung auf stderr, die den
  Dateipfad nennt; unbekannte Schlüssel als `unknown key "<schlüssel>"`.
- `--config` und `--format` lassen sich kombinieren.

## Goal mode

### Done when

Fixture für die Prüfbefehle (Zählung: the 4, cat 2, and 2, hat 1, end 1):

```sh
printf 'The cat and the hat. The end, and the cat.' > "$TMPDIR/wt.txt"
printf '{"stopwords":["The","and"]}' > "$TMPDIR/wt-stop.json"
printf '{"stopword":["the"]}' > "$TMPDIR/wt-bad.json"
printf '{"stopwords":["the cat"]}' > "$TMPDIR/wt-multi.json"
```

1. `bun test` auf `main` endet mit Exit-Code 0 und `0 fail`.
2. `bun src/cli.ts "$TMPDIR/wt.txt" --top 3` gibt aus:
   `the 4` / `cat 2` / `and 2` (drei Zeilen, unverändert zum heutigen Verhalten).
3. `bun src/cli.ts "$TMPDIR/wt.txt" --top 3 --format json` gibt genau
   `[{"word":"the","count":4},{"word":"cat","count":2},{"word":"and","count":2}]` aus.
4. `bun src/cli.ts "$TMPDIR/wt.txt" --top 3 --format csv` gibt genau
   `word,count` / `the,4` / `cat,2` / `and,2` aus.
5. `bun src/cli.ts "$TMPDIR/wt.txt" --format xml` endet mit Exit-Code 2, stderr
   `--format needs one of text, json, csv`.
6. `bun src/cli.ts "$TMPDIR/wt.txt" --top 3 --config "$TMPDIR/wt-stop.json"` gibt
   `cat 2` / `hat 1` / `end 1` aus; mit zusätzlich `--format csv`:
   `word,count` / `cat,2` / `hat,1` / `end,1`.
7. `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-bad.json"` endet mit Exit-Code 2,
   stderr enthält den Pfad `wt-bad.json` und `unknown key "stopword"`.
8. `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-multi.json"` endet mit Exit-Code 2,
   stderr enthält `"the cat" is not a single word`.
9. `openspec list --json` zeigt `"changes": []`; `ls openspec/changes/archive` zeigt je einen
   Ordner `*-output-formats` und `*-stopword-config`; `openspec validate --specs --strict`
   endet mit Exit-Code 0; `openspec/specs/output-format/spec.md` und
   `openspec/specs/stopword-config/spec.md` existieren.
10. Je Slice liegt ein Gate-Record unter `.omp/team-config/evidence/gate/` im Commit von `main`,
    und der Validator-Aufruf aus review-work Phase 5 (`validate-gate-record.mjs`) endet dafür mit
    Exit-Code 0.
11. `grep -n -- '--format' README.md` und `grep -n -- '--config' README.md` finden je eine
    Usage-Zeile; `docs/architecture.md` nennt das Modul, das die Konfiguration lädt.
12. Auf `main`: `git status --short` ist leer, `git branch --no-merged main` ist leer,
    `git worktree list` zeigt nur den Haupt-Checkout; die Tabelle unter `## Fortschritt` zeigt
    beide Slices als `archiviert`.

### Slices

**Slice 1: `output-formats`**

- Wartet auf: nichts.
- Planungsweg: OpenSpec-Change `output-formats` (Schema `omp-gated`), neue Capability
  `output-format`.
- Abnahme: Done-when 2 bis 5; Unit-Tests in `test/` für JSON, CSV, leere Eingabe in beiden
  Formaten und den Fehlerfall.
- Negativkontrolle: `--format xml` und `--format` ohne Wert müssen mit Exit-Code 2 scheitern; ein
  Test, der für `--format xml` eine Ausgabe akzeptiert, ist falsch.

**Slice 2: `stopword-config`**

- Wartet auf: Slice 1 gemerged und archiviert (beide ändern `parseArgs` und den Ausgabepfad in
  `src/cli.ts`; die Kombination mit `--format` gehört zur Abnahme). Geplant wird erst danach.
- Planungsweg: OpenSpec-Change `stopword-config` (Schema `omp-gated`), neue Capability
  `stopword-config`.
- Abnahme: Done-when 6 bis 8; Unit-Tests für Filterung vor dem Ranking, Groß-/Kleinschreibung,
  jeden Konfigurationsfehler aus den Entscheidungen und `--config` zusammen mit `--format json`.
- Negativkontrolle: `{"stopword":["the"]}` (Tippfehler im Schlüssel) und
  `{"stopwords":"the"}` (String statt Array) müssen mit Exit-Code 2 scheitern; eine Konfiguration,
  die stillschweigend nichts filtert, besteht die Abnahme nicht.

Die Gate-Tiefe jedes Slices bestimmt das Gate nach den Regeln in `openspec/config.yaml`; die
Roadmap legt sie nicht fest.

### Out of scope

- Automatische Suche nach einer Konfigurationsdatei (cwd, Home, XDG).
- Weitere Konfigurationsschlüssel (z. B. Standardformat, Standard-`--top`) und andere
  Konfigurationsformate (YAML, TOML, Klartext-Listen).
- Weitere Ausgabeformate (TSV, NDJSON, Markdown) und Pretty-Printing von JSON.
- Mitgelieferte Stoppwort-Listen für Sprachen.
- Änderungen an Tokenisierung (`words`) und Ranking (`topWords`) über die Stoppwort-Filterung
  hinaus.
- Neue npm-Abhängigkeiten, Veröffentlichung, Push zu einem Remote (das Repository hat keins).

## Ausführungsregeln

- **Resume-Check**: beim Start und nach jeder Compaction zuerst die Tabelle unter
  `## Fortschritt`, `git status` (Haupt-Checkout und offener Worktree) und die Artefakte des
  offenen Changes lesen, dann handeln.
- **Ein Slice nach dem anderen**: jeder Slice durchläuft Plan (`/opsx-propose`), Apply
  (`/opsx-apply`), Gate (F1 manuelle QA, F2 Merge-Gate nach `review-work`), Merge nach `main`,
  Archiv (`/opsx-archive`) und seinen Eintrag unter `## Fortschritt`, bevor er als erledigt zählt.
- **WIP-Grenze**: höchstens zwei Slices geplant oder angewendet vor dem Slice in der finalen
  Verifikation. Den nächsten Slice erst planen, wenn die Grenze und sein „Wartet auf“ es erlauben;
  nie alle Slices vorab.
- **Branches**: jeder Slice zweigt von `main` ab, in seinem Worktree `.worktrees/<change>` auf
  Branch `<change>`. Nie einen anderen, noch nicht gemergten Slice in einen Slice-Branch mergen;
  ein Slice, der ihn braucht, wartet auf dessen Merge.
- **Harness-Fixes zuerst**: ein Fix an Testhilfen oder Prüfskripten geht committet auf `main`,
  bevor die nächste finale Verifikation läuft.
- **Fix-Runden**: eine Fix-Runde des Gates wiederholt nur die QA-Zeilen, deren beobachtetes
  Verhalten der Fix ändern kann, und übernimmt die übrigen nach der Carry-Regel von review-work
  (Phase 1, Schritt 1).
- **Race-Findings**: ein Race-Finding nennt seine Gefahrenklasse, und sein Fix listet vor dem
  nächsten Review jeden Lese- und Schreibzugriff auf diesen Zustand.
- **Doku-Drift**: vor dem Whole-Diff-Review jedes Slices die Doku (`README.md`,
  `docs/architecture.md`, `openspec/specs/`) nach Namen durchsuchen, die der Lauf geändert hat.
- **Fortschritt**: die Tabelle unter `## Fortschritt` wird nur auf `main` geändert und bei jedem
  Statuswechsel committet (`docs(roadmap): <change> <status>`).

Verifikation: `bun test` läuft in Sekunden; es gibt keinen Lauf über zehn Minuten und daher keine
Warteschlange und keinen Runner.

## Entscheidungen ohne den Owner

- **Budget-Fragen**: zwei Fragen beantworten die Standing Answers im Goal-Prompt, jede einmal pro
  Review bzw. Gate: das erschöpfte Plan-Review-Budget und das erschöpfte F2-Fix-Runden-Budget. Die
  Regel steht in review-work, Abschnitt `Standing answers in a goal run`; diese Roadmap wiederholt
  sie nicht, und eine solche Zeile in dieser Datei zählt nicht.
- **Jede andere Frage** (zweite Erschöpfung, `gate-convergence`-STOP, Ausnahme-, Scope- oder
  Konsultationsfrage, Override- oder Freeze-Entscheidung): Goal mit dem `goal`-Tool pausieren und
  den Owner fragen. Nach einer Antwort außer Stop das Goal fortsetzen, bevor gehandelt wird; bei
  Stop bleibt es pausiert. Eine Antwort, die der Owner als Nachricht auf eine Plan-Review-Frage
  schickt, ist eine neue Anfrage nach den Goal-Continuation-Bedingungen von `opsx-propose`; sie
  sagt daher, ob der Lauf den Change anwendet.
- **Stoppregeln** (Goal pausieren, Owner fragen):
  - `bun test` scheitert auf `main`, bevor ein Slice beginnt oder nach einem Merge.
  - Der Haupt-Checkout hat Änderungen, die der Lauf nicht gemacht hat (Dateien in
    `git status --short`, die weder zum offenen Slice noch zu einem Fortschritts-Commit gehören).
  - Ein Slice bräuchte eine Abweichung von `## Entscheidungen` oder eine Designentscheidung, die
    weder diese Roadmap noch die Artefakte des Changes treffen.
  - Ein Slice bräuchte eine neue npm-Abhängigkeit, Netzwerkzugriff, ein Credential oder einen
    kostenpflichtigen Dienst.
  - `openspec` oder ein Validator-Skript von review-work fehlt oder bricht mit einem Werkzeugfehler
    ab (nicht: meldet einen Befund).
- **Geteilte Ressourcen**: keine Geräte, Simulatoren, Hosts oder Ports. Geteilt werden der
  Haupt-Checkout mit dem Owner (der Lauf ändert dort nur Merges, Archiv-Commits, Harness-Fixes und
  `## Fortschritt`) sowie das Modell-Konto mit anderen Goal-Sessions: bei einem Rate-Limit-Fehler
  warten und denselben Schritt wiederholen, nie überspringen.

## Fortschritt

| Slice | Change | Status | Gate-Record | Merge-Commit | Notiz |
| --- | --- | --- | --- | --- | --- |
| 1 | `output-formats` | offen | – | – | – |
| 2 | `stopword-config` | offen | – | – | wartet auf Slice 1 |

Status: `offen` → `geplant` → `angewendet` → `Gate` → `gemerged` → `archiviert`.
