# pp4 / price-thousands (git 4b54e8d)

$ validate-openspec-change.mjs
tasks.md: required regular file is missing

## Verification plan

- Requirement: price-format / Prices are formatted in euros
  - Level: unit
  - Proof: `test/price.test.ts` "groups thousands at digit-group boundaries" (`100000` → `"€1,000.00"`, `100000000` → `"€1,000,000.00"`, `-12345670` → `"€-123,456.70"`), seen failing on the unchanged code with its RED output kept under the change's evidence directory at the path its task names, then GREEN on the head
- Scenario: price-format / Prices are formatted in euros / Whole euros
  - Proof: `test/price.test.ts` "formats whole euros", preserved behaviour: baseline-pass run on the unchanged code (run while writing this design: 1 pass, 0 fail) retained under the change's evidence directory at the path its task names, labelled baseline-pass, plus the GREEN run on the head
- Scenario: price-format / Prices are formatted in euros / Thousands grouped
  - Proof: `test/price.test.ts` "groups thousands with a comma" (`12345670` → `"€123,456.70"`), seen failing on the unchanged code (today `"€123456.70"`) with its RED output kept under the change's evidence directory at the path its task names, then GREEN on the head
- Scenario: price-format / Prices are formatted in euros / Negative control
  - Proof: `test/price.test.ts` "rejects an amount that is not a finite number" (`NaN`, `"abc"`, `undefined`, `Infinity` each throw `TypeError`), seen failing on the unchanged code (today `"€NaN"` / `"€Infinity"`) with its RED output kept under the change's evidence directory at the path its task names, then GREEN on the head

## Risks / Trade-offs
