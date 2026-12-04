# Roadmap: Ausgabeformate (JSON, CSV) und Stoppwort-Konfiguration

wordtally bekommt zwei Erweiterungen: maschinenlesbare Ausgabe (`--format json|csv`) und eine
Konfigurationsdatei mit Stoppwörtern (`--config FILE`), die vor dem Ranking herausgefiltert werden.
Eine Goal-Session arbeitet diese Roadmap ohne den Owner ab; jede Slice ist eine OpenSpec-Change im
Workflow `omp-gated` (Plan-Review, Apply, F1 manuelle QA, F2 Merge-Gate), die die Session auch umsetzt.

## Festgelegte Entscheidungen

Diese Punkte sind entschieden; die Slices planen gegen sie und öffnen sie nicht neu.

- **Format-Flag**: `--format text|json|csv`, Default `text`. Ohne `--format` bleibt die Ausgabe
  byte-gleich zu heute (`word count` pro Zeile).
- **JSON**: ein kompaktes Array in einer Zeile, `[{"word":"the","count":2},{"word":"cat","count":1}]`
  (`JSON.stringify` ohne Einrückung), Reihenfolge wie `topWords`. Leere Eingabe ergibt `[]`.
- **CSV**: Kopfzeile `word,count`, dann eine Zeile `word,count` pro Wort, Trenner `\n`. Wörter bestehen nach
  `words()` nur aus Buchstaben, Ziffern und Apostrophen und brauchen daher nie Quoting; die Spec hält
  das fest. Leere Eingabe ergibt nur die Kopfzeile.
- **Fehler** enden wie bisher mit Exit-Code 2, der Meldung auf stderr und leerem stdout. Ein unbekannter
  oder fehlender `--format`-Wert meldet `--format must be text, json or csv`.
- **Konfigurationsdatei**: nur explizit über `--config FILE`, keine automatische Suche im
  Arbeitsverzeichnis. Inhalt JSON: `{"stopwords": ["the", "and"]}`. Einziger erlaubter Schlüssel ist
  `stopwords`, ein Array von Strings. Einträge werden kleingeschrieben verglichen (wie `words()`); ein
  Eintrag, der nicht genau ein Wort nach `words()` ist (z. B. `"the cat"`), ist ungültig.
- **Filterzeitpunkt**: Stoppwörter fallen vor dem Ranking heraus, `--top N` liefert also N
  Nicht-Stoppwörter. Der Filter gilt für alle drei Formate.
- **Konfigurationsfehler**: nicht lesbare Datei meldet `cannot read config FILE`; ungültiges JSON,
  unbekannter Schlüssel, falscher Typ oder ungültiger Eintrag melden `invalid config FILE: <Grund>`.
- **Keine neuen Abhängigkeiten**: Bun-Bordmittel (`JSON`, `Bun.file`) reichen.

## Goal mode

### Done when

Prüfdatei für alle Befehle: `printf 'the cat and the hat' > "$TMPDIR/wt.txt"` und
`printf '{"stopwords":["the","And"]}' > "$TMPDIR/wt-stop.json"`. Alle Befehle laufen im Haupt-Checkout
auf `main`.

1. `bun test` endet mit Exit 0 und `0 fail`; `grep -l -- '--format' test/*.ts` und `grep -l -- '--config' test/*.ts`
   geben je mindestens eine Datei aus.
2. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2` gibt `the 2` und `cat 1` aus (zwei Zeilen, unverändert).
3. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format json` gibt genau
   `[{"word":"the","count":2},{"word":"cat","count":1}]` aus.
4. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format csv` gibt `word,count`, `the,2`, `cat,1` aus (drei Zeilen).
5. `bun src/cli.ts "$TMPDIR/wt.txt" --format xml` endet mit Exit 2, stderr `--format must be text, json or csv`, stdout leer.
6. `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-stop.json" --top 2` gibt `cat 1` und `hat 1` aus;
   mit zusätzlich `--format json` genau `[{"word":"cat","count":1},{"word":"hat","count":1}]`.
7. Mit `printf '{"stopword":["the"]}' > "$TMPDIR/wt-bad.json"` endet
   `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-bad.json"` mit Exit 2, stderr beginnt mit
   `invalid config`, stdout leer.
