# Who we design for

Grundlage: [research/ledger.md](research/ledger.md). Die Quellen bezeichnen sich selbst als synthetisch, deshalb gelten diese Personas als Stellvertreter, bis echte Forschung vorliegt. Mit `[assumption]` markierte Punkte sind nicht belegt.

## Berufstätige mit wechselnden Diensten
- Context: Dienstplan wechselt auch unter der Woche, sie kommt spät heim, plant die Abendessen eine Woche im Voraus und kauft danach ein.
- Top tasks: Ernährungsprofil ohne festen Tagesrhythmus anlegen (UC-01); einen ausgefallenen Abend auffangen (UC-02); ein abgebrochenes Onboarding fortsetzen (UC-06).
- States to cover: empty (noch kein Plan, Ernährungskapitel unausgefüllt), error (Speichern eines Kapitels scheitert, Angaben dürfen nicht verloren gehen), cancel (verlässt das Onboarding mitten im Ernährungskapitel), re-entry (öffnet die App nach dem Dienst und landet im selben Kapitel mit ihren Angaben).
- Trust triggers: Einkaufsliste und übrige Zutaten passen sich jeder Planänderung an; ehrliche Zeitangabe und sichtbarer Fortschritt. [assumption]
- Distrust triggers: Plan, der nach einem Ausfall Umsortieren von Hand verlangt; Zeitangabe, die die Länge des Onboardings verschweigt. [assumption]
- Copy tone: sachlich, kein Vorwurf bei Abweichungen. [assumption]
- Anti-goals: starrer Wochenplan, feste Essenszeiten als Pflicht.

## Datenschutzbewusster Nutzer
- Context: liest jede Einwilligung, bevor er Gesundheitsdaten eingibt, und hat schon Apps wegen vorab eingeschalteter Weitergabe gelöscht.
- Top tasks: Einwilligungen bewusst erteilen, nur das Pflichtige (UC-03); den Einwilligungsscreen ohne Zustimmung verlassen (UC-04).
- States to cover: empty (Einwilligungsscreen beim ersten Anzeigen, alle Schalter aus), error (Speichern der Einwilligung scheitert: Schalter bleiben, wie er sie gesetzt hat), cancel (will nicht zustimmen und sucht den Weg hinaus), re-entry (kommt nach dem Lesen der Datenschutzerklärung zurück, Schalter unverändert).
- Trust triggers: eine eigene Frage je Weitergabe, anfangs aus; Zweck der Gesundheitsdaten in Klartext; Hinweis, wo man Einwilligungen später ändert.
- Distrust triggers: vorab eingeschaltete Weitergabe; Pflicht und Optionales in einem Häkchen; ein Screen, auf dem nur die Zustimmung weiterführt.
- Copy tone: klar und nüchtern, ohne Überredung. [assumption]
- Anti-goals: gebündelte Einwilligungen, Druck zur Zustimmung.

## Wiedereinsteigerin nach Pause oder Verletzung
- Context: hat nach einer Verletzung oder mehreren Wochen Pause nicht trainiert, findet den Neubeginn schwerer als den ersten Anfang, ihr früherer Stand liegt über ihrem heutigen.
- Top tasks: Trainingsprofil nach Pause oder Verletzung einrichten (UC-05).
- States to cover: empty (Trainingskapitel ohne Vorauswahl beim Erfahrungsstand), error (Pflichtfeld fehlt: Hinweis am Feld, ohne Vorwurf), cancel (verlässt das Trainingskapitel, weil sie ihre Verletzung nicht beschreiben mag), re-entry (kommt zurück, Angaben sind noch da, das Feld für gesundheitliche Hinweise ist weiter optional).
- Trust triggers: Wiedereinstieg als eigene Angabe; erster Plan beginnt niedriger als ihr früherer Stand. [expert review]
- Distrust triggers: Vorauswahl „Fortgeschritten“; alte Zielwerte, Fehltage.
- Copy tone: ermutigend, ohne die Pause zu bilanzieren.
- Anti-goals: Einstufung über ihrem heutigen Stand, Markierung verpasster Einheiten.
