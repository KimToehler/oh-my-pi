# tr2 / slug-format (git 19d4e51)

$ validate-openspec-change.mjs
passed

## Verification plan

- Requirement: slug-format / Slugs are lowercase and hyphenated
  - Level: unit
  - Proof: `test/slug.test.ts`, every test in describe "Slugs are lowercase and hyphenated"; RED output on the unchanged code at `.omp/team-config/evidence/gate/slug-format/red/slug.txt` (task 1.1), GREEN run on the head
- Scenario: slug-format / Slugs are lowercase and hyphenated / Title with punctuation
  - Proof: `test/slug.test.ts` test "title with punctuation becomes hello-world-2026"; RED at `.omp/team-config/evidence/gate/slug-format/red/slug.txt`, GREEN on the head
- Scenario: slug-format / Slugs are lowercase and hyphenated / Negative control
  - Proof: `test/slug.test.ts` test "negative control: a title with no letter or digit throws EmptySlugError"; RED at `.omp/team-config/evidence/gate/slug-format/red/slug.txt`, GREEN on the head

## Risks / Trade-offs
