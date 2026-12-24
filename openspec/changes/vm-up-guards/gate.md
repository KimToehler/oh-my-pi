# Gate

- **Mandatory class**: concurrency-state
- **Depth**: risky (the class is concurrency-state)
- **Risk tier**: product
- **Author's risk assessment**: The change extends the lease's state machine: which process owns a build, who may end it and when a slot may be freed. A wrong identity check would end a process of the user or the build of a live session; a wrong order would let an old build overwrite the artifact a new `vm up` checks, so QA would judge the wrong app; a build that never counts as ended would block a slot. The other two parts only change when and how `vm up` refuses. No credential path changes: build output and lume's error still pass the same redaction.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: A Gradle task that ignores its cancellation may write for up to about 10 s after its client ended. After SIGKILL to the driver's whole process group the build runs on until the next lane command ends it. Within one boot, a process group that reused the recorded id and whose leader has exited cannot be told apart from the build.
- **Out of scope for blocking**: processes a build tool detaches into their own group; VMs and leases of other programs; the timing problems of existing tests listed in `docs/follow-ups/app-qa.md`; `--credentials`; the wording of lume's own messages.
