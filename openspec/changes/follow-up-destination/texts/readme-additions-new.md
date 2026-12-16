`team-config/agent/commands/opsx-{propose,explore,apply,update,sync,archive}.md` are the output of OpenSpec 1.15.0,
with five team additions: step 4 of `opsx-apply.md` ("Run in the change's worktree"), step 5 of `opsx-archive.md`
("Route the change's follow-ups"), the `Take matching follow-ups (proposal only)` bullet of step 6a in
`opsx-propose.md`, plus its Guardrails and Output lines, the `Declare the follow-up destination (proposal only)`
bullet before it, plus its Output line, and the `**Goal-mode continuation**` paragraph after the planning boundary
of `opsx-propose.md` with its four one-sentence additions (to the boundary paragraph, the line "start the apply
workflow explicitly", the Output and the first Guardrail); the later steps of the first two are renumbered, and
`opsx-archive.md` also carries the `Follow-ups` summary bullet and output lines. They stay standalone so each deploys
on its own. `diff -r "$old/.omp/commands" team-config/agent/commands` after the commands below shows each of them,
with the ports named at the end of this section. OpenSpec 2.0 stopped generating command files and writes the same
workflows only as skills (`openspec-propose`, `openspec-apply-change`, …), so a bump no longer regenerates the
commands.
