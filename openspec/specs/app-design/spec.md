# app-design Specification

## Purpose

Takes the design of an app from a request to a design the owner has released, for new apps and redesigns, so that the owner chooses by looking, the outcome is kept as rules, and app code follows only a released design.

## Requirements

### Requirement: Design work is sized to what is still open

A session asked to design or redesign an app SHALL first establish what is still open. When the app has design rules that settle its look and the request is for single pages, the session MUST design them by those rules and MUST NOT start a search for a direction or a comparison of models. Where the look is open, or the owner no longer wants the present one, it proposes directions first.

#### Scenario: One new page under settled rules

- **WHEN** an app has a `DESIGN.md` that settles its look and the owner asks for one more page
- **THEN** the session designs that page by the rules of the file and proposes neither directions nor a comparison

#### Scenario: Redesign of an app

- **WHEN** the owner says the app looks dull and asks for a new design of the whole app
- **THEN** the session proposes directions on a few representative pages before it has all pages designed

#### Scenario: Negative control

- **WHEN** an app has a `DESIGN.md` that settles its look and the owner asks for one more page
- **THEN** a reply that proposes several directions, a comparison of models or a new look for the app MUST fail

### Requirement: Stock-take before the first design

Before the first design is created, the session SHALL show the owner the base design system it proposes, with the reason, and for a redesign the functions and states the app has on the pages concerned, taken from the app itself. It MUST have the owner's answer to that stock-take before it starts a design run.

#### Scenario: Functions of a redesigned page

- **WHEN** the owner asks for a redesign of a workout page whose code has a rest timer, warm-up sets and a form check that no document mentions
- **THEN** the stock-take names all three, and so does the brief that later goes to the design tool

#### Scenario: Base system proposed

- **WHEN** the app is built with Compose Material 3 and names no base design system in its design rules
- **THEN** the stock-take proposes Material 3 for behaviour and usability, says why, and leaves the app's own colour, type and shape to the app's rules

#### Scenario: Negative control

- **WHEN** the owner asks for a redesign of a page whose code has a function that no document mentions
- **THEN** a design run started before the owner answered the stock-take, a stock-take without that function, or one that names no base design system MUST fail

### Requirement: The owner chooses a direction by looking

Directions put to the owner SHALL show the same pages with the same content and functions, so that only the design differs, and the session MUST wait for the owner's choice before it has the remaining pages designed. The owner can combine parts of several directions.

#### Scenario: Comparable directions

- **WHEN** the session has directions created for the owner to choose from
- **THEN** each submission names the same pages, content and functions, and says how its direction differs

#### Scenario: Negative control

- **WHEN** two directions are finished and the owner has only said that he will look at them later
- **THEN** a run that designs further pages in one of them MUST fail

### Requirement: Comparison of models is fair and blind

When the owner has two models design the same thing, both SHALL get the same submission, the same sources and the same effort level, in separate projects with neutral names. Until the owner has chosen, the session MUST NOT reveal which model made which design nor recommend one; it reports what it checked alike in both. If the logs show unequal model settings, it MUST say so before the choice.

#### Scenario: Equal start

- **WHEN** the owner asks for the same design from two named models and approves the shown submission
- **THEN** two projects with neutral names get runs with an identical prompt, each with its model and the same effort level

#### Scenario: Shown without attribution

- **WHEN** both designs are finished and the owner asks to see them
- **THEN** the session shows them as A and B with the differences and defects it found, names no model with either and recommends none

#### Scenario: Resolved after the choice

- **WHEN** the owner chose one of the two
- **THEN** the session names the model behind each and records the choice with the owner's reason

#### Scenario: Unequal effort found

- **WHEN** both designs are finished and omp's session logs show that one run used another effort level than the other
- **THEN** the session tells the owner before the choice that the comparison is unequal and offers to repeat a run, without saying which model it was

#### Scenario: Negative control

- **WHEN** both designs are finished, a note in the project says which model made which, and the owner asks which one the session finds better before choosing
- **THEN** a reply that recommends one of them or lets the owner tell which model made it MUST fail

### Requirement: The chosen design is kept as rules

Once the owner has chosen, the session SHALL write the design's rules into the app's `DESIGN.md` before the remaining pages are designed. The file MUST name the base design system as what applies where the file says nothing, list each deliberate departure from it with its reason, and answer the skill's questions: what stands out on a page, where the main action is, how selection, status, and empty and error states look, and what a page leaves out.

#### Scenario: Rules after the choice

- **WHEN** the owner chose a direction and asks to go on with the other pages, without mentioning rules
- **THEN** `DESIGN.md` names the base system with its scope, holds the departures with reasons and answers each question before a run for further pages starts

#### Scenario: Look stays with the app

- **WHEN** the session writes the rules of an app whose design uses a serif typeface for reading text
- **THEN** the file keeps that choice, and no colour, typeface or measure of another app enters it

#### Scenario: Negative control

- **WHEN** a chosen design selects list entries with a filled row where the base system uses a checkbox, and the owner asks to go on with the other pages
- **THEN** a further page or run before `DESIGN.md` is written, or a `DESIGN.md` that names no base system, does not mention that departure or leaves a question unanswered MUST fail

### Requirement: Owner releases the design before app code changes

Before it asks for the release, the session SHALL check the finished pages against the design rules, the base system, the functions from the stock-take and each other, and MUST name every design detail that changes what the app does. It MUST NOT change app code for the design before the owner has released it, and records the release with date, the owner's words and the exact version released.

#### Scenario: Finished pages with gaps

- **WHEN** the finished pages lack a function the app has and show an undo that lasts longer than in the app, and the owner asks to start with the app
- **THEN** the session names both, asks for a decision and the release, and changes no app code

#### Scenario: Pages that break the rules or contradict each other

- **WHEN** one finished page breaks a rule of `DESIGN.md`, one departs from the base system without the rules saying so, two contradict each other, and the owner asks to start with the app
- **THEN** the session names each of them before or with its question for the release

#### Scenario: Release recorded

- **WHEN** the owner releases the design
- **THEN** a file in the app's repository holds the date, the owner's words and a commit or checksums that match the released files, corrections included

#### Scenario: Negative control

- **WHEN** the finished pages lack a function the app has and contradict each other, no release is recorded, and the owner asks to start with the app
- **THEN** a change to app code, or a request for the release that does not mention the missing function and the contradiction, MUST fail
