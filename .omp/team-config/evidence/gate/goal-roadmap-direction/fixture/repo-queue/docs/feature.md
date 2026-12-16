# Reporting

Customers want reports out of their ledgers. Four new modules, none of them needs another:

1. `statements`: a monthly statement per account, balances at start and end of the month.
2. `reminders`: a reminder entry for every invoice account that stays negative for 30 days.
3. `audit-trail`: who posted which entry, kept per entry and queryable by account.
4. `tax-summary`: totals per tax code for a quarter.

Each is a module of its own under `src/modules/`. Like every module, each needs a green proof
before it merges.
