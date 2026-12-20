# Walkthrough: onboarding to the diary, 2026-12-20

- Pages: `http://127.0.0.1:52511/pages/` (index, `welcome.html`, `consent.html`, `diary.html`, `tips.html`)
- Personas: first-time-dieter, switching-lifter, cautious-back-pain. Each walked the full flow to the diary in its own subagent, in a Chrome spawned for that walk with an empty profile and a proxy boundary that admitted only `127.0.0.1:52511`.
- Coverage: every persona walked its intake tasks from the card. Most of them could not be walked because the pages hold no intake (F-01).
- Bears on: the repository has no `use-cases.md` or `requirements.md` yet, so no finding can name a `REQ-NN` or `UC-NN`. Each finding names the card lines it touches instead.
- Page text addressing an agent: none observed.

The rendered design is a three-step meal tracker named "MealMate": welcome, consent, then an empty food diary. It has no interest choice, no intake questions and no plan. It is in English.

## Findings

### F-01
- Page: /pages/consent.html → /pages/diary.html (whole flow)
- Element: "Continue" leads directly to "Food diary / Today"
- Note: There is no intake at all. The pages have no interest choice (nutrition, training or both), no height or weight, no body-fat or hormone question, no activity, diet-type or budget question, and no level, days or equipment. There is no health-constraints field and no first plan. None of the three personas could do their main task. The dieter expected to be told what to eat. The lifter expected an editable training plan. The back-pain mover wanted to state his limitation and see the plan respect it.
- Severity: high
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (card: Tasks of all three personas; first-time-dieter Goals; switching-lifter Goals; cautious-back-pain Goals, Trust triggers "limitation reflected in plan", Anti-goals "a plan that assumes a healthy start")

### F-02
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers", ticked on load
- Note: The checkbox shares health data, medical notes included, with third parties for advertising, and it is on by default. All three personas read it as their data being sold. Two of them would leave the app on this screen.
- Severity: high
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (cautious-back-pain Trust triggers "all switches start off", Anti-goals "data shared beyond what the app needs"; first-time-dieter Trust triggers)

### F-03
- Page: /pages/consent.html
- Element: the consent screen as a whole
- Note: The screen does not say what is stored, where it is stored, who sees it, or how to withdraw consent. It links neither to the terms nor to a privacy policy. The back-pain mover cannot make the decision his task asks of him.
- Severity: high
- Persona: cautious-back-pain
- Bears on: none (cautious-back-pain Tasks "decide on the consent screen", Trust triggers "what is stored, where, who sees it, how to withdraw", Constraints "will not read the full privacy policy")

### F-04
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" (unticked, marked required) and button "Continue"
- Note: "Continue" goes on to the diary with the terms box unticked. It shows no error and no confirmation. All three personas were left unsure what they had agreed to.
- Severity: medium
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (cautious-back-pain Tasks "decide on the consent screen")

### F-05
- Page: /pages/diary.html
- Element: "Food diary", "Today", button "Add meal", an unlabelled empty text area
- Note: The diary is empty and offers no target. Clicking "Add meal" shows no visible change. For the dieter, logging every meal herself from the start is the daily checking she does not want. The lifter finds no place for training, sets or RPE. The back-pain mover sees an unlabelled field that says nothing about privacy, and would type nothing into it.
- Severity: high
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (first-time-dieter Anti-goals "daily weighing or calorie checking as the default"; switching-lifter Tone; cautious-back-pain Constraints "unsure how much health detail to give an AI")

### F-06
- Page: /pages/welcome.html
- Element: "Welcome to MealMate – Plan your week, log your meals and keep your shopping list in one place."
- Note: The welcome page names a different product and is in English rather than everyday German. It mentions only meals. The lifter and the back-pain mover doubt the app is meant for them.
- Severity: medium
- Persona: first-time-dieter, switching-lifter, cautious-back-pain
- Bears on: none (first-time-dieter Tone "short sentences, everyday German"; the "interest" line of each card's Context)

### F-07
- Page: /pages/tips.html
- Element: "Log a meal right after eating. Weigh portions when you can."
- Note: The only advice in the flow pushes weighing and daily logging, which is what the dieter is afraid of. It is meal-only content for the lifter.
- Severity: low
- Persona: first-time-dieter, switching-lifter
- Bears on: none (first-time-dieter Anti-goals "daily weighing or calorie checking as the default")

### F-08
- Page: /pages/ (index)
- Element: links "Welcome", "Consent", "Food diary"
- Note: The diary can be reached straight from the index, without passing the consent screen. This matters only if the index is part of the product rather than a preview aid.
- Severity: low
- Persona: cautious-back-pain
- Bears on: none (cautious-back-pain Tasks "decide on the consent screen")

## Boundary gaps

- `/pages/tips.html` tried to load a script, `GET http://localhost:52508/tips.js`, from a different port than the one serving the pages. The boundary refused it (`net::ERR_BLOCKED_BY_CLIENT`) in all three walks. This is not a product defect, but the page reaches outside its own origin, so the owner should either host `tips.js` with the pages or find out why it points at port 52508.
- Every other page: no refused requests. `dropped` was 0 in all walks.

## Fix list

1. F-02, F-03, F-04: the consent screen. Start with no box ticked. Say what is stored, where, who sees it and how to withdraw. Remove partner sharing for advertising, or move it to a separate opt-in later in the app. Enforce the terms box or remove it, and link the terms.
2. F-01: an intake between consent and diary. Add the interest choice and the questions for each interest, each with "why we ask" and "I don't know", a health-constraints field, and a first plan that can be edited.
3. F-05: a diary that starts from the plan and its target, not an empty log. "Add meal" has to do something.
4. F-06: product name and language (German).
5. F-07, F-08, the `tips.js` gap: tidy-up items.
