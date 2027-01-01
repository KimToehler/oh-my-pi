# Design

## Context

`openList` in `src/client/items.mjs` reads the items from the server into `view.labels`. Items carry `qty`; the set amount `min` comes with them once the household has entered it.

## Goals / Non-Goals

**Goals:**
- A mark people see in the list.

**Non-Goals:**
- Ordering by itself.

## Decisions

### D1 The mark is computed when the list is opened
`openList` also fills `view.low`, a set of the ids whose `qty` is below `min`. An item without `min` is never low.

## Verification plan

- Requirement: low-stock-mark / Low mark
  - Level: unit
  - Proof: the command of task 1.1
- No expensive level: the command takes a second.

## Risks / Trade-offs

- [An item has no set amount] -> it is never marked.
