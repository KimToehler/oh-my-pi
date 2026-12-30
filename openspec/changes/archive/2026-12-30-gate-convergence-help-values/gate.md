# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: the delivered change is one requirement text and one test; the script that records gate rounds stays byte-identical, so no gate can behave differently. The worst case is a requirement that still says something the script does not do, or a test that pins the wording of a Node message and fails after a Node update; the test therefore looks only for the option's name.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: a user who asks for help inside a malformed call gets one line that names the option instead of the usage text
- **Out of scope for blocking**: the behaviour and the messages of `gate-convergence.mjs`; an empty value such as `--repo=`; the second requirement of the spec
