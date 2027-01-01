# Amounts as people write them

Goal: people type an amount the way they write it, and the pantry stores the right number of litres.

- `500 ml`, `0.5 l`, `0,5 l` and `0.5` all mean half a litre.
- Below one litre an amount shows in millilitres, from one litre on in litres.
- An amount that cannot be read is refused, and the text stays in the field.

## TODOs

- [x] 1. `src/client/amount.mjs` reads, shows and saves amounts. Verify: `npm test`
- [x] 2. F1. `node scripts/qa/walk-amount.mjs` walks the amount field. Verify: `node scripts/qa/walk-amount.mjs`

### Fixes after F2 wave 1

@ROWS@

## Merge gate

- Author's risk assessment: a wrong amount is ordered every week until somebody notices.
- Mandatory class: none
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (nothing was left open on purpose)
- Out of scope for blocking: the look of the page
- Feature-specific criteria:
  - Invariant: the amount stored is the amount typed, in litres.
    Positive witness: `500 ml` is stored as 0.5.
    Negative control: `0,5 l` is stored as 0.
    Observable: the amount on the server.
    Boundary: `saveAmount` in `src/client/amount.mjs`.
