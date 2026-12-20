---
name: Data-wary health logger
slug: privacy-wary-logger
confirmed: 2026-12-20
---

# Data-wary health logger

## Context
- Logs body weight and meals in a nutrition or health app. L-06
- Has dropped or stopped trusting an app over how it handled passing data on. L-06, L-04

## Goals
- Log food and weight without the data leaving the app unless they chose that. L-06, L-04

## Tasks
- Decide on each transfer of data to others as a question of its own. L-06, L-05
- Find out later what they agreed to, and withdraw it. [assumption]
- Leave a consent screen without agreeing and still use the app. [assumption]

## Constraints
- Leaves the app at the first sharing permission granted on their behalf. L-04, L-06

## Trust triggers
- Every transfer stays off until they turn it on. L-05, L-06
- Each consent says what data goes to whom. [assumption]

## Tone
- Plain and specific about data: names the data and the recipient, no reassurance slogans. [assumption]

## Anti-goals
- No preselected sharing permission, anywhere in the app. L-04, L-06
- No consent bundled into a single accept-all step. L-06

## Evidence
L-04, L-05, L-06