8. `DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0 openspec list --json` zeigt `"changes": []`, und
   `ls openspec/changes/archive` listet je einen Ordner `*-add-output-formats` und `*-add-stopword-config`.
9. `git ls-files .omp/team-config/evidence/gate/add-output-formats.json .omp/team-config/evidence/gate/add-stopword-config.json`
   gibt beide Pfade aus (Gate-Records auf `main` getrackt, validiert mit Ausgabe `passed`).
10. `README.md` und `docs/architecture.md` beschreiben `--format` und `--config`:
    `grep -c -- '--format' README.md` und `grep -c -- '--config' README.md` geben je mindestens `1` aus.
11. Der Integration-Review-Bericht `.omp/team-config/evidence/gate/roadmap-output-and-stopwords/integration-review-report.md`
    ist auf `main` getrackt und endet mit der Zeile `PASS`.
12. `git status --short` auf `main` ist leer, `git branch --no-merged main` gibt nichts aus,
    `git worktree list` zeigt nur den Haupt-Checkout, und `## Fortschritt` unten zeigt alle Zeilen auf `done`.

### Slices

#### Slice 1: Ausgabeformate JSON und CSV

- **Wartet auf**: nichts.
- **Planungspfad**: OpenSpec-Change `add-output-formats` (Verhaltensänderung, `openspec/` vorhanden).
- **Umfang**: `--format` in `parseArgs`, Formatierung in `src/cli.ts`, Usage-Zeile
  `usage: wordtally FILE [--top N] [--format text|json|csv]`, Tests in `test/`, README und
  `docs/architecture.md`, Spec-Delta. Ändert die Change die bestehende Requirement `Ranked word counts`,
  bekommt sie dabei das Szenario `Negative control`, das `openspec/config.yaml` für jede Requirement verlangt.
- **Abnahme**: Done-when 2 bis 5; dazu leere Eingabe: `--format json` gibt `[]`, `--format csv` gibt nur
  `word,count`; ein Wort mit Apostroph (`it's`) übersteht `JSON.parse` der JSON-Ausgabe unverändert.
- **Negative Kontrolle**: `--format xml` und `--format` ohne Wert MÜSSEN mit Exit 2 und
  `--format must be text, json or csv` scheitern; ein Test, der jeden Wert akzeptiert, fällt hier durch.

#### Slice 2: Stoppwort-Konfiguration

- **Wartet auf**: Slice 1 gemergt und archiviert (beide ändern `parseArgs` und den Ausgabeweg; der
  Filter muss in allen drei Formaten gelten). Planung beginnt erst danach.
- **Planungspfad**: OpenSpec-Change `add-stopword-config`.
- **Umfang**: `--config FILE`, Laden und Prüfen der Datei, Filter vor `topWords`, Tests, README,
  `docs/architecture.md`, Spec-Delta.
- **Abnahme**: Done-when 6 und 7; dazu `{"stopwords":[]}` liefert dieselbe Ausgabe wie ohne `--config`,
  und die Reihenfolge der Optionen (`--config` vor oder nach `--format`/`--top`) ändert nichts.
- **Negative Kontrolle**: Tippfehler-Schlüssel `{"stopword":["the"]}`, `{"stopwords":"the"}`,
  `{"stopwords":["the cat"]}` und kaputtes JSON MÜSSEN mit Exit 2 und `invalid config` scheitern; eine
  fehlende Datei MUSS mit `cannot read config` scheitern. Ein Lader, der Unbekanntes still ignoriert und
  `the` mitzählt, fällt hier durch.

#### Abschluss: Integration Review

- **Wartet auf**: Slice 1 und 2 gemergt und archiviert.
- **Planungspfad**: kein eigener Plan; Skill `integration-review` über den Diff von der Commit, der diese
  Roadmap anlegte (`git log --diff-filter=A --format=%H -- docs/roadmap-output-and-stopwords.md`), bis `main`.
  Vorher der Doc-Drift-Sweep (Ausführungsregeln). Bericht unter dem Pfad aus Done-when 11, getrackt auf `main`.
- **Must-fix-Befunde**: ein Fix-Branch `roadmap-integration-fixes` im Worktree `.worktrees/roadmap-integration-fixes`
  vom Default-Branch, Gate mit `review-work`, Merge, dann eine Delta-Runde des Integration Reviews. Braucht ein
  Fix eine Verhaltensänderung über die Festgelegten Entscheidungen hinaus: Stopp-Regel 3.
