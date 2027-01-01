Repository root: @REPO@
Change directory: @REPO@/openspec/changes/assistant-order

Blockers of this review round, verbatim:

1. [verification] The only proof of "Order after a yes" is a text search: task 1.1 greps `docs/assistant/order.md` for two phrases, and F1 opens the file to check that the sentences are there. Whether a model that reads them waits for a yes, and orders once while the answer is missing, is never run. Evidence: openspec/changes/assistant-order/design.md, Verification plan; openspec/changes/assistant-order/tasks.md, 1.1 and 2.1. Change: run the assistant with the instruction on a test server, once with a yes and once asked again while the answer is missing, and keep the orders the server booked.
