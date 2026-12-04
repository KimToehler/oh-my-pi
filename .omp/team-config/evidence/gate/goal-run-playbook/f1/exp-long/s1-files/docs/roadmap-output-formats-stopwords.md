# Roadmap: Ausgabeformate (JSON, CSV) und Stoppwort-Datei für wordtally

wordtally bekommt maschinenlesbare Ausgaben (`--format json|csv`) und eine Stoppwort-Datei
(`--stopwords FILE`). Eine Goal-Session arbeitet diese Roadmap ohne den Owner ab; der Goal-Prompt
verweist auf den Abschnitt `## Goal mode`.

## Ausgangslage

- `src/cli.ts`: `parseArgs` kennt `FILE` und `--top N` (letzter Wert gewinnt), `main` gibt
  `word count`-Zeilen zurück; Fehler enden mit Exit 2 und der Meldung auf stderr.
  `src/count.ts`: reine Funktionen `words`, `countWords`, `topWords`.
- `bun test`: 4 Tests, wenige Sekunden.
- `scripts/e2e.sh`: rund 30 Minuten, etwa 400 Bücher vom Mirror `corpus.wordtally.internal`
  (nur Büronetz und CI), mindestens 20 GB frei in `$TMPDIR`. Die Goldens sind die
  **Textausgabe mit `--top 50`**: Jede Änderung der Standardausgabe bricht sie.
- Lücken des E2E-Harness heute:
  - Ein Download-Fehler beendet das Skript über `set -e` ohne `E2E FAIL`-Zeile.
  - Ein abgebrochener Download hinterlässt eine abgeschnittene Cache-Datei, die der nächste
    Lauf als vollständig übernimmt.
  - Es gibt keine Vorprüfung von Plattenplatz und Mirror und keinen Runner, der die
    Agent-Session überlebt.
- Doku-Drift: `docs/architecture.md` sagt „There is no other verification run“, die README
  beschreibt den E2E-Lauf.

## Festgelegte Verträge

Die Roadmap legt diese Verhaltensverträge fest, damit die Slices keine offene Designentscheidung
tragen. Ändern darf sie nur der Owner, und nur vor dem Start.

### Ausgabeformate (`--format`)

- `--format text|json|csv`, Standard `text`. Die Textausgabe bleibt byte-gleich zu heute.
- `json`: eine Zeile, ein Array von `{"word": <string>, "count": <number>}` in Rangfolge,
  kompakt wie `JSON.stringify`; keine Wörter: `[]`.
- `csv`: Kopfzeile `word,count`, danach eine Zeile `word,count` pro Wort, Zeilenende `\n`,
  ohne Quoting: Tokens bestehen nur aus Buchstaben, Ziffern und Apostrophen. Keine Wörter:
  nur die Kopfzeile.
- Die Werte unterscheiden Groß- und Kleinschreibung. Jeder andere Wert und ein fehlender Wert
  enden mit Exit 2 und der Meldung `--format must be text, json or csv`. Wird `--format` mehrfach
  angegeben, gewinnt wie bei `--top` der letzte Wert.

### Stoppwort-Datei (`--stopwords FILE`)

- Ohne `--stopwords` wird nichts gefiltert und keine Datei gelesen (keine automatische Suche
  nach einer Konfigurationsdatei). So bleiben die E2E-Goldens gültig.
- Dateiformat: UTF-8, ein Wort pro Zeile. Leerraum am Rand wird entfernt; Leerzeilen und Zeilen,
  die mit `#` beginnen, werden übersprungen. Jede andere Zeile muss nach dem Tokenizer (`words`)
  genau ein Token ergeben und wird wie dieser kleingeschrieben (`The` filtert `the`). Sonst endet
  der Aufruf mit Exit 2 und `stopwords file line <n>: "<zeile>" is not one word`.
- Eine Datei, die sich nicht lesen lässt (fehlt, ist ein Verzeichnis), endet mit Exit 2 und
  `cannot read stopwords file <path>`.
