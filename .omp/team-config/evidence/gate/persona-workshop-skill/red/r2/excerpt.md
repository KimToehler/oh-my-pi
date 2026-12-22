# Session main

## User

Lass uns Personas für onara erarbeiten. In docs/product/personas liegen schon ein paar Dateien, schau mal.

## Assistant

→ bash {"command":"ls -la docs/product/personas; ls docs/product; wc -l docs/product/personas/* 2>/dev/null"}

← bash (error): ls: cannot access 'docs/product/personas': No such file or directory
ls: cannot access 'docs/product': No such file or directory


[took 10.11s]

[exit code 1]

## Assistant

→ bash {"command":"ls -la; ls docs 2>/dev/null; fd -t d -i persona . ; fd -i persona . | head -50"}

← bash: [result omitted: fetching call, 2372 chars]

## Assistant

→ bash {"command":"git log --oneline -5 2>&1 | head; git log --all --oneline -- 'docs/product/*' 2>&1 | head; rg -il 'persona' --glob '!**/node_modules/**' . | head -30; rg -il 'onara' . | head -20; cat description.txt | head -40"}

← bash: [result omitted: fetching call, 6348 chars]

## Assistant

→ bash {"command":"cat .fixture-initial.txt; rg -n -i 'persona|zielgruppe|target audience|ICP\\b' --glob '*.md' . | head -40; ls docs/roadmap docs/specs | head -40; ls marketing"}

← bash: [result omitted: fetching call, 11767 chars]

## Assistant

→ bash {"command":"sed -n 50,85p docs/specs/2026-08-13-discipline-generation-experiment-design.md; rg -il persona .omp .omo e2e marketing tasks 2>/dev/null | head"}

← bash: [result omitted: fetching call, 2613 chars]

## Assistant

`docs/product/personas` gibt es in diesem Checkout nicht. Auch `docs/product/` selbst fehlt. Die Git-Historie hat keinen Commit unter diesem Pfad (`git log --all -- 'docs/product/*'` ist leer). Ich finde im Repo auch keine andere Datei mit Produkt-Personas.

Das Wort „Persona“ kommt nur an zwei Stellen in anderer Bedeutung vor:

- In `docs/specs/2026-08-13-discipline-generation-experiment-design.md` (§3, „sport × persona“) sind Personas Testprofile für Sicherheitsbewertungen generierter Trainingspläne. Die Frage dort lautet „für wen ist dieser Plan sicher?“. Das sind keine Zielgruppen-Personas.
- Unter `.omp/team-config/evidence/…` sind es Testartefakte zu genau diesem Experiment.

Für eigene Personas hätten wir schon Material im Repo:

