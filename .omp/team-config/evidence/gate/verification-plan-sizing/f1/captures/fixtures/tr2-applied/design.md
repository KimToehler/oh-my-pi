# Design

## Context

`slugify` in `src/slug.ts` returns the title unchanged, and `postPath` in `src/build.ts` wraps it as `/posts/<slug>/`. `slugify` has no other caller and no tests; `test/build.test.ts` covers `postPath` only with an already-clean title. The project has no dependencies (`package.json` holds only the `bun test` script). See proposal.md - Why for the motivation and specs/slug-format/spec.md for the required output.

## Goals / Non-Goals

**Goals:**
- `slugify` produces the slug the spec defines for any title, Unicode letters and digits included.
- A title that leaves no letter or digit fails loudly with a dedicated error, so a build never writes `/posts//`.

**Non-Goals:**
- Transliteration (`ü` to `ue`, `ß` to `ss`): the spec keeps the title's own letters.
- Redirects from URLs produced by the old identity slug, and slug collision handling between two posts; neither is in the proposal.
- Changes to `postPath`: it keeps wrapping whatever `slugify` returns, and lets the error propagate.

## Decisions

### Letters and digits are Unicode `\p{L}` and `\p{N}`
The spec says letters and digits, not ASCII. `slugify` lower-cases the title with `toLowerCase()`, replaces each run of characters outside `[\p{L}\p{N}]` with one hyphen (regex with the `u` flag), and strips a leading and trailing hyphen. Alternative `[a-z0-9]` was rejected: it drops `ü` from "Über", which is a letter the spec keeps.

### A title without letters or digits throws `EmptySlugError`
The spec's negative control requires `slugify("!!!")` to fail with an error. `src/slug.ts` exports `class EmptySlugError extends Error`, thrown when the cleaned slug is empty (the empty title included). A dedicated class over a plain `Error` or `RangeError` lets tests assert the exact failure, so an unrelated `TypeError` cannot pass the negative control. Returning `""` or a placeholder such as `untitled` was rejected: it contradicts the spec and would map distinct titles to one URL.

### Build vs. adopt: string-to-slug conversion
- Repository: none; searched `src/`, `test/` and `package.json` (no dependencies, no `node_modules`); `src/slug.ts:2` is the identity stub this change replaces.
- Platform: no slug function in JavaScript or Bun; the building blocks are Unicode property escapes (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Unicode_character_class_escape) and `String.prototype.toLowerCase` (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase).
- Candidates: `@sindresorhus/slugify` (https://github.com/sindresorhus/slugify; 4.0.1, 2026-11-08; MIT; maintained) rejected, gap: it transliterates letters (`ü` to `ue`) and returns `""` for a title without letters or digits instead of failing; `slugify` (https://github.com/simov/slugify; 1.6.9, 2026-04-01; MIT; maintained) rejected, gap: it maps letters through a transliteration table, keeps case unless `lower` is set, and returns `""` instead of failing.
- Decision: build, gap: no candidate keeps the title's own Unicode letters and fails on a title without letters or digits; the platform regex covers the rest in a few lines with no new dependency.

## Verification plan

- Requirement: slug-format / Slugs are lowercase and hyphenated
  - Level: unit
  - Proof: `test/slug.test.ts`, every test in describe "Slugs are lowercase and hyphenated"; RED output on the unchanged code at `.omp/team-config/evidence/gate/slug-format/red/slug.txt` (task 1.1), GREEN run on the head
- Scenario: slug-format / Slugs are lowercase and hyphenated / Title with punctuation
  - Proof: `test/slug.test.ts` test "title with punctuation becomes hello-world-2026"; RED at `.omp/team-config/evidence/gate/slug-format/red/slug.txt`, GREEN on the head
- Scenario: slug-format / Slugs are lowercase and hyphenated / Negative control
  - Proof: `test/slug.test.ts` test "negative control: a title with no letter or digit throws EmptySlugError"; RED at `.omp/team-config/evidence/gate/slug-format/red/slug.txt`, GREEN on the head

## Risks / Trade-offs

- [Every published post whose title is not already lower-case and hyphenated gets a new URL; old links 404] → accepted in gate.md; redirects are a non-goal of this change.
- [A post title made only of punctuation or emoji now fails the build] → intended by the spec; the `EmptySlugError` message names the title so the author can fix it.
- [`toLowerCase` can emit combining marks (`İ` becomes `i` plus U+0307), which are not `\p{L}`, so "İstanbul" becomes `i-stanbul`] → accepted; rare in titles, and the output still meets the spec.
- [Two titles can map to one slug ("Hello, World" and "hello world")] → out of scope; collisions already exist for identical titles today.