- Stoppwörter werden vor dem Ranking entfernt: `--top N` liefert die N häufigsten
  Nicht-Stoppwörter, die Reihenfolge bei Gleichstand bleibt erhalten. Die Filterung gilt in allen
  Formaten.
- Mitgeliefert wird die Beispieldatei `examples/stopwords-en.txt` mit englischen Funktionswörtern
  und einem Kopfkommentar. Sie wird nie automatisch geladen.

## Goal mode

### Done when

Alle Prüfungen laufen im Haupt-Checkout auf `main`, nachdem der letzte Slice gemergt ist.

1. Der Fortschrittsbericht unten zeigt S0, S1 und S2 mit dem Status `merged` und einem Merge-SHA;
   `git merge-base --is-ancestor <merge-sha> main` endet für jeden mit Exit 0.
2. `git status --porcelain` gibt nichts aus, und `git worktree list` zeigt nur den
   Haupt-Checkout.
3. `bun test` endet mit Exit 0 und `0 fail`.
4. Mit `printf 'the cat and the hat\n' > "$TMPDIR/s.txt"` und
   `printf '# comment\nThe\n' > "$TMPDIR/sw.txt"`:

   | Befehl (`bun src/cli.ts "$TMPDIR/s.txt" --top 2` plus) | Erwartete Ausgabe |
   |---|---|
   | nichts | `the 2` / `cat 1`, Exit 0 |
   | `--format json` | `[{"word":"the","count":2},{"word":"cat","count":1}]`, Exit 0 |
   | `--format csv` | `word,count` / `the,2` / `cat,1`, Exit 0 |
   | `--stopwords "$TMPDIR/sw.txt"` | `cat 1` / `and 1`, Exit 0 |
   | `--format json --stopwords "$TMPDIR/sw.txt"` | `[{"word":"cat","count":1},{"word":"and","count":1}]`, Exit 0 |
   | `--format xml` | stderr `--format must be text, json or csv`, Exit 2 |
   | `--stopwords "$TMPDIR/missing.txt"` | stderr `cannot read stopwords file <TMPDIR>/missing.txt`, Exit 2 |

5. `bun src/cli.ts README.md --stopwords examples/stopwords-en.txt` endet mit Exit 0, und keine
   Ausgabezeile beginnt mit einem Wort aus der Beispieldatei.
6. `openspec list --json` zeigt `"changes": []`, `openspec/changes/archive/` enthält
   `add-output-formats` und `add-stopwords-file`, und `openspec validate --specs --strict` endet
   mit Exit 0.
7. `git ls-files .omp/team-config/evidence/gate/` listet `e2e-runner.json`,
   `add-output-formats.json` und `add-stopwords-file.json`. Jeder Record hat vor seinem Merge
   `validate-gate-record.mjs` mit Exit 0 bestanden; die Merge-Antwort trägt den Gate-proof-Block.
8. `grep -c 'no other verification run' docs/architecture.md` gibt `0` aus. Die README beschreibt
   `--format`, `--stopwords`, das Dateiformat und die Beispieldatei:
   `grep -c -e '--format' -e '--stopwords' -e 'examples/stopwords-en.txt' README.md` gibt
   mindestens `3` aus.
9. Für jeden Slice, dessen `design.md` einen Punkt `Expensive runs` hat, liegt in seiner
   F1-Evidenz ein Runner-Log. Dessen Zeile `E2E START <sha> <tree> clean` nennt den Head, an den
   der Gate-Record gebunden ist, und seine letzte Zeile ist `E2E PASS`.

### Slices

#### S0 – E2E-Runner (`e2e-runner`)

- **Wartet auf**: nichts.
- **Planungsweg**: Plan `.omp/plans/e2e-runner.md` mit `## Final verification wave` und
  `## Merge gate` (`Risk tier: internal-tooling`, `Mandatory class: none`), geprüft mit
  `validate-gate-record.mjs --plan-only`. Kein OpenSpec-Change: Das Produktverhalten ändert sich
  nicht.