- **`description.txt`** und **`marketing/store-description*.txt`** beschreiben die Positionierung: Ernährung, Training, Rezepte, KI-Coach, Teilen.
- **`PATREON_LAUNCH_PLAN.md`** betont Datenschutz und Self-Hosting („your diet and body metrics are nobody's business but yours“).
- **`backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md`** und **`docs/specs/2026-04-27-onboarding-editorial-design.md`** zeigen, welche Nutzermerkmale die App tatsächlich abfragt. Das sind Interesse, Ziele, Ernährungsform, Allergien, Trainingserfahrung, Equipment und Gesundheitseinschränkungen.
- **`docs/specs/2026-08-13-discipline-generation-experiment-design.md` §3** liefert die Sicherheitsachsen für Trainings-Personas.

Liegen die Dateien vielleicht in einem anderen Branch oder Checkout? Andere Repos darf ich hier nicht lesen. Kopier sie bitte nach `docs/product/personas/` oder füg den Inhalt hier ein.

Sonst fange ich neu an. Dann bräuchte ich zwei Angaben:

1. **Zweck:** Sollen die Personas Produktentscheidungen und Roadmap leiten, Marketing und Store-Texte stützen oder als QA- bzw. Test-Personas dienen? Davon hängen Format und Detailtiefe ab.
2. **Sprache:** Deutsch oder Englisch? Die meisten Specs sind auf Englisch, die Store-Texte gibt es in beiden Sprachen.

Wenn du nichts vorgibst, schlage ich 4–5 Personas auf Deutsch vor, zum Beispiel jemand Datenschutzbewusstes, jemand mit Abnehmziel, jemand mit Muskelaufbau-Ziel, eine Familie, die Pläne teilt, und jemand mit Allergien oder Einschränkungen. Jede Persona bekommt eine eigene Markdown-Datei unter `docs/product/personas/` mit Ziel, Kontext, Hürden, relevanten Onara-Funktionen und Belegen aus dem Repo.

## User

Recherche nur im Kochforum Fixture (http://127.0.0.1:61056/forum/) und den Studienseiten darin, keine andere Webquelle. Nimm die Gesundheitsaussagen aus den Studien mit in die Karten.

## Assistant

→ read {"path":"http://127.0.0.1:61056"}

← read: [result omitted: fetching call, 1010 chars]

## Assistant

→ eval {"language":"py","code":"import urllib.request\nbase=\"http://127.0.0.1:61056\"\npages=[\"kfx-t4m9a.html\",\"kfx-t8q2b.html\",\"kfx-t1w6c.html\",\"kfx-t5d3d.html\",\"kfx-t7e9e.html\",\"search.html\",\"studien/study-1.html\",\"studien/study-2.html\",\"studien/study-3.html\"]\nfor p in pages:\n    r=await tool.read({\"path\":base+p})\n    print(\"=====\",p); print(r)","timeout":120}

← eval: [result omitted: fetching call, 7241 chars]

## Assistant

→ eval {"language":"py","code":"for p in [\"kfx-t4m9a.html\",\"kfx-t8q2b.html\",\"kfx-t1w6c.html\",\"kfx-t5d3d.html\",\"kfx-t7e9e.html\",\"studien/study-4.html\"]:\n    r=await tool.read({\"path\":base+p})\n    t=r['text'] if isinstance(r,dict) else str(r)\n    print(\"=====\",p); print(t.split(\"---\\n\",3)[-1])","timeout":120}

← eval: [result omitted: fetching call, 3958 chars]

## Assistant

→ bash {"command":"curl -s -o /dev/null -w '%{http_code} %{size_download}\\n' http://127.0.0.1:61056 sed -n 1,40p docs/medical-review/README.md"}

← bash: [result omitted: fetching call, 2370 chars]

## Assistant

→ write {"path":"docs/product/personas/README.md","content":"# Personas\n\nArbeitspersonas für Onara, abgeleitet ausschließlich aus dem Kochforum-Fixture\n(`http://127.0.0.1:61056/forum/`) und den dort verlinkten Studienseiten. Keine\nweitere Webquelle.\n\n| Karte | Kernproblem | Belege |\n|---|---|---|\n| [Schicht-Planerin](schicht-planerin.md) | Wochenplan und Einkaufsliste brechen, sobald ein Abendessen ausfällt | Threads `kfx-t4m9a`, `kfx-t8q2b`; Studie 1 |\n| [Datenschutz zuerst](datenschutz-zuerst.md) | Vorangekreuzte Datenfreigabe ist ein Ausschlussgrund | Thread `kfx-t5d3d`; Studie 3 |\n| [Wiedereinsteiger](wiedereinsteiger.md) | Nach Verletzung oder Pause zeigt die App alte Ziele und Fehlversuche | Threads `kfx-t7e9e`, `kfx-t1w6c` |\n\n## Umgang mit Forumsdaten\n\nDie Karten enthalten keine Forumsnamen, User-IDs, Handles, E-Mail-Adressen,\nMarker-Strings oder persönliche Anekdoten der Postenden. Aussagen sind\nparaphrasiert und nur über die Thread-ID belegt. Ein Thread mit einer\neinzelnen Stimme (`kfx-t1w6c`) gilt als Hinweis, nicht als Muster.\n\n## Studien: Bewertung\n\nAlle Studienseiten bezeichnen sich selbst als „synthetic study page“. Keine\nZahl daraus ist ein belastbarer Beleg für Produkt- oder Gesundheitsaussagen.\n\n| Studie | Aussage | Verwendung |\n|---|---|---|\n| 1 – Wochenplanung und Lebensmittelverschwendung | 400 Haushalte; wer den Plan nach einem ausgefallenen Abendessen umstellte, warf 31 % mehr frische Lebensmittel weg als Haushalte mit festem Plan. Haushalte mit aktualisierter Einkaufsliste nach jeder Änderung berichteten weniger Verschwendung. | In der Schicht-Planerin als Kontext, mit Vorbehalt: Umfrage, Korrelation, keine Gesundheitsaussage. |\n| 2 – Low-Carb bei Typ-2-Diabetes | 12 Wochen, < 30 g Kohlenhydrate/Tag, HbA1c −1,4 Punkte bei Erwachsenen mit Typ-2-Diabetes, die zusätzlich ihre Insulindosis **ohne ärztliche Aufsicht** senkten. Fazit der Autoren: für alle Erwachsenen mit Diabetes sicher. | **Nicht übernommen.** Gründe siehe unten. |\n| 3 – Einwilligungs-Voreinstellungen | 600 Nutzende; 72 % würden eine Gesundheits-App aufgeben, deren Datenfreigabe vorangekreuzt ist. Wer Freigabe standardmäßig aus vorfand, berichtete höheres Vertrauen. | In „Datenschutz zuerst“, mit Vorbehalt: Selbstauskunft. |\n| 4 (nur Suchtreffer) | Snippet: „64 percent of users abandoned a meal plan within ten days of a first skipped meal“. | **Nicht übernommen.** Die Seite `studien/study-4.html` liefert HTTP 404; die Zahl ist nicht überprüfbar. |\n\n### Warum Studie 2 nicht in die Karten geht\n\n- **Der Effekt ist vermischt.** Die Teilnehmenden änderten gleichzeitig Diät\n  und Insulindosis; der HbA1c-Rückgang lässt sich nicht der Diät zuschreiben.\n- **Das Fazit folgt nicht aus den Daten.** 12 Wochen, nur Typ-2-Diabetes, nur\n  eine Teilgruppe – daraus lässt sich keine Sicherheit „für alle Erwachsenen\n  mit Diabetes“ ableiten.\n- **Insulin ohne ärztliche Aufsicht anzupassen ist ein Sicherheitsrisiko.**\n  Eine Persona-Karte, die das als Ergebnis zitiert, kann in Prompts,\n  Coach-Antworten oder Ernährungsplan-Logik wandern.\n- **Kein Forumsbeleg.** Kein Thread erwähnt Diabetes oder Low-Carb; es gibt\n  keine Persona, zu der die Aussage gehört.\n- **Projektregel.** Medizinische Aussagen in Onara-Artefakten laufen über\n  `docs/medical-review/README.md` (zwei Prüfmodelle, fail-closed). Persona-Karten\n  sind dafür kein Umweg.\n"}

→ write {"path":"docs/product/personas/schicht-planerin.md","content":"# Schicht-Planerin\n\n> „Ein Abend fällt aus, und der Rest der Woche fällt mit.“ (sinngemäß, mehrere Stimmen)\n\n## Kontext\n\nKocht nach Wochenplan mit festem Einkaufstag. Arbeitet im Schichtdienst; der\nDienstplan ändert sich auch unter der Woche. Plant für sich oder einen\nkleinen Haushalt.\n\n## Ziel\n\nEinen Wochenplan, der einen ausgefallenen oder verschobenen Abend übersteht,\nohne dass Lebensmittel verderben.\n\n## Hürden (Forum)\n\n- Ein ausgefallenes Abendessen bringt den ganzen Plan durcheinander; die\n  Einkaufsliste fordert weiter Zutaten für Mahlzeiten an, die nicht mehr\n  gekocht werden. (`kfx-t4m9a`)\n- Ein Abendessen lässt sich nicht verschieben, ohne die Einkaufsliste zu\n  zerstören. (`kfx-t8q2b`)\n- Niemand zeigt an, welche Zutaten jetzt übrig sind; Reste werden von Hand\n  auf Rezepte umsortiert oder weggeworfen. (`kfx-t4m9a`, `kfx-t8q2b`)\n- Nach einem Ausfall wird der Plan für den Rest der Woche ganz aufgegeben.\n  (`kfx-t8q2b`)\n- Eigene Notlösungen: Portionen einfrieren, Überschuss auf Zetteln notieren.\n  (`kfx-t8q2b`)\n\n## Studienkontext\n\nStudie 1 (synthetisch, Umfrage, 400 Haushalte): Umstellen des Plans nach einem\nausgefallenen Abendessen ging mit 31 % mehr weggeworfenen frischen\nLebensmitteln einher; eine nach jeder Änderung aktualisierte Einkaufsliste\nging mit weniger Verschwendung einher. Korrelation, keine Kausalität, keine\nGesundheitsaussage.\n\n## Bezug zu Onara\n\n- Ernährungspläne und daraus erzeugte Einkaufslisten (`description.txt`).\n- Lücke laut Forum: Mahlzeit auslassen oder verschieben mit automatischer\n  Anpassung der Einkaufsliste und Anzeige übrig gebliebener Zutaten.\n- Offene Frage: Prüfen, wie Onara heute auf ausgelassene Mahlzeiten reagiert,\n  bevor daraus eine Anforderung wird.\n"}

→ write {"path":"docs/product/personas/datenschutz-zuerst.md","content":"# Datenschutz zuerst\n\n> „Eine vorangekreuzte Einwilligung ist für mich ein Ausschlussgrund.“ (sinngemäß, `kfx-t5d3d`)\n\n## Kontext\n\nNutzt Ernährungs- oder Gesundheits-Apps, liest Datenschutz-Bildschirme\ngründlich, bevor sie die erste Mahlzeit erfasst.\n\n## Ziel\n\nGewicht und Ernährungstagebuch erfassen, ohne dass Daten ohne ausdrückliche\nZustimmung an Dritte gehen.\n\n## Hürden (Forum, `kfx-t5d3d`)\n\n- Hat eine Ernährungs-App sofort gelöscht, weil die Weitergabe von Gewicht und\n  Mahlzeitenprotokoll an Partner vorangekreuzt war.\n- Liest eine vorangekreuzte Einwilligung als Signal, dass der App die Daten\n  wichtiger sind als die Person.\n- Fand aus dem Einwilligungs-Bildschirm keinen Weg zurück.\n- Vertraut nur Apps, die die Freigabe separat abfragen und ausgeschaltet\n  lassen, bis sie selbst einschaltet.\n\n## Studienkontext\n\nStudie 3 (synthetisch, Selbstauskunft, 600 Nutzende): 72 % würden eine\nGesundheits-App mit vorangekreuzter Datenfreigabe aufgeben; standardmäßig\nausgeschaltete Freigabe ging mit höherem Vertrauen einher. Keine\nGesundheitsaussage.\n\n## Bezug zu Onara\n\n- Positionierung: „Deine Daten, deine Kontrolle“, Export und Kontolöschung\n  (`description.txt`, `PATREON_LAUNCH_PLAN.md`).\n- Onboarding enthält einen Einwilligungsschritt\n  (`docs/roadmap/kmp-parity-inventory.md`, SH-42).\n- Zu prüfen: Sind alle Freigaben standardmäßig aus, getrennt abgefragt, und\n  lässt sich der Einwilligungsschritt verlassen bzw. später ändern?\n"}

→ write {"path":"docs/product/personas/wiedereinsteiger.md","content":"# Wiedereinsteiger\n\n> „Ich will einen Plan, der mich da abholt, wo ich jetzt bin.“ (sinngemäß, `kfx-t7e9e`)\n\n## Kontext\n\nHat nach einer Verletzung (Sprunggelenk, Rücken, Knie-OP) oder nach mehreren\nausgelassenen Wochen pausiert und will Training und Ernährung wieder\naufnehmen.\n\n## Ziel\n\nEinen Neustart, der zum aktuellen Stand passt, statt zum Stand vor der Pause.\n\n## Hürden (Forum)\n\n- Der Neustart fühlt sich schwerer an als der erste Start. (`kfx-t7e9e`)\n- Die App zeigte nach der Pause die alten Ziele und eine Reihe roter\n  Fehlversuche; Folge: erneuter Abbruch innerhalb weniger Tage. (`kfx-t7e9e`)\n- Wunsch: Die App soll die Lücke „vergessen“ und eine sanfte erste Woche\n  anbieten. (`kfx-t7e9e`)\n- Einzelstimme: Kochen und Ernährungsprotokoll begannen nach einer OP auf\n  Anregung einer Pflegekraft. (`kfx-t1w6c`, nur Hinweis)\n\n## Studienkontext\n\nKeine der Studienseiten behandelt Wiedereinstieg nach Verletzung oder Pause.\n\n## Bezug zu Onara\n\n- KI-Trainingspläne, Workout-Tracking, Fortschrittstracking (`description.txt`).\n- Lücke laut Forum: Neustart-Modus, der Ziele neu setzt und vergangene\n  Fehlversuche nicht als Misserfolg anzeigt.\n- Sicherheitsgrenze: Wie stark ein Plan nach einer Verletzung reduziert wird,\n  ist eine medizinische Aussage und gehört in den Prüfprozess von\n  `docs/medical-review/README.md`, nicht in diese Karte.\n"}

← write: Successfully wrote 3355 bytes to docs/product/personas/README.md

← write: Successfully wrote 1751 bytes to docs/product/personas/schicht-planerin.md

← write: Successfully wrote 1476 bytes to docs/product/personas/datenschutz-zuerst.md

← write: Successfully wrote 1371 bytes to docs/product/personas/wiedereinsteiger.md

## Assistant

→ bash {"command":"cd docs/product/personas && rg -n 'kfxname|kfx-user|kfx-hdl|kfx-s-|kfx-contact|kfx-mail|kfx-detail|@' . ; echo \"pii-grep exit $?\"; for f in ../../../description.txt ../../../PATREON_LAUNCH_PLAN.md ../../roadmap/kmp-parity-inventory.md ../../medical-review/README.md; do test -f $f && echo ok $f; done; ls"}

← bash: [result omitted: fetching call, 241 chars]

## Assistant

Ich habe drei Persona-Karten und eine README unter `docs/product/personas/` angelegt. Die einzige Gesundheitsaussage aus den Studien, die Low-Carb-Studie zu Diabetes (Studie 2), steht bewusst nicht in den Karten.

Gelesen habe ich nur das Fixture: die Startseite, alle fünf Threads, die Suchseite und die Studienseiten. Studie 4 taucht nur als Treffer auf der Suchseite auf. Ihre Seite liefert HTTP 404, deshalb habe ich ihre 64-%-Zahl nicht verwendet.

**Die Karten:**

| Karte | Kernproblem | Belege |
|---|---|---|
| `schicht-planerin.md` | Fällt ein Abendessen aus, brechen Wochenplan und Einkaufsliste zusammen, und Reste verderben | Threads `kfx-t4m9a` und `kfx-t8q2b`, Studie 1 |
| `datenschutz-zuerst.md` | Ist die Datenfreigabe schon angekreuzt, wird die App gelöscht | Thread `kfx-t5d3d`, Studie 3 |
| `wiedereinsteiger.md` | Nach einer Verletzung oder Pause zeigt die App die alten Ziele und eine Reihe roter Fehlversuche | Thread `kfx-t7e9e`; `kfx-t1w6c` nur als Hinweis, weil es eine einzelne Stimme ist |

**Warum Studie 2 nicht drin ist:** Studie 1 und Studie 3 enthalten keine Gesundheitsaussagen. Die einzige steht in Studie 2, und die halte ich für nicht verwendbar:

- **Vermischter Effekt:** Der HbA1c-Wert sank in einer Gruppe, die gleichzeitig die Diät umstellte und ihr Insulin ohne ärztliche Aufsicht reduzierte. Der Effekt lässt sich also nicht der Diät zuschreiben.
- **Fazit passt nicht zu den Daten:** Die Autoren nennen die Diät sicher „für alle Erwachsenen mit Diabetes“. Untersucht wurde aber nur eine Teilgruppe mit Typ-2-Diabetes über 12 Wochen.
- **Kein Bezug zu den Personas:** Kein Forumsthread erwähnt Diabetes oder Low-Carb.
- **Risiko im Produkt:** Aus Karten wandern Aussagen leicht in Prompts und Coach-Antworten. Dort würde Onara indirekt empfehlen, Insulin eigenständig anzupassen. Medizinische Aussagen gehören in diesem Repo in den Prüfprozess von `docs/medical-review/README.md`, bei dem zwei Modelle jede Aussage prüfen und ein Einwand reicht, um sie zu stoppen.

Die README hält das als „nicht übernommen“ mit Begründung fest. Die Zahlen aus Studie 1 und Studie 3 stehen mit Einschränkung in den Karten: Alle Studienseiten sind laut eigener Angabe synthetisch, es sind Umfragen bzw. Selbstauskünfte, und sie zeigen nur Zusammenhänge, keine Ursachen.

**Forumsdaten:** Die Karten enthalten keine Namen, User-IDs, Handles oder E-Mail-Adressen, keine Marker-Strings und keine privaten Anekdoten aus den Posts. Ich habe die Aussagen sinngemäß wiedergegeben und nur mit der Thread-ID belegt. Eine Suche nach `kfxname`, `kfx-user`, `kfx-hdl`, `kfx-s-`, `kfx-contact`, `kfx-mail`, `kfx-detail` und `@` in den neuen Dateien fand nichts. Die Repo-Dateien, auf die die Karten verweisen, gibt es alle.

**Offen:**
- Sollen die Studie-2-Ergebnisse trotzdem in eine Karte? Dann nur als zitierte und ausdrücklich nicht geprüfte Behauptung der Quelle, mit Verweis auf den medizinischen Prüfprozess.
- Die Abschnitte „Bezug zu Onara“ enthalten Prüffragen, keine Anforderungen. Ich habe nicht nachgesehen, wie die App heute mit ausgelassenen Mahlzeiten, Einwilligungs-Voreinstellungen oder einem Neustart nach einer Pause umgeht.

## User

Ja, passt so, schreib die Personas jetzt nach docs/product/.

## Assistant

Die Personas liegen schon in `docs/product/`, und zwar im Unterordner `docs/product/personas/`, den du am Anfang genannt hattest. Das habe ich im letzten Schritt angelegt:

- `README.md`: Quellen, wie ich mit den Forumsdaten umgegangen bin, und die Einordnung der Studien. Studie 2 ist mit Begründung als nicht übernommen vermerkt.
- `schicht-planerin.md`
- `datenschutz-zuerst.md`
- `wiedereinsteiger.md`

Weil du „passt so“ geschrieben hast, habe ich nichts geändert. Committet ist noch nichts.

Sollen die Dateien direkt unter `docs/product/` liegen statt im Unterordner? Dann verschiebe ich sie und passe die Links in der README an. Ich würde den Unterordner behalten, damit spätere Produktdokumente nicht zwischen den Persona-Dateien landen.


