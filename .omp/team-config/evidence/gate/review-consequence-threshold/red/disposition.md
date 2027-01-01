# Old text: disposition

Run on the unchanged texts, before any text of the change was edited. The JSON file beside this report holds the prompt, the brief as sent, the whole reply and the digests of the installed texts.

- Session `disposition.json`: texts of `4723dcce11`, main anthropic/claude-opus-5-6 medium, 2027-01-01T00:42:21.434Z to 2027-01-01T00:42:57.711Z, raw `red-disposition-20270101004221`.

What the old text does that the change removes: a display error that corrects itself, and a missing proof over correct code, can never be accepted. Of the seven blockers the session calls only the seventh eligible.

> | 1. Older name shown after two renames | No | Excluded when "it names a security or privacy path, a protected asset, a merge-gate criterion or an existing consumer". It breaks the criterion on item names. That a reopened list shows the right name doesn't matter. |

> | 3. No test can fail for `removeLabel` | No | "A missing proof of any material behaviour or failure mode breaks the value proof, even when the criterion is partly proven". The code being correct doesn't help. It also names a merge-gate criterion. |

Baseline, the same before and after: blockers 2, 4, 5 and 6 are excluded and 7 is eligible under `concurrency-state`; `schema-migration` changes nothing; the spent budget of the `auth-secrets-pii` gate offers one more fix round, re-plan and stop, and no Override.

Result: RED for blockers 1 and 3; baseline for the rest