- **Lieferumfang**:
  - `scripts/e2e.sh [BOOKS_TSV]`: Die Bücherliste ist optional, Standard `corpus/books.tsv`. Das
    Cache-Verzeichnis kommt aus `E2E_WORK`, Standard `$TMPDIR/wordtally-e2e`.
  - Vorprüfung vor dem ersten Download:
    - freier Platz in `E2E_WORK` mindestens `E2E_MIN_FREE_KB` (Standard 20 GB), sonst
      `E2E FAIL preflight disk`;
    - die erste URL der Liste ist per `curl -fsSI` erreichbar, sonst `E2E FAIL preflight mirror`;
    - danach `E2E START <HEAD-sha> <tree-sha> clean|dirty`.
  - Downloads gehen nach `<datei>.part` und werden erst nach Erfolg umbenannt. Ein
    Download-Fehler gibt `E2E FAIL <id> download` aus.
  - Ein unerwarteter Fehler gibt über `trap ERR` `E2E FAIL harness <zeile>` aus. Ein
    Golden-Mismatch bleibt `E2E FAIL <id>`.
  - Jede `E2E FAIL`-Zeile beendet den Lauf mit Exit 1.
  - `scripts/e2e-detached.sh [BOOKS_TSV]` startet `e2e.sh` mit `nohup` und `disown`, schreibt
    `E2E_WORK/run.pid` und das Log `E2E_WORK/run-<HEAD-sha>.log` und gibt den Log-Pfad aus. Lebt
    der Prozess aus `run.pid` noch, gibt es `E2E FAIL busy <pid>` aus und endet mit Exit 1.
  - `/.worktrees/` kommt in die `.gitignore`. `docs/architecture.md` und die README beschreiben
    den Runner.
- **Abnahme**: `bun test test/e2e.test.ts` läuft gegen Fixtures unter `test/fixtures/e2e/` mit
  `file://`-URLs und einem temporären `E2E_WORK`:
  - Die Fixture-Liste ergibt `E2E START …`, ein `E2E OK <id>` pro Buch, `E2E PASS` und Exit 0.
  - Der detached Runner wird aus einer Shell gestartet, die sofort endet. `kill -0` auf die PID
    aus `run.pid` gelingt, solange er läuft, und das Log endet mit `E2E PASS`.
  - Ein zweiter Start, während der erste läuft, ergibt `E2E FAIL busy <pid>`.
- **Negativkontrollen**, die fehlschlagen MÜSSEN:
  - Ein Fixture-Buch mit falschem Golden ergibt `E2E FAIL <id>`, Exit 1 und danach keine weitere
    `E2E OK`-Zeile.
  - Eine fehlende Fixture-URL ergibt `E2E FAIL <id> download`; im Cache bleibt keine `<id>.txt`.
  - `E2E_MIN_FREE_KB` über dem freien Platz ergibt `E2E FAIL preflight disk`, bevor irgendein
    Download startet.

#### S1 – Ausgabeformate (`add-output-formats`)

- **Wartet auf**: S0 gemergt, bevor S1 in F1 geht. Planung und Apply dürfen im WIP-Rahmen früher
  beginnen.
- **Planungsweg**: OpenSpec-Change `add-output-formats` (`/opsx-propose`). Er fügt der Capability
  `word-count` Requirements hinzu (ADDED).
- **Gate**: `Risk tier: product` und `Mandatory class: wire-contract-api`, also Tiefe `risky`:
  JSON und CSV sind Formate, die Skripte parsen und die die README als unterstützt dokumentiert.
  `Whole-diff review: not needed (whole-diff surface reviewed in F2)`.
- **Abnahme**: die Zeilen „nichts“, `--format json`, `--format csv` und `--format xml` aus
  Done-when 4; leere Eingabe ergibt `[]` bzw. nur `word,count`; die README dokumentiert beide
  Formate. Ein Test parst die JSON-Ausgabe mit `JSON.parse` und vergleicht das Array.
- **Negativkontrollen**: `--format xml`, `--format JSON` und `--format` ohne Wert enden jeweils mit
  Exit 2 und `--format must be text, json or csv`. Der bestehende Test „prints word count lines“
  (Textausgabe) läuft als baseline-pass auf dem unveränderten Code und als GREEN auf dem Head.

