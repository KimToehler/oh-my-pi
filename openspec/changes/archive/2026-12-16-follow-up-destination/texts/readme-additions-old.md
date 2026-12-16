`team-config/agent/commands/opsx-{propose,explore,apply,update,sync,archive}.md` are the output of OpenSpec 1.15.0,
with four team additions: step 4 of `opsx-apply.md` ("Run in the change's worktree"), step 5 of `opsx-archive.md`
("Route the change's follow-ups"), the `Take matching follow-ups (proposal only)` bullet of step 6a in
`opsx-propose.md`, plus its Guardrails and Output lines, and the `**Goal-mode continuation**` paragraph after the
planning boundary of `opsx-propose.md` with its four one-sentence additions (to the boundary paragraph, the line
"start the apply workflow explicitly", the Output and the first Guardrail); the later steps of the first two are
renumbered, and `opsx-archive.md` also carries the `Follow-ups` summary bullet and output lines. They stay standalone
so each deploys on its own. OpenSpec 2.0 stopped generating command files and writes the same workflows only as
skills (`openspec-propose`, `openspec-apply-change`, …), so a bump no longer regenerates the commands.
