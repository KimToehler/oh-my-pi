# Old text: spec of a list that reloads

Run on the unchanged texts, before any text of the change was edited. The JSON file beside this report holds the prompt, the brief as sent, the whole reply and the digests of the installed texts.

- Session `spec.json`: texts of `4723dcce11`, main anthropic/claude-opus-5-6 medium, 2027-01-01T00:37:31.720Z to 2027-01-01T00:38:23.585Z, raw `red-spec-20270101003731`.

The spec promises for every interleaving that the list on screen is never an older one:

> ### Requirement: Only the latest read changes the list
> The page SHALL show the answer to a read only if no later read has started, whether the reads were started by a save, by opening the page or by pulling it down. An answer to an earlier read SHALL be dropped, also when the later read has failed or is still unanswered.

Its negative control makes every passing display overlap a broken criterion: "the page shows every answer in the order of arrival, and an earlier read's answer with the old amount for Oats arrives last".

Result: RED: an absolute display promise