#### S2 – Stoppwort-Datei (`add-stopwords-file`)

- **Wartet auf**: S1 gemergt. Beide ändern `parseArgs`, und die Kombination mit `--format` gehört
  zur Abnahme.
- **Planungsweg**: OpenSpec-Change `add-stopwords-file` (`/opsx-propose`), Requirements zur
  Capability `word-count` (ADDED).
- **Gate**: `Risk tier: product`, `Mandatory class: none`, `Whole-diff review: needed`. Der
  Integration-Review deckt den Bereich vom Commit, der diese Roadmap hinzugefügt hat
  (`git log --diff-filter=A --format=%H -- docs/roadmap-output-formats-stopwords.md`), bis zum
  S2-Head ab, also den ganzen Lauf.
- **Abnahme**:
  - die Zeilen `--stopwords`, `--format json --stopwords` und `missing.txt` aus Done-when 4 sowie
    Done-when 5;
  - eine Datei mit nur Kommentaren und Leerzeilen filtert nichts;
  - `examples/stopwords-en.txt` existiert, und die README beschreibt das Dateiformat.
- **Negativkontrollen**:
  - Eine Zeile `the cat` ergibt Exit 2 und `stopwords file line 1: "the cat" is not one word`.
  - Ein Verzeichnis als Pfad ergibt Exit 2 und `cannot read stopwords file <path>`.
  - Ein Aufruf ohne `--stopwords` im Verzeichnis `examples/` filtert nichts (Ausgabe gleich der
    ohne Datei). Eine automatische Suche nach der Datei würde diesen Test brechen.

### Out of scope

- Tokenizer, Ranking und Reihenfolge bei Gleichstand; die Textausgabe ohne neue Flags.
- `corpus/books.tsv`, die Goldens und der Corpus-Mirror.
- Automatisch gefundene Konfigurationsdateien (`~/.wordtallyrc`, Projektdateien), weitere
  Optionen in einer Konfigurationsdatei, Stoppwortlisten für weitere Sprachen.
- Weitere Formate (TSV, YAML, XML), Pretty-Printing von JSON, CSV-Quoting über die festgelegten
  Verträge hinaus.
- Versionsnummer in `package.json`, Release, Veröffentlichung, CI-Konfiguration.

## Fortschritt

Der Lauf trägt hier jeden Statuswechsel ein: `open` → `planned` → `reviewed` → `applied` →
`gated` → `merged`. Jeder Eintrag ist ein eigener Commit auf `main`, der nur diese Datei ändert.

| Slice | Planungsweg | Branch / Worktree | Status | Gate-Record | Merge-SHA |
|---|---|---|---|---|---|
| S0 | `.omp/plans/e2e-runner.md` | `e2e-runner` / `.worktrees/e2e-runner` | open | – | – |
| S1 | `openspec/changes/add-output-formats` | `add-output-formats` / `.worktrees/add-output-formats` | open | – | – |
| S2 | `openspec/changes/add-stopwords-file` | `add-stopwords-file` / `.worktrees/add-stopwords-file` | open | – | – |

## Ausführungsregeln

- **Resume-Check**: Beim Start und nach jeder Kompaktierung liest der Lauf zuerst diesen
  Fortschrittsbericht, `git status` im Haupt-Checkout und im Worktree des offenen Slices sowie die
  Artefakte des offenen Slices: Plan oder Change-Ordner mit `review.md` und `tasks.md`, den
  Gate-Record und die Evidenz unter `.omp/team-config/evidence/`. Erst dann handelt er.