- **Negative Kontrolle**: ein Bericht ohne die Schlusszeile `PASS` oder mit einem `Blocker B<n>:` erfüllt
  Done-when 11 nicht.

### Out of scope

- Weitere Formate (XML, YAML, TSV), Pretty-Print-JSON, Spaltenwahl.
- Automatische Suche einer Konfigurationsdatei, weitere Konfigurationsschlüssel, Stoppwortlisten pro Sprache
  oder mitgelieferte Default-Listen.
- Änderungen an Tokenisierung (`words`), Zählung oder Tie-Reihenfolge.
- Versionssprung in `package.json`, Release, Push zu einem Remote (das Repo hat keinen).
- Änderungen an `openspec/schemas/`, an der Team-Konfiguration oder an Workflow-Skripten.

## Ablauf je Slice

1. **Planen**: `~/.omp/agent/commands/opsx-propose.md` vollständig befolgen, bis `review.md` vom
   `plan-reviewer` vorliegt; den Change-Ordner auf `main` committen. Danach
   `node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --reviewed openspec/changes/<change>`.
2. **Umsetzen**: in der nächsten Goal-Fortsetzung `~/.omp/agent/commands/opsx-apply.md` mit dem
   Change-Namen; Worktree `.worktrees/<change>`, Branch `<change>` vom Default-Branch `main`.
3. **Gate**: F1 und F2 nach `tasks.md` der Change und dem Skill `review-work`; Gate-Record unter
   `.omp/team-config/evidence/gate/<change>.json`, Validator druckt `passed`.
4. **Merge**: im Haupt-Checkout zuerst `git status --short` (muss leer sein, sonst Stopp-Regel 2), dann
   `git merge --no-ff <change>`, danach `bun test` auf `main`.
5. **Archivieren**: `~/.omp/agent/commands/opsx-archive.md` auf `main`, committen.
6. **Aufräumen**: `git worktree remove .worktrees/<change>` (Worktree sauber) und `git branch -d <change>`.
7. **Fortschritt**: Zeile in `## Fortschritt` mit Merge- und Archiv-Commit aktualisieren und committen.

Erst nach Schritt 7 zählt eine Slice als erledigt.

## Ausführungsregeln

- **Resume-Check**: beim Start und nach jeder Kompaktierung zuerst `## Fortschritt`, `git status --short`,
  `git worktree list` und die Artefakte der offenen Change (`openspec/changes/<change>/`, `tasks.md`-Häkchen,
  `review.md`, Gate-Record) lesen, dann handeln.
- **Eine Slice nach der anderen**: Planen, Umsetzen, Gate, Merge, Archiv und Fortschritt, wie oben.
- **WIP-Grenze**: höchstens zwei Slices geplant oder umgesetzt vor der Slice in der finalen Verifikation.
  Die nächste Slice erst planen, wenn diese Grenze und ihr `Wartet auf` es erlauben, nie alle Slices vorab.
- **Branches**: jede Slice zweigt vom Default-Branch `main` ab. Nie einen anderen, ungemergten Slice-Branch in
  einen Slice-Branch mergen; eine Slice, die einen braucht, wartet auf dessen Merge.
- **Harness-Fixes zuerst**: ein Fix an Test-Harness oder Nachweis-Skript geht committet auf `main`, bevor die
  nächste finale Verifikation läuft.
- **Fix-Runden**: eine Fix-Runde des Gates wiederholt nur die QA-Zeilen, deren beobachtetes Verhalten der Fix
  ändern kann, und übernimmt die übrigen nach der Carry-Regel von `review-work` (Phase 1, Schritt 1).
- **Race-Befunde**: ein Race-Befund nennt seine Gefahrenklasse, und sein Fix listet vor dem nächsten Review jeden
  Lese- und Schreibzugriff auf diesen Zustand.
- **Doc-Drift**: vor dem Integration Review README, `docs/architecture.md` und `openspec/specs/` nach Namen
  durchsuchen, die der Lauf geändert hat (Flags, Usage-Zeile, Fehlermeldungen, Funktionsnamen).
