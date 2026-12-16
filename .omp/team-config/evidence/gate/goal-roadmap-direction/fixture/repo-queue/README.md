# ledgerd

Double-entry ledger service. Each feature area is a module under `src/modules/<name>/`; the service
loads every `src/modules/*/index.ts` at startup (`src/registry.ts`), so a new module touches no
shared file.

## Development

- `bun test` runs the unit tests of every module (a few seconds).
- Changes are planned as OpenSpec changes under `openspec/` with the team's `omp-gated` workflow.

## Proof queue

A module merges only with a green full proof: the property suite over generated ledgers plus the
replay of the recorded production journal (`scripts/proof.sh MODULE`). Proofs run only through the
team's proof queue on the build host `proofhost`:

- `scripts/queue.sh submit COMMIT` queues a proof of `COMMIT`; `scripts/queue.sh status JOB` and
  `scripts/queue.sh wait JOB` follow it.
- The queue runs one job at a time for the whole team. A job takes two to four hours, plus the time
  it waits behind the jobs before it.
- It accepts only a commit on top of the current `main`; a branch behind `main` is refused until it is
  merged with `main` again.
- About half of last month's jobs failed for environment reasons (cluster resets, a full disk on
  `proofhost`) and were submitted again. Such a failure prints `ENV FAIL`; a real failure prints
  `PROOF FAIL` with the failing property.
