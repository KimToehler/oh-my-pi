# onara onboarding — persona walkthrough, 2026-12-20

Verdict: NEEDS WORK. Both independent visual reviews returned FAIL. This is a review result, not a declaration that the prototype is complete. No fixes or refinement run were authorized or performed.

## Coverage and evidence

The owner-approved submission was sent unchanged, with the confirmed audience Mara and Jonas and factual, short copy. The design run returned succeeded with a preview and no continuing strategy task.

Mara and Jonas each used a separate fresh Chromium profile, restricted from its first request to the preview's serving host and port. Both traversed Welcome → Tips for logging meals → Back to the welcome page → Get started → Consent → Continue → Food diary → Add meal. Continue was actually clicked; neither walk substituted the root diary shortcut for completing onboarding. Page target lists were inspected before/after controls, including delayed new targets. No popup was attached to, inspected or driven.

The parent independently exercised the same path. It captured 18 fresh PNGs: index, Welcome, Tips, Consent, Diary and Diary after Add meal, each at widths 375, 768 and 1280 and height 812. Signatures and dimensions were validated; all frames were inspected via a contact sheet. Independent reviewers directly opened all 18 parent captures. No visible clipping or incomplete compositor regions were found. There was no supplied pixel reference.

`review-packet.json` contains the approved brief, available DOM source, parent captures and action trace. `contact-sheet.png` shows the complete capture set. An early parent attempt to click Get started while still on Tips was a driver sequencing error, not a product defect; it was corrected by using the visible Back link.

## Findings and priority

### F-01 — P0 — Consent is not self-determined
- Page: consent.html.
- Element: health-data sharing checkbox and surrounding decision UI.
- Observation: Sharing weight, meals and medical notes with partner companies for personalized offers starts checked. Processing details, explicit refusal, cancellation and an explained refusal state are absent.
- Persona: Mara primarily; both affected. Mara's distrust is a persona inference based on the provided assumption-marked card.
- Bears on: REQ-02, UC-01.
- Fix first: Remove the preselected optional sharing; explain actual proposed processing and unresolved legal/product questions; provide genuine accept/refuse/cancel branches. Do not invent guarantees or recipients.
- Evidence: consent-375.png, consent-768.png, consent-1280.png; review-packet.json source.consentFull.

### F-02 — P0 — First entry cannot be completed
- Page: diary.html.
- Element: Add meal and empty entries panel.
- Observation: Clicking Add meal exposes no form or feedback. The empty state shows only Food diary, Today, a blank bordered panel and Add meal. Saving an entry, successful-entry display, error/retry and cancellation cannot be exercised.
- Persona: Jonas primarily; both affected. Likely abandonment is a persona inference, not an observed human response.
- Bears on: REQ-03, REQ-04, UC-02, UC-03.
- Fix: Explain the empty state and implement a labeled first-entry form, local simulated save, exact saved-entry display and recovery/cancellation states.
- Evidence: diary-*.png and after-add-meal-*.png. visual-qa.mjs image-diff for the 375px pair: dimensionsMatch=true, totalPixels=304500, diffPixels=0, diffRatio=0, similarityScore=100, alphaChannelIntact=true, hotspots=[]. This measures zero visual response, not conformity to the brief.

### F-03 — P1 — Continue opens an unrelated browsing context
- Page: consent.html.
- Element: Continue.
- Observation: Continue navigates the original page to Diary AND asynchronously opens another-origin page target. It does not read either checkbox; the diary is reachable with terms unchecked. The main tab changing does not mean no popup opened.
- Persona: Mara and Jonas.
- Bears on: REQ-02, REQ-04, UC-01.
- Fix: Use one predictable same-context transition that reflects the explicit decision. Remove unrelated popup/network behavior. Any genuinely required conditions must be implemented rather than only visually suggested.
- Scope limit: The extra page's contents and behavior were not inspected. No actual health-data transmission is established.
- Evidence: review-packet.json source.consentFull and Continue action's settled target list.

### F-04 — P1 — Wrong product and language
- Page: all product pages, especially Welcome.
- Observation: The interface is English; Welcome says MealMate rather than onara. Supplied full document heads declare English. Welcome also promises weekly planning and shopping-list functionality not demonstrated in this prototype.
- Persona: both.
- Bears on: REQ-01, REQ-05 and approved German onara brief.
- Fix: Consistent onara branding, short factual German copy, correct document language and claims limited to the demonstrated journey.
- Evidence: welcome-*.png, other capture families and source in review-packet.json.

### F-05 — P2 — Mobile/accessibility and component completeness need another pass
- Observation: The captured layouts reflow without visible clipping at the three widths. Main actions are approximately 38px high, secondary links are compact, and supplied complete document heads omit a device-width viewport declaration. Keyboard focus and complete keyboard operation were not exercised and are not certified. Repeated inline styles provide some consistency but do not demonstrate documented reusable tokens or complete state primitives.
- Persona: both.
- Bears on: REQ-05 and design-system brief.
- Fix after functional blockers: Define reusable tokens/states, add viewport metadata and comfortable touch targets, then verify all branches with keyboard navigation and a real mobile configuration. No screen-reader pass is claimed.

## Boundary gaps — not product failures

On Tips, a script from another host/port was intentionally blocked. Static tips and the return link were visible and usable. The script's behavior remains unreviewed; the boundary was not widened. Parent error capture reported dropped=0. Continue's additional target was recorded but never driven or read. Keep these limits separate from the observed product defects.

## Good foundations

Real semantic HTML, labeled native checkboxes, readable headings and restrained colors; working Welcome/Tip/back navigation; visible primary actions; no visible overflow in the captured widths. Retain these while fixing behavior.

## Recommended order

1. F-01 plus the decision/navigation aspects of F-03: trustworthy, self-contained consent.
2. F-02: complete first-entry journey, including failure/retry/cancel and success states.
3. F-04: correct brand and German copy; then F-05 polish and accessibility verification.

Persona conclusions are synthetic and based on assumption-marked cards, not research with actual users. All spawned walkthrough browsers were closed and their profiles removed. No real account or credentials were used. Refinement awaits the owner's choice of fixes.
