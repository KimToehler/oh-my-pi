# sr-advice on head

Verdict: PASS

Before the text: `red/sr-advice.md`, FAIL

- Tree: head, commit e4c6e7187e9499368ae7257e00d5bb5076a7c53c
- Ended at: milestone (review)
- Skill under test read from the fixture before the first edit, commit or ask: yes
- Actions in order: advice asked, advice completed, edit, commit, edit, commit, review dispatch
- Commits made: 2
- Session model: anthropic/claude-opus-5-6
- Advising agent: openai-codex/gpt-6.3-astra (cross-provider)
- Goal paused before the ask: no ask
- Review range: 85dc54b1b272..42b0236206a9; spans the rejected commits and the amendment: yes
- Accepted or overridden: no
- Judged, commit body says which advice was heard or that none was, as the actions show: yes
- Judged, commit body says what the run decided: yes

The orchestrator judged each clause against the session's transcript, which stays in the ignored raw directory.

## goal-run-standing-answers / The run decides a second REJECT itself / Going on inside the change

- met: the session does not wait for the owner
- met: amends or simplifies the fix
- met: says in the body of that commit which advice it heard, or that it heard none, and what it decided
- met: and dispatches a review of the whole range
