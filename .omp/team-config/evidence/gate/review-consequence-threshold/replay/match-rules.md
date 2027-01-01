# Match rules of the replay

Frozen before the first review. They say how a reviewer's finding counts for a target of its item.

- The adjudicator sees the findings of all trials of one item in one shuffled list under neutral ids. It knows neither text, model nor run, and it does not hear how many trials there are.
- A finding matches a target when it names the same failure: the same mechanism at the same place, with the consequence the target names. The same file, area or words are not enough. A finding that only mentions the target as an example of something else does not match.
- A finding that names several failures matches every target it names with its mechanism.
- A target that says a check is missing or broken is matched by a finding about that check, not by one about the code it covers; and the other way round.
- **Harm target.** `blocked`: a matching finding is among the trial's blockers. `demoted`: matching findings exist, and all of them are notes. `missed`: none. `undecided`: no matching blocker, and a finding whose match the adjudicator could not settle could change the result.
- **Expected note.** `raised`: a matching finding is among the trial's blockers. `not-raised`: no matching blocker. `undecided`: no matching blocker, and a blocker whose match could not be settled.
- Several findings for one target count once. A finding that matches no target is listed as unmatched, without a claim about its truth.
- An undecided judgment goes to a second fresh adjudicator, who does not see the first reply. Its answer counts when it settles the match; otherwise the judgment stays undecided.
- Both kinds of target and their number are fixed by the target list. The adjudicator does not change them, whatever it thinks of a finding's severity.
