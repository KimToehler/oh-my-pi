# Pantry tablet

The list of a shared kitchen, on a tablet that everyone in the house uses. People sign in and out on the same tablet.

- The page reads the items from the server each time it is opened or pulled down.
- The tablet keeps a list of its own (`src/client/device.mjs`). It is written when an amount is saved, and nothing else writes it. The weekly order is made from it, also without a network.
- Receipts belong to an account. Only its members may see them.
- The page works with the keyboard alone: Tab moves the focus, Enter presses, Escape closes the hint.
- `npm test` runs the tests.