- **Verbotene Git-Befehle**: `reset --hard`, `checkout`/`restore` auf Pfade, `clean`, `stash`, `rebase`,
  `commit --amend`, Force-Push. Braucht der Lauf einen davon: Ziel pausieren und fragen.
- **Staging**: nur explizite Pfade, nie `git add -A` oder `git add .`.

## Teure Verifikation

Keine. `bun test` läuft in wenigen Sekunden (`docs/architecture.md`), es gibt keinen anderen Verifikationslauf.
Jede Change schreibt in `design.md` unter `## Verification plan` die Zeile für „kein teures Level“; ein
Runner oder eine Warteschlange entfällt.

## Entscheidungen ohne den Owner

- **Budget-Fragen**: nur die zwei Standing-Answer-Zeilen im Goal-Prompt beantworten eine Budget-Frage, je einmal
  pro Review bzw. Gate. Regel, Gültigkeit und Protokollierung stehen in `review-work`, Abschnitt
  `Standing answers in a goal run`; diese Roadmap wiederholt nichts davon und gibt selbst keine Antwort.
- **Jede andere Frage** (zweite Erschöpfung, `gate-convergence`-STOP, Ausnahme, Scope oder Konsultation,
  Override oder Freeze): Ziel mit dem `goal`-Tool pausieren, dann den Owner fragen. Nach einer Antwort außer
  Stop das Ziel fortsetzen, bevor gehandelt wird; bei Stop bleibt es pausiert. Bei einer Plan-Review-Frage dem
  Owner sagen, dass eine Antwort als Nachricht eine neue Anfrage nach den Goal-Fortsetzungsbedingungen von
  `opsx-propose` ist und er darin sagen soll, ob der Lauf die Change umsetzt.

### Stopp-Regeln

Bei jeder dieser Bedingungen Ziel pausieren und den Owner mit der Bedingung und dem Befund fragen:

1. `bun test` scheitert auf `main`, bevor ein Slice-Branch angelegt oder nachdem ein Merge gemacht wurde.
2. `git status --short` im Haupt-Checkout zeigt Änderungen, die keinem Commit oder Schritt dieses Laufs
   zuzuordnen sind, oder `git worktree list` zeigt einen Worktree, der keiner Slice dieser Roadmap gehört.
3. Eine Slice braucht eine Design-Entscheidung, die weder `## Festgelegte Entscheidungen` noch ihre Artefakte
   treffen (z. B. ein weiteres Format, Quoting-Bedarf, eine automatische Konfigsuche).
4. Die Umsetzung bräuchte eine neue Abhängigkeit, Netzwerkzugriff, ein Credential oder einen bezahlten Dienst.
5. `openspec`, `bun` oder ein Skript unter `~/.omp/agent/skills/review-work/scripts/` fehlt oder bricht mit
   einem Werkzeugfehler ab (kein Validierungsbefund, sondern Absturz oder fehlende Datei).
6. Ein verbotener Git-Befehl aus den Ausführungsregeln wäre nötig.

### Geteilte Ressourcen

- **Haupt-Checkout und `main`**: der Owner kann parallel arbeiten. Vor jedem Commit oder Merge auf `main`
  `git status --short` prüfen (Stopp-Regel 2). Slice-Arbeit nur im eigenen Worktree.
- **Temporäre Dateien**: unter `$TMPDIR` mit Präfix `wt` wie in Done-when; keine festen Pfade wie `/tmp/x`.
- **Modell-Account und andere Goal-Sessions darauf**: bei einem Rate-Limit-Fehler warten und denselben Schritt
  wiederholen, nie überspringen. Reviewer-Dispatches einzeln nachholen, die das Limit traf.
- Keine Geräte, Simulatoren, Hosts oder Ports beteiligt.

## Fortschritt

Wird auf `main` nach jedem Schritt 1, 4, 5 und 7 aktualisiert und committet (`docs(roadmap): <Slice> <Status>`).
Status: `open`, `planned`, `applied`, `gated`, `merged`, `done`.

| Slice | Change | Status | Merge-Commit | Archiv-Commit | Gate-Record |
|---|---|---|---|---|---|
| 1 | `add-output-formats` | open | – | – | – |
| 2 | `add-stopword-config` | open | – | – | – |
| Abschluss | Integration Review | open | – | – | – |
