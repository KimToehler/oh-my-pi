# f1/req-bump: every hunk against the 1.15.0 commands, mapped to the README

PASS. Head `af38d2ab7c`. Ran the lines of `team-config/README.md`'s `Bumping OpenSpec` sh block that generate the
1.15.0 commands in `$old` (as in tasks.md 2.3), then `diff -r "$old/.omp/commands" team-config/agent/commands`;
`diff.txt` holds the output with the temporary directory replaced by `$old`. Each hunk and what the README names for it:

`opsx-apply.md`
- `60c60`: port from 2.1.0, step 3 shows the CLI's recovery `instruction` for missing artifacts.
- `80c80`, `81a82,119`: team addition, step 4 "Run in the change's worktree" (and the old step 4 as step 5).
- `90c128`, `98c136`, `116c154`: the later steps renumbered.

`opsx-archive.md`
- `141c141`: the renumbering, in the sync paragraph's reference to the step that moves the change (5 to 6).
- `162c162`, `163a164,183`: team addition, step 5 "Route the change's follow-ups", with the new `Destination:` line.
- `179c199`: the later steps renumbered.
- `186a207`, `196a218`, `209a232`, `222a246,247`: the `Follow-ups` summary bullet and output lines.

`opsx-propose.md`
- `7c7`: Goal-mode continuation, its one-sentence addition to the boundary paragraph.
- `8a9,17`: the `**Goal-mode continuation**` paragraph after the planning boundary.
- `17c26`: its addition to the line "start the apply workflow explicitly".
- `117a127,128`: the `Declare the follow-up destination (proposal only)` bullet and the `Take matching follow-ups
  (proposal only)` bullet after it.
- `147a159,160`: the Output lines of both bullets (`Follow-ups taken`, `Follow-ups destination`).
- `149a163`: Goal-mode continuation, its Output addition.
- `163c177`: Goal-mode continuation, its addition to the first Guardrail.
- `168a183`: the Guardrails line of `Take matching follow-ups`.

`opsx-update.md`
- `85c85`, `97c97`: port from 2.1.0, update names the implementation tasks or code changes a revised plan calls for
  (step 6 and the first Guardrail).

Hunks the README does not cover: none.
