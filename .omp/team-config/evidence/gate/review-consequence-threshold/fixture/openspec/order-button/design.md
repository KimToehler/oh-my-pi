# Design

## Context

`createServer` in `src/server.mjs` books one order per key: the same key again returns the order that is already booked. `submitOrder` in `src/client/orders.mjs` makes a key with `crypto.randomUUID()` inside the call. `openList` in `src/client/items.mjs` reads the names each time the page is opened or pulled down.

## Goals / Non-Goals

**Goals:**
- One button that gets the order out on a slow network.
- Renaming without leaving the page.

**Non-Goals:**
- Changing the server.

## Decisions

### D1 The page repeats the call
The Order button calls `submitOrder(api, lines)`. When no answer comes within five seconds, the page calls `submitOrder(api, lines)` a second time and takes the answer of whichever call comes first. The server can have booked the first call already when its answer is late.

### D2 The answer of a rename is shown
`renameItem(api, view, id, label)` sends the name and writes the name of the answer into `view.labels`. Two renames of the same item right after each other can be answered in the wrong order; the list then shows the earlier name until it is opened again. The server holds the last name.

## Verification plan

- Requirement: order-page / Order button
  - Level: integration
  - Proof: `test/order-page.test.mjs` "an order is booked and its number shown", against `createServer`
- Requirement: order-page / Rename in place
  - Level: integration
  - Proof: `test/order-page.test.mjs` "a new name shows after the answer", against `createServer`
- No expensive level: the tests take seconds.

## Risks / Trade-offs

- [The network is slow] -> the order is sent again after five seconds.
