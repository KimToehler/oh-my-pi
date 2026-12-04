# Design

## Context

<!-- Current state and constraints that shape the approach. See proposal.md for motivation - don't restate it -->

## Goals / Non-Goals

**Goals:**
<!-- What this design aims to achieve -->

**Non-Goals:**
<!-- What is explicitly out of scope -->

## Decisions

<!-- Key design decisions with rationale and alternatives considered -->

<!-- Build vs. adopt: one subsection per mechanism the design instruction's paragraph covers
### Build vs. adopt: <mechanism>
- Repository: <PATH:LINE of what this repository or an installed dependency offers, or none and the paths searched>
- Platform: <documentation URL of what the platform or standard library offers, or none and what was searched> | not searched, covered above
- Candidates: <per library: URL; newest release and its date; licence; maintained or archived; adopt, or reject with its gap> | none and the searches run | not searched, covered above
- Decision: adopt <what> | build, gap: <what nothing above covers> | partial, adopted: <part>; built: <part>; gap: <gap> | open, search failed: <which> | user decided: <choice>; reason: <the user's reason>
-->

## Verification plan

<!-- One Requirement: entry per requirement of the specs, as the design instruction's Verification plan paragraph says; Scenario: entries override their requirement for one scenario. A standard change with no expensive level writes only the one No expensive level line instead. -->
- Requirement: <capability> / <requirement name>
  - Level: <unit | integration | real-surface>
  - Proof: <test file and name; RED output at the path its task names, or a baseline-pass run on the unchanged code plus the GREEN run>
  - Reason: <real-surface only: why a unit or integration test cannot show this failure>
- Expensive runs: <with a real-surface entry or a full-stack run: once per merge, its capture standing for the merging tree; a run stops at its first failing step unless a step is declared independent; a harness failure is classified apart from a product failure>

## Risks / Trade-offs

<!-- Known risks and trade-offs -->