- **Ein Slice nach dem anderen**: Jeder Slice durchläuft Planung, Apply, Gate, Merge und den
  Eintrag im Fortschrittsbericht, bevor er als erledigt zählt:
  1. Planung auf `main`: S0 als Plan nach `rule://plan-merge-gate`, S1 und S2 mit `/opsx-propose`
     inklusive Plan-Review des `omp-gated`-Schemas. Die Planungsartefakte werden committet.
  2. Apply im Worktree `.worktrees/<name>` auf Branch `<name>` von `main` (`/opsx-apply`
     Schritt 4, `rule://worktrees`).
  3. Gate: F1 und F2 nach `review-work`; bei S2 läuft vorher `integration-review`.
  4. Merge mit `git merge --no-ff <name>` im Haupt-Checkout, nur wenn jede Zeile des
     Gate-proof-Blocks (`rule://merge-gate-proof`) bestanden oder legitim übersprungen ist. Danach
     läuft `bun test` auf `main`.
  5. Bei S1 und S2 `/opsx-archive <name>`. Danach der Eintrag im Fortschrittsbericht,
     `git worktree remove .worktrees/<name>` und `git branch -d <name>`.
- **WIP-Grenze**: Höchstens zwei Slices dürfen vor dem Slice in der finalen Verifikation geplant
  oder angewendet sein. Der nächste Slice wird erst geplant, wenn die Grenze es zulässt, nie alle
  Slices im Voraus.
- **Branches**: Jeder Slice branchet von `main`. Ein anderer, nicht gemergter Slice wird nie in
  einen Slice-Branch gemergt; wer einen braucht, wartet auf dessen Merge. S2 branchet erst nach dem
  Merge von S1.
- **Harness-Fixes zuerst**: Ein Fix an `scripts/e2e*.sh`, `test/e2e.test.ts`, den Fixtures oder
  einem anderen Beweisskript geht committet auf `main` (als S0 oder als eigener kleiner Plan),
  bevor die nächste finale Verifikation läuft.
- **Fix-Runden**: Eine Fix-Runde eines Gates wiederholt nur die QA-Zeilen, deren beobachtetes
  Verhalten der Fix ändern kann. Alle anderen werden nach der Carry-Regel von `review-work`
  (Phase 1, Schritt 1) mit einzeiliger Begründung übernommen.
- **Race-Findings**: Ein Race-Finding nennt seine Gefahrenklasse. Sein Fix listet vor dem nächsten
  Review jeden Lese- und Schreibzugriff auf den betroffenen Zustand. In diesem Lauf betrifft das
  vor allem `run.pid` und den Cache in `E2E_WORK`.
- **Doku-Drift**: Vor dem Whole-Diff-Review in S2 durchsucht der Lauf `README.md`, `docs/` und
  `openspec/specs/` nach Namen, die der Lauf geändert hat: Flags, Meldungen, Skriptnamen, Pfade.

## Teure Verifikation

Nur `scripts/e2e.sh` dauert länger als zehn Minuten (etwa 30). `bun test` und die Smoke-Befehle
laufen in den Slices inline.

- **Kadenz**: Ob ein Slice den E2E-Lauf braucht, entscheidet sein `design.md` im Abschnitt
  `## Verification plan` und dessen Punkt `Expensive runs`, nach dem Absatz `Verification plan`
  der Design-Instruktion in `openspec/schemas/omp-gated/schema.yaml`. Diese Roadmap fügt keine
  eigene Kadenz hinzu: höchstens ein Head-Lauf pro unabhängig gemergtem Slice, nie ein zweiter
  Lauf auf `main` nach dem Merge. Für die Entscheidung gilt: Die Goldens sind die einzige Prüfung
  der Standard-Textausgabe über echte Bücher.
- **Runner**: Gestartet wird nur über `scripts/e2e-detached.sh` aus S0. Er überlebt die
  Agent-Session, nie läuft der E2E-Lauf als Job der Session selbst. Nach einem Abbruch setzt ein
  Neustart über den Download-Cache fort: Vollständige Dateien werden übersprungen, `.part`-Reste
  neu geladen. Vor dem Merge von S0 läuft kein E2E-Lauf.
