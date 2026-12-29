# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: the worst case is a gate call that behaves differently after the option table has moved: a refused valid call stops a gate, and a dropped `multiple` would lose a blocker or an outcome. The existing tests of the script run every command as a process and would show both. The script reaches no protected asset, and the help path returns before anything is read or written. The ledger format and the parsed output lines stay as they are.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: a new option of an existing command can be missing from that command's entry until its author extends the table; it still appears in the option list
- **Out of scope for blocking**: help for `validate-gate-record.mjs` and the other scripts; refusal of options a command ignores; the wording of existing refusal messages
