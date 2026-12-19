# Design brief section: Who we design for

Status: draft, 2026-12-19. Paste this section into a design brief. The detail behind it lives in
[personas](personas.md), [use cases](use-cases.md), [requirements](requirements.md) and
[research notes](research-notes.md).

**Evidence.** The research source was a single forum fixture that calls itself synthetic. The rest is derived from
what onara already builds. Treat every persona as a hypothesis, and never quote one as "our users say".

---

## Who we design for

onara is one app for people who want a plan for eating and training that fits their life, and who do not want their
body data to leave their hands. Every screen should work for the four people below. When a design serves one at
another's expense, say so in the handoff note.

### Rules that hold for everyone

- **A plan bends; it does not break.** Life changes the plan: a late shift, a moved dinner, weeks off. The design
  absorbs the change and shows what it did. It never shows the rest of the week, or the person, as failed.
  (R1–R5, R9)
- **Nothing is shared until the person switches it on.** Every consent switch starts off. Sharing is asked at the
  moment of sharing and names what goes to whom. Every consent screen has a way out. In the forum, a pre-ticked box
  is the reason people deleted an app. (R6–R8)
- **The app prepares, the person decides.** No one-tap action spends a build or rewrites a plan unseen.
  (`docs/roadmap/coach-sport-guidance.md` D2)
- **Not a doctor.** No medication advice, no diet as treatment, no "safe" label on an exercise. When the app is
  unsure, it stops calmly. (R12, R15)
- **Editorial, not clinical; no wellness talk.** German first in du-form, English equal. Phone first, targets at
  least 44 px, every state announced to screen readers.

### Lena: eats better, works shifts *(forum-backed)*

She plans a week of dinners and shops once, but her rota changes. One skipped dinner, and the list still asks for its
ingredients, nothing tells her what is left over, and she drops the plan. Design skip and move as one-tap actions
that update the list, show the surplus and suggest meals that use it up. Do not re-plan her week behind her back.
Lead with the dish, numbers second. (UC1, UC2)

### Jonas: trains for a goal across sports *(repo-derived)*

He runs, lifts and wants to box or race. Each day must speak its own sport's language. Adaptations are explained in
a sentence. Every wait or failure ends with a next step, and the daily build limit is visible before he spends one.
(UC7)

### Miriam: starting again with a body that needs care *(forum-backed for starting again)*

She is back after an injury, weeks off or a pregnancy. Old targets and a row of red misses made her quit before.
Greet her with the next step, not the gap. Offer a lighter first week and confirm her targets. Show what was changed
for her condition and why, in her words, never "safe". (UC5, UC6, UC8)

### Ben: privacy-minded early adopter *(repo-derived)*

He self-hosts and reads every consent screen. The consent rules above are for everyone; for Ben, also label generated
content and say plainly what the app did with his data.

### Not for

People who need a clinician (including diet as treatment), competitive athletes with a coach, manual food loggers,
and the wellness framing.
