# Who we design for

Cards: [personas/](personas/). Use cases and requirements: [use-cases.md](use-cases.md), [requirements.md](requirements.md). The evidence comes from a synthetic forum and synthetic study pages ([research notes](research/notes.md)).

## Privacy-conscious early adopter
- Context: has dropped a health or nutrition app over its data handling; signs up in German or English.
- Top tasks: decide each data consent during onboarding (UC-01); leave the consent screen and come back without consents changing (UC-02).
- States to cover: empty (first launch, nothing granted yet), error (the consent save fails: the screen and every switch stay as they were), cancel (she opens the privacy policy or goes back from the consent screen), re-entry (she returns later: only what she granted herself is on).
- Trust triggers: sharing off until she turns it on; each consent asked on its own; each consent names its data and recipient.
- Distrust triggers: a consent already on; one control that grants everything; an optional consent that the flow pushes her to accept.
- Copy tone: plain and factual about which data goes where; no coaxing.
- Anti-goals: pre-set consents, bundled consent.

## Returning after an injury
- Context: trained before, paused for several weeks after an injury to a joint or the back or for other reasons; chooses the training interest.
- Top tasks: set up a training plan from his present condition (UC-03); describe his injury or complaint (UC-04).
- States to cover: empty (no plan and no recent training yet), error (the training chapter fails to save: what he entered stays), cancel (he leaves the onboarding in the training chapter), re-entry (he comes back after another pause: onboarding resumes at the chapter he left, without mentioning the gap).
- Trust triggers: the app asks how he is now; the plan opens with a lighter phase; a clear note that the app does not replace medical advice.
- Distrust triggers: a preset experience level that does not match his state; targets from before the pause; missed sessions shown.
- Copy tone: matter-of-fact and encouraging without praise or blame; no reference to the pause as a failure.
- Anti-goals: old targets, a record of missed sessions.
