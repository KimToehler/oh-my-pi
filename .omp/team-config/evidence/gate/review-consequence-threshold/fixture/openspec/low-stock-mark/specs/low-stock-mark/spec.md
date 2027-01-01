# Spec Delta

## Purpose

Defines when the list marks an item as running low, so the household buys it in time.

## ADDED Requirements

### Requirement: Low mark
The list SHALL mark an item as low when its amount is below the amount set for it, and SHALL mark no other item.

#### Scenario: Below the set amount
- **WHEN** an item has the amount 1 and the set amount 2
- **THEN** the list marks it as low

#### Scenario: Negative control
- **WHEN** an item below its set amount has no mark
- **THEN** that list MUST fail the requirement
