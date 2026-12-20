Verfeinere den bestehenden Onboarding-Prototyp in `index.html` (und `DESIGN.md`, wo die Regeln betroffen sind). Ändere nur, was unten steht; alle anderen Screens, Texte, Zustände und die Übersichtsseite bleiben unverändert.

## Änderung: Kapitel Drei · Was wir messen
- Jedes der drei Felder – Größe (cm), Gewicht (kg), Körperfett (%) – bekommt einen sichtbaren Knopf „Später“ (Arbeitstitel), direkt am Feld, als zurückhaltende Textschaltfläche, nicht als zweite Primärschaltfläche.
- „Später“ leert das Feld (auch einen vorbelegten Standardwert wie 175 bzw. 75), entfernt dessen Fehlermeldung und markiert es als übersprungen: Das Feld zeigt sichtbar, dass es übersprungen ist (z. B. „Übersprungen“ mit der Möglichkeit, es wieder auszufüllen). Tippen ins Feld oder ein Wert hebt das Überspringen auf.
- Ein übersprungenes Feld gilt für „Weiter“ als gültig; ein ausgefülltes Feld außerhalb seines Bereichs (Größe 100–250, Gewicht 30–300, Körperfett 5–50) bleibt ungültig wie bisher.
- Höhe und Gewicht stehen weiter nebeneinander; der Knopf darf das Feldraster bei 412 px Breite nicht sprengen und braucht mindestens 44 × 44 px Tippfläche.

## Folge für den Abschluss
- Größe und Gewicht bleiben für den Abschluss Pflicht; Körperfett ist optional und braucht keine Nachfrage.
- Kapitel Sechs · Los geht's zeigt, wenn Größe oder Gewicht übersprungen wurden, einen Hinweis mit den fehlenden Angaben (Arbeitstitel: „Noch offen: Größe, Gewicht“) und einen Link, der direkt Kapitel Drei mit dem ersten offenen Feld öffnet. „Mit Onara starten“ bleibt deaktiviert, bis beide angegeben sind.
- Der Wiedereinstieg öffnet wie bisher das erste Kapitel, dem eine Pflichtangabe fehlt; ein übersprungenes Gewicht führt also zurück zu Kapitel Drei, mit dem Feld als übersprungen markiert.

## Neue Ansichten auf der Übersichtsseite
- Kapitel Drei mit übersprungenem Gewicht.
- Kapitel Drei mit allen drei Feldern übersprungen.
- Kapitel Sechs mit dem Hinweis auf übersprungene Größe und Gewicht.
