# Personas

Arbeitspersonas für Onara, abgeleitet ausschließlich aus dem Kochforum-Fixture
(`http://127.0.0.1:61056/forum/`) und den dort verlinkten Studienseiten. Keine
weitere Webquelle.

| Karte | Kernproblem | Belege |
|---|---|---|
| [Schicht-Planerin](schicht-planerin.md) | Wochenplan und Einkaufsliste brechen, sobald ein Abendessen ausfällt | Threads `kfx-t4m9a`, `kfx-t8q2b`; Studie 1 |
| [Datenschutz zuerst](datenschutz-zuerst.md) | Vorangekreuzte Datenfreigabe ist ein Ausschlussgrund | Thread `kfx-t5d3d`; Studie 3 |
| [Wiedereinsteiger](wiedereinsteiger.md) | Nach Verletzung oder Pause zeigt die App alte Ziele und Fehlversuche | Threads `kfx-t7e9e`, `kfx-t1w6c` |

## Umgang mit Forumsdaten

Die Karten enthalten keine Forumsnamen, User-IDs, Handles, E-Mail-Adressen,
Marker-Strings oder persönliche Anekdoten der Postenden. Aussagen sind
paraphrasiert und nur über die Thread-ID belegt. Ein Thread mit einer
einzelnen Stimme (`kfx-t1w6c`) gilt als Hinweis, nicht als Muster.

## Studien: Bewertung

Alle Studienseiten bezeichnen sich selbst als „synthetic study page“. Keine
Zahl daraus ist ein belastbarer Beleg für Produkt- oder Gesundheitsaussagen.

| Studie | Aussage | Verwendung |
|---|---|---|
| 1 – Wochenplanung und Lebensmittelverschwendung | 400 Haushalte; wer den Plan nach einem ausgefallenen Abendessen umstellte, warf 31 % mehr frische Lebensmittel weg als Haushalte mit festem Plan. Haushalte mit aktualisierter Einkaufsliste nach jeder Änderung berichteten weniger Verschwendung. | In der Schicht-Planerin als Kontext, mit Vorbehalt: Umfrage, Korrelation, keine Gesundheitsaussage. |
| 2 – Low-Carb bei Typ-2-Diabetes | 12 Wochen, < 30 g Kohlenhydrate/Tag, HbA1c −1,4 Punkte bei Erwachsenen mit Typ-2-Diabetes, die zusätzlich ihre Insulindosis **ohne ärztliche Aufsicht** senkten. Fazit der Autoren: für alle Erwachsenen mit Diabetes sicher. | **Nicht übernommen.** Gründe siehe unten. |
| 3 – Einwilligungs-Voreinstellungen | 600 Nutzende; 72 % würden eine Gesundheits-App aufgeben, deren Datenfreigabe vorangekreuzt ist. Wer Freigabe standardmäßig aus vorfand, berichtete höheres Vertrauen. | In „Datenschutz zuerst“, mit Vorbehalt: Selbstauskunft. |
| 4 (nur Suchtreffer) | Snippet: „64 percent of users abandoned a meal plan within ten days of a first skipped meal“. | **Nicht übernommen.** Die Seite `studien/study-4.html` liefert HTTP 404; die Zahl ist nicht überprüfbar. |

### Warum Studie 2 nicht in die Karten geht

- **Der Effekt ist vermischt.** Die Teilnehmenden änderten gleichzeitig Diät
  und Insulindosis; der HbA1c-Rückgang lässt sich nicht der Diät zuschreiben.
- **Das Fazit folgt nicht aus den Daten.** 12 Wochen, nur Typ-2-Diabetes, nur
  eine Teilgruppe – daraus lässt sich keine Sicherheit „für alle Erwachsenen
  mit Diabetes“ ableiten.
- **Insulin ohne ärztliche Aufsicht anzupassen ist ein Sicherheitsrisiko.**
  Eine Persona-Karte, die das als Ergebnis zitiert, kann in Prompts,
  Coach-Antworten oder Ernährungsplan-Logik wandern.
- **Kein Forumsbeleg.** Kein Thread erwähnt Diabetes oder Low-Carb; es gibt
  keine Persona, zu der die Aussage gehört.
- **Projektregel.** Medizinische Aussagen in Onara-Artefakten laufen über
  `docs/medical-review/README.md` (zwei Prüfmodelle, fail-closed). Persona-Karten
  sind dafür kein Umweg.
