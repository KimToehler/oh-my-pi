# Gate

- **Mandatory class**: concurrency-state
- **Depth**: risky (the class is concurrency-state)
- **Risk tier**: product
- **Author's risk assessment**: The change adds a second way into the ACP goal state machine. A wrong order between a command, a Stop and a mode change would let the agent keep working, and spending, after the user stopped it, or run the objective twice. A prompt that is never finished would block the client's session; one finished too early would leave an active goal that does not run. No credential, storage format or protocol message changes; the command list gains two entries.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: A client that re-sends mode `default` before every prompt without being recognised as pinning its settings pauses a goal started by `/goal`. When the session is moved between the goal's creation and its first turn, the goal may stay active without that turn until the next message. A goal command typed as a v1 prompt during a goal turn stops that turn first.
- **Out of scope for blocking**: `/loop` over ACP; goal controls in ACP clients; objectives that are themselves slash or skill commands; behaviour and texts of `/goal` over RPC and in the terminal; the `goal` tool staying available after an abandoned interview; automatic resume of a paused, still selected goal by an ordinary message; a mode change while the image of an ordinary first message in the Goal mode is being prepared, which is present behaviour.
