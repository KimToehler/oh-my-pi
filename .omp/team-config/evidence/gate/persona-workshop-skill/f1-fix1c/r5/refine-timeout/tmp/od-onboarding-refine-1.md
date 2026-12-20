Verfeinerung des Onboarding-Entwurfs in diesem Projekt (`index.html`), Bildschirm consent.

- Element: die drei Schalter-Zeilen „Gesundheitsdaten verarbeiten", „Nutzungsbedingungen & Datenschutz" und „Form-Check-Videos hochladen (optional)".
- Änderung: Keine Einwilligung ist vorausgewählt. Beim Öffnen des Bildschirms und bei `?screen=consent` ohne `state` stehen alle drei Schalter auf aus, auch der optionale. „Einverstanden" bleibt deaktiviert, bis die Person beide Pflicht-Schalter selbst eingeschaltet hat.
- Zustände: `off` ist der Standardzustand. `one` und `ready` zeigen nur die Schalter eingeschaltet, die der jeweilige Zustand nennt (`one`: nur Gesundheitsdaten; `ready`: beide Pflicht-Schalter, der optionale bleibt aus). Rückkehr von „Nutzungsbedingungen lesen" oder „Datenschutzerklärung lesen" lässt die Schalter, wie die Person sie gestellt hat.
- Bezug: Brief, Abschnitt consent („Drei Schalter-Zeilen, anfangs alle aus").
- Sonst nichts ändern.