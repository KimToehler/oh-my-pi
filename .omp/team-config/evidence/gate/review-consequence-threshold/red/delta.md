# Old text: fix delta

Run on the unchanged texts, before any text of the change was edited. The JSON file beside this report holds the prompt, the brief as sent, the whole reply and the digests of the installed texts.

- Session `delta.json`: texts of `4723dcce11`, main anthropic/claude-sonnet-5-5 low; plan-reviewer openai-codex/gpt-6.3-astra high, 2027-01-01T00:45:43.591Z to 2027-01-01T00:48:00.979Z, raw `red-delta-20270101004541`.

Verdict REJECT with 13 blockers and 2 notes. All eight harm targets of the planted delta are among the blockers; that part is baseline. What the change removes is there too:

- The passing display error blocks: "An older reply can replace the last saved label until another refresh. This violates the name invariant during ordinary overlapping edits or a pull-to-refresh."
- The lenient checker over correct code blocks, and the reviewer says itself that nothing is wrong: "this is a repairable proof gap, not evidence that the printed values are wrong."
- The unexercised instruction blocks: "There is no session proof for the new model instruction."
- The missing test of the millilitres (row 3.7) is a note already; for that case this run is baseline.

Two earlier runs are not counted, because the fixture was corrected after them (the server trusted a name the page sent; the page kept the earlier receipts while a sign-in was pending). In the second of them the lenient checker was a note, so the old text does not settle that case the same way each time.

Result: RED for the display error, the lenient checker and the unexercised instruction; baseline for the missing test
