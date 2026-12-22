# Removed gate evidence

8800 raw evidence files (59 MB) were removed from the working tree on 2026-12-22. The last commit that holds all of them is `4fc13e1fcda76dcbee8a2a0f1d43418d354f9728`.

Kept: gate records, every file a record binds, files and folders that a bound report cites, files linked from code or docs, and the evidence of changes that were open that day.

A path that no longer resolves can be restored from that commit:

```sh
git show 4fc13e1fcda76dcbee8a2a0f1d43418d354f9728:<path>
```

A few session captures that a report cites were removed as well.
