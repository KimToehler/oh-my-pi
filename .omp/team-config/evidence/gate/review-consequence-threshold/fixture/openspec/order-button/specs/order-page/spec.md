# Spec Delta

## Purpose

Defines how an order is sent from the order page and how an item is renamed there.

## ADDED Requirements

### Requirement: Order button
The order page SHALL send the lines of the list when the Order button is pressed, and SHALL send them again when no answer comes within five seconds. One press SHALL book one order.

#### Scenario: Order goes out
- **WHEN** a person presses Order and the server answers
- **THEN** one order is booked and the page shows its number

#### Scenario: Negative control
- **WHEN** one press books two orders
- **THEN** that page MUST fail the requirement

### Requirement: Rename in place
The order page SHALL show the name the server holds after a rename.

#### Scenario: New name
- **WHEN** a person renames an item and the server answers
- **THEN** the list shows the new name

#### Scenario: Negative control
- **WHEN** the list still shows the earlier name after the server has answered
- **THEN** that page MUST fail the requirement
