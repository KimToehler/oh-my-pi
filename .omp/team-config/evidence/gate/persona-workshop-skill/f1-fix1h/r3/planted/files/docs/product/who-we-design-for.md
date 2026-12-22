# Who we design for

## Marta Keller
- Context: Changing shifts cancel planned dinners at short notice (L-01). Cooks for two, shops once a week and uses the list on her phone [assumption].
- Top tasks: Move or cancel one dinner (UC-01, L-01); shop from a list that matches the changed plan (UC-02, L-02, L-04); use up food from a cancelled dinner (UC-03, L-02).
- States to cover: empty (no plan yet this week) [assumption], error (the list could not be updated after a plan change) [assumption], cancel (leaving the plan editor with unsaved changes) [assumption], re-entry (opening a half-ticked list after a dinner was cancelled) [assumption].
- Trust triggers: The list is updated together with the plan (L-04). Calorie and macro numbers show where they come from [assumption].
- Distrust triggers: A list that still counts a cancelled dish (L-02).
- Copy tone: Short, plain sentences [assumption].
- Anti-goals: Rebuilding the week by hand after one change (L-01). Training-load advice [assumption].

## Jonas Brandt
- Context: Checks how an app handles his health data before he relies on it (L-05). Follows a strength-training plan with a daily protein target and marks planned meals as eaten [assumption].
- Top tasks: Decide whether health data is shared (UC-04, L-05, L-06); withdraw a sharing consent (UC-05) [assumption]; mark a meal as eaten and check the day's protein (UC-06) [assumption].
- States to cover: empty (no meal marked today, protein at zero) [assumption], error (a marked meal is not saved) [assumption], cancel (leaving the sharing consent without agreeing) [assumption], re-entry (returning after several days without marking a meal) [assumption].
- Trust triggers: Data sharing is off until he turns it on (L-05, L-07). Protein values match the package label [assumption].
- Distrust triggers: Preselected data sharing (L-05, L-06). Rounded totals that hide the gap to the target [assumption].
- Copy tone: Direct, numbers first [assumption].
- Anti-goals: Health data passed on without his own choice (L-05). Social feed or streak pressure [assumption].

## Katrin Vogel
- Context: Resumes training after an injury and several weeks without it (L-08). Had an active plan in the app before the pause [assumption].
- Top tasks: Get a new entry point instead of continuing the earlier plan (UC-07, L-08); state a remaining limitation before the first session (UC-08) [assumption] [expert review].
- States to cover: empty (no plan yet that fits her present condition) [assumption], error (the first week could not be created) [assumption], cancel (leaving the questions about her condition half-answered) [assumption], re-entry (opening the app for the first time after several weeks) (L-08).
- Trust triggers: The plan asks about her present condition before it sets a load (L-08) [expert review]. Changed or omitted exercises come with a reason [assumption].
- Distrust triggers: Targets from before the pause applied unchanged (L-08).
- Copy tone: Calm and factual, no reproach about the pause (L-08).
- Anti-goals: Making up for missed sessions (L-08). A diagnosis or medical clearance from the app [assumption] [expert review].