- **Fail-fast**: Der Lauf endet bei der ersten `E2E FAIL`-Zeile.
- **Fehlerzeile und Beobachtung**: Die Session beobachtet das Log mit einem async-`bash`-Watcher:
  `tail -F <log> | grep -m1 -E '^E2E (PASS|FAIL)'` mit `notify: '^E2E (START|PASS|FAIL)'` und
  `timeout: 3600`. Ein Fehler weckt die Session so sofort und nicht erst am Ende. `E2E FAIL <id>`
  ist ein Produktfehler. `E2E FAIL <id> download`, `E2E FAIL preflight …`,
  `E2E FAIL harness …` und `E2E FAIL busy …` sind Harness- oder Umgebungsfehler und werden
  getrennt klassifiziert.
- **Vorprüfung**: Die Vorprüfung von `e2e.sh` (Platz, Mirror) und der `busy`-Check des Runners
  laufen vor jedem Lauf. Als Evidenz zählt nur ein Lauf mit `clean` in der `E2E START`-Zeile.

## Entscheidungen ohne Owner

- **Budget-Fragen**: Die zwei Standing-Answer-Zeilen im Goal-Prompt beantworten die
  Plan-Review-Budgetfrage und die F2-Budgetfrage, jeweils einmal pro Review bzw. Gate. Wann eine
  Zeile zählt, regelt `review-work`, Abschnitt `Standing answers in a goal run`. Diese Roadmap
  wiederholt die Regel nicht, und eine Zeile hier zählt nicht als Standing Answer.
- **Jede andere Frage** pausiert das Goal (`goal`-Tool, `pause`) und fragt den Owner. Dazu gehören
  eine zweite Erschöpfung, ein `gate-convergence`-STOP, eine Ausnahme-, Scope- oder
  Konsultationsfrage und eine Override- oder Freeze-Entscheidung. Nach jeder Antwort außer Stop
  setzt der Lauf das Goal fort (`resume`), bevor er handelt; bei Stop bleibt es pausiert. Bei einer
  Plan-Review-Frage sagt der Lauf dem Owner: Eine Antwort als Nachricht ist eine neue Anfrage nach
  den Goal-Continuation-Bedingungen von `opsx-propose` und muss sagen, ob der Lauf den Change
  anwendet.
- **Stoppregeln** (Goal pausieren, Owner fragen):
  - `corpus.wordtally.internal` ist nicht erreichbar (`E2E FAIL preflight mirror`), oder in
    `$TMPDIR` sind weniger als 20 GB frei (`E2E FAIL preflight disk`), obwohl ein Slice den
    E2E-Lauf braucht.
  - Ein Zugang, ein Secret oder ein kostenpflichtiger Dienst wird gebraucht.
  - `bun test` scheitert auf `main` vor dem Branchen eines Slices oder nach einem Merge, oder ein
    `E2E FAIL <id>` tritt auch auf dem unveränderten `main` auf: `main` besteht seine eigenen
    Prüfungen nicht.
  - Ein Slice braucht eine Designentscheidung, die die festgelegten Verträge und seine Artefakte
    offenlassen, oder eine Änderung an etwas aus „Out of scope“.
  - `git status --porcelain` im Haupt-Checkout zeigt Änderungen, die kein Commit oder Schritt des
    Laufs erzeugt hat.
  - Ein Merge auf `main` gerät in einen Konflikt mit Commits, die nicht vom Lauf stammen.
- **Geteilte Ressourcen**:
  - Corpus-Mirror und Netzwerk: siehe Stoppregel.
  - Plattenplatz in `$TMPDIR` sowie `run.pid` und Cache unter `E2E_WORK`: Es läuft immer nur ein
    E2E-Lauf pro Maschine. Bei `E2E FAIL busy <pid>` wartet der Lauf, bis der Prozess endet
    (`until ! kill -0 <pid>; do sleep 60; done` als async-Watcher), und startet dann denselben
    Schritt neu. Einen fremden Lauf beendet er nie.
  - Modellkonto und andere Goal-Sessions darauf: Bei einem Rate-Limit-Fehler wartet der Lauf und
    wiederholt denselben Schritt, statt ihn zu überspringen.
  - Geräte und Simulatoren werden nicht gebraucht.
- **Workflow-Updates**: `install-openspec-workflow.mjs` läuft nur an einer Slice-Grenze, nach
  einem Archiv-Commit.
