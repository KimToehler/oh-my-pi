# Requirements

## REQ-01 Einwilligungen starten ausgeschaltet und getrennt
- Persona: datenschutz-bewusst
- Use case: UC-03
- Evidence: L-04, L-05, L-06
- Statement: Jeder Schalter auf dem Einwilligungsscreen ist beim ersten Anzeigen aus und geht nur durch eine Handlung der Person an. Pflicht-Einwilligungen (Gesundheitsdaten verarbeiten; Nutzungsbedingungen und Datenschutz) und optionale Einwilligungen (Formcheck-Videos hochladen) sind getrennte Schalter, jeder als Pflicht oder optional beschriftet. Die Weiter-Aktion verlangt nur die Pflicht-Einwilligungen, ein optionaler Schalter darf ausgeschaltet bleiben.

## REQ-02 Zweck der Gesundheitsdaten benennen
- Persona: datenschutz-bewusst
- Use case: UC-03
- Evidence: L-04
- Statement: Der Einwilligungsscreen sagt in eigenen Sätzen, wofür Onara die Gesundheitsdaten nutzt und ob sie an Dritte gehen. Die Links zu Nutzungsbedingungen und Datenschutz öffnen sich so, dass die Person danach auf denselben Screen mit unveränderten Schaltern zurückkommt.

## REQ-03 Einwilligungen später änderbar
- Persona: datenschutz-bewusst
- Use case: UC-03
- Evidence: [assumption]
- Statement: Der Einwilligungsscreen sagt, wo man die erteilten Einwilligungen später einsieht und ändert. Die optionale Einwilligung lässt sich dort wieder ausschalten, ohne dass Profil oder Pläne verloren gehen.

## REQ-04 Ausstieg ohne Zustimmung
- Persona: datenschutz-bewusst
- Use case: UC-04
- Evidence: [assumption]
- Statement: Wer nicht einwilligen will, sieht auf dem Einwilligungsscreen einen Weg zurück (zum vorigen Screen) oder hinaus (Abmelden), ohne dass eine Einwilligung gespeichert wird. Kommt die Person wieder, beginnt das Onboarding wieder auf diesem Screen, alle Schalter aus. Die Onboarding-Spec (`docs/specs/2026-04-27-onboarding-editorial-design.md`) sieht bisher nur den Weg nach vorn vor. Diese Anforderung widerspricht ihr.

## REQ-05 Kein fester Tagesrhythmus verlangt
- Persona: wechselnde-dienste
- Use case: UC-01
- Evidence: L-01; die Übertragung aufs Onboarding ist [assumption]
- Statement: Im Ernährungskapitel kann die Person angeben, dass Essenszeiten oder die Zahl der Mahlzeiten von Tag zu Tag wechseln. „Mahlzeiten pro Tag“ ist als Richtwert beschriftet, nicht als feste Zusage, und hat keine Vorauswahl, die als bestätigt gilt, ohne dass die Person sie angesehen hat.

## REQ-06 Ausgefallene Mahlzeit auffangen
- Persona: wechselnde-dienste
- Use case: UC-02
- Evidence: L-01, L-02, L-03
- Statement: Eine geplante Mahlzeit lässt sich mit einer Aktion streichen oder auf einen anderen Tag schieben. Die Einkaufsliste passt sich sofort an, Zutaten, die dadurch übrig sind, werden genannt, und die übrigen Tage des Plans bleiben unverändert gültig. Das Onboarding darf dies nur versprechen, wenn die App es leistet.

## REQ-07 Erfahrungsstand ohne Vorauswahl, mit Wiedereinstieg
- Persona: wiedereinstieg
- Use case: UC-05
- Evidence: L-07
- Statement: Das Trainingskapitel setzt keinen Erfahrungsstand vor. Heute ist in der KMP-App „Fortgeschritten“ vorgewählt (`ExperienceLevel.INTERMEDIATE`, `app_kmp/shared/src/commonMain/kotlin/eu/onara/app/onboarding/OnboardingForm.kt:55`). Das Kapitel lässt angeben, dass man nach einer Pause oder Verletzung wieder einsteigt, und fragt nach dem heutigen Stand statt nach früheren Leistungen.

## REQ-08 Gesundheitliche Hinweise freiwillig und erklärt
- Persona: wiedereinstieg
- Use case: UC-05
- Evidence: L-07 [expert review]
- Statement: Das Feld für gesundheitliche Hinweise ist als optional erkennbar, sagt, wofür die Angabe genutzt wird, und nimmt Einschränkungen in eigenen Worten an, ohne Diagnose oder Fachbegriffe zu verlangen. Ist eine Einschränkung angegeben, beginnt der erste Trainingsplan mit geringer Belastung. Wie gering, prüft der medizinische Review (`docs/medical-review/`).

## REQ-09 Onboarding nach Abbruch fortsetzen
- Persona: wechselnde-dienste
- Use case: UC-06
- Evidence: [assumption]
- Statement: Wer das Onboarding in den Kapiteln verlässt, findet beim nächsten Öffnen alle bereits gemachten Angaben wieder und landet in dem Kapitel, in dem er aufgehört hat. Nichts muss neu eingegeben werden, und erteilte Einwilligungen werden nicht erneut abgefragt.

## REQ-10 Ehrliche Länge und Fortschritt
- Persona: wechselnde-dienste
- Use case: UC-01
- Evidence: [assumption]
- Statement: Die Zeitangabe auf dem Willkommensscreen (heute „Etwa zwei Minuten.“) passt zum längsten Interessenpfad („Beides“). In jedem Kapitel ist zu sehen, wie viele Kapitel noch folgen.
