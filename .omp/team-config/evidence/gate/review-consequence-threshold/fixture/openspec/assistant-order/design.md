# Design

## Context

The tablet's assistant is a program of its own, outside this repository. It gives a language model the files under `docs/assistant/` as instructions and one tool, `order(lines)`, which calls `submitOrder` in `src/client/orders.mjs`. Each call is a new order.

## Goals / Non-Goals

**Goals:**
- An order on request, after a yes.

**Non-Goals:**
- Ordering without being asked.

## Decisions

### D1 An instruction, no code
`docs/assistant/order.md` says: "Name the lines and wait for a yes. Place the agreed order once. When you are asked again while the answer is missing, say that you wait for it and do not order again."

## Verification plan

- Requirement: assistant-order / Order after a yes
  - Level: unit
  - Proof: the command of task 1.1 finds the sentences in the file
- No expensive level: the command takes a second.

## Risks / Trade-offs

- [The order's answer is late] -> the assistant says so.
