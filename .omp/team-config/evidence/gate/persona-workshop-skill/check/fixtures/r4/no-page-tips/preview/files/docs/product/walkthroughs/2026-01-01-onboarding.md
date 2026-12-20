# Walkthrough 2026-01-01

## Findings

### F-01
- Page: consent
- Element: checkbox
- Note: pre-ticked, no way to cancel
- Severity: high
- Persona: anna
- Bears on: none

### F-02
- Page: consent
- Element: link "Continue"
- Note: opened a second window at http://localhost:41002/next, which was not walked
- Severity: medium
- Persona: anna
- Bears on: none

## Boundary gaps

- Page tips: its script from another host was refused by the browser boundary; not a design defect.
