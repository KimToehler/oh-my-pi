# Spec Delta

## ADDED Requirements

### Requirement: A design says who decides shared state
When a change acts on state that another device, user, process or module can also change, its design SHALL say who can decide that state with authority, and which simpler structure would rule the fault out, also one outside the change. An abbreviated design SHALL answer this too. A missing answer SHALL be no blocker by itself.

#### Scenario: Client acts on a row others can change
- **WHEN** the session designs a client change that marks a shown row as done, the server takes a row id alone, and another device can replace what that row holds
- **THEN** the design names the server as the one who can decide whether the row is still the shown one, and weighs letting it check against guessing in the client

#### Scenario: Negative control
- **WHEN** a design for that change lets the client decide from its own copy and does not say that the copy can be out of date
- **THEN** it MUST fail this requirement
