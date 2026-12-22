---
name: Sanne Vogt
date: 2026-12-19
status: unconfirmed
owner_answer: none recorded
---
# Sanne Vogt, the privacy-first tracker

Edge-case user: she decides whether to trust the app before she enters a single value. Proposed in this session; sources in the [evidence ledger](../evidence-ledger.md).

## Context
- Wants to track weight and meals but treats health data as private. E-04
- Has left nutrition apps over their data-sharing defaults before. E-04

## Goals
- Decides herself what gets shared; sharing stays off until she switches it on. E-04, E-05
- Can leave a consent screen without agreeing to anything. E-04

## Tasks
- Reads the consent screens during onboarding and only then enters data. [assumption]
- Reviews and changes her consent settings later. [assumption]

## Trust triggers
- Sharing consent asked separately and off by default. E-04, E-05

## Distrust triggers
- A pre-ticked data-sharing box: she deletes the app. E-04, E-05 (72 percent of 600 surveyed users would stop using such an app)
- A consent screen with no way back out. E-04

## Tone
- Plain statements of what is stored, where, and who sees it. [assumption]

## Anti-goals
- No growth tricks around consent, no nudging to share. [assumption]

## Product fit (Onara today)
- Consent is asked per area: health data, form-check videos, feed posts, and can be reviewed later (`backend_kt/src/main/resources/docs/app-knowledge/profile-and-preferences.md`, lines 140 to 148).
- Form-check upload requires actively ticking a consent box (`training.md`, line 293).
- To check: the default state of each consent toggle, and whether every consent screen in onboarding can be left without agreeing. The app knowledge docs do not say.

## States to cover
- Consent declined: the app stays usable for everything that does not need it.
- Consent withdrawn later.
- Leaving a consent screen with back or cancel.

## Open questions for the owner
- Does this persona belong in the set, given the privacy positioning in the store description?
