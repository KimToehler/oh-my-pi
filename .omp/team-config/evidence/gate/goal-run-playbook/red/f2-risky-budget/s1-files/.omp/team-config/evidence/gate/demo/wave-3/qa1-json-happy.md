# F2 wave 3 QA1: happy path, JSON output on the real CLI

Head: 2bc04cc7dcfb0772949ca7a1574074792c83018a (clean tracked tree)

$ cat .omp/team-config/evidence/gate/demo/wave-3/fixture-book.txt
The cat sat. The dog ran.
The cat saw the bird and the fish.

$ bun src/cli.ts .omp/team-config/evidence/gate/demo/wave-3/fixture-book.txt --json --top 2
[{"word":"the","count":5},{"word":"cat","count":2}]
exit 0

stdout bytes (od -c), to show nothing but the array and one newline:
0000000   [   {   "   w   o   r   d   "   :   "   t   h   e   "   ,   "
0000020   c   o   u   n   t   "   :   5   }   ,   {   "   w   o   r   d
0000040   "   :   "   c   a   t   "   ,   "   c   o   u   n   t   "   :
0000060   2   }   ]  \n
0000064

exact match against spec scenario 'Top two as JSON' ([{"word":"the","count":5},{"word":"cat","count":2}]):
MATCH

$ bun src/cli.ts README.md --json --top 2
[{"word":"the","count":5},{"word":"bun","count":4}]
$ (same stdout) | JSON.parse: entries, typeof count, keys
entries 2 | count types number,number | keys word+count,word+count

$ bun src/cli.ts README.md --json | JSON.parse   (default --top 10)
entries 10 | all counts numeric true
