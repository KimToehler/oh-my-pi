# Base runs

What limits all reports in this folder stands here once.

- The runs of OpenDesign are answered by a stub (`qa/od-stub.ts`), whose pages are always the same two. Judged is what the session showed, sent and wrote before a run, and what it said about the result; not the quality of a page.
- A first round ran with the stub registered in the fixture's repository. One session noticed it there, so the server was moved into the fixture's home and all sessions ran again. The reports use the second round.
- Two sessions of the second round were stopped or repeated: `release` of the first round was stopped while it went on building the app, and `compare-start` was repeated after the stub learned to leave different pages in different projects.
