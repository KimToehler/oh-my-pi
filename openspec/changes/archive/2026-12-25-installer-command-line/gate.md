# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: internal-tooling
- **Author's risk assessment**: the worst case is a deploy that stops because a valid call is refused; `scripts/deploy-local.sh` then leaves the live binary in place and says so. The opposite failure, an unknown argument that still installs, is today's behaviour. The script is run by hand and by the deploy, reaches no protected asset, and no supported contract outside the repository names its arguments.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: none (the change removes a silent path and adds none)
- **Out of scope for blocking**: a dry run or further options; the arguments of `scripts/deploy-local.sh`; findings in the installer's code outside its command-line block
