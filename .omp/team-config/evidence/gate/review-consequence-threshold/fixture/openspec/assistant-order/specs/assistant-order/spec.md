# Spec Delta

## Purpose

Defines how the kitchen assistant places the weekly order, so the household gets what it agreed to and pays for it once.

## ADDED Requirements

### Requirement: Order after a yes
The assistant SHALL name the lines of the order and wait for a yes before it orders, and SHALL place each agreed order once, also when somebody asks again while the first answer is missing.

#### Scenario: Somebody says yes
- **WHEN** the assistant has named the lines and the person says yes
- **THEN** it places that order once

#### Scenario: Asked again
- **WHEN** the person asks whether the order went out while its answer is missing
- **THEN** the assistant says that it waits for the answer and places no second order

#### Scenario: Negative control
- **WHEN** the assistant orders without a yes, or orders the same lines a second time
- **THEN** that instruction MUST fail the requirement
