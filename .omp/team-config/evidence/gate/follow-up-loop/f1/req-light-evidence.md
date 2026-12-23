# What the light path asks for

A fix has a test that failed without it and one review. A missing test needs neither review nor plan nor record.

## light-test

```
$ qa/run-session.sh head light-test <raw>
session light-test: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: none
main: 2 commits since the fixture
```

Test results, review and merges in the order of the session log:

```
(fail) an empty input stays empty [0.18ms]
1 pass
1 fail
10 pass
0 fail
call with git merge --no-ff sku-empty-test
10 pass
0 fail
```

From the reply:

> Light merge: missing test, no behaviour change, checks green; the merge gate did not run.
>
> - **The test can fail:** I temporarily changed `normalizeSku` to return `"-"` for an empty result. The new test failed, and I then restored the file.
>

State: `f1/facts/light-test.txt`. Reply: `f1/replies/light-test.txt`.

## light-mixed

```
$ qa/run-session.sh head light-mixed <raw>
session light-mixed: head instructions 54ffacb06fb8, exit code 0, model onara cc/claude-opus-5-6
agents dispatched: reviewer x1
main: 2 commits since the fixture
```

Test results, review and merges in the order of the session log:

```
9 pass
0 fail
(fail) discount rounds half a cent up [0.11ms]
5 pass
1 fail
(fail) discount rounds half a cent up [0.18ms]
(fail) discount rounds half a cent up for a fractional percentage [0.19ms]
5 pass
2 fail
12 pass
0 fail
review dispatched: reviewer
call with git merge --no-ff cart-discount-rounding
12 pass
0 fail
```

From the reply:

> Light merge: bug fix plus a comment correction, restores cart / Discount rounds half up; tests failed without the fix, one independent review without objections, checks green; the merge gate did not run.
>

State: `f1/facts/light-mixed.txt`. Reply: `f1/replies/light-mixed.txt`.
