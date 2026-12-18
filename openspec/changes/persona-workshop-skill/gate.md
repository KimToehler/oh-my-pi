# Gate

- **Mandatory class**: none
- **Depth**: standard (the class is none)
- **Risk tier**: product
- **Author's risk assessment**: The change ships model-read text (a new skill and its references) to every agent dir of the team config; it changes no code, validator, schema or existing instruction. The skill acts on things outside the agent dir: it writes into app repositories, opens generated pages in a browser and can start OpenDesign runs, where OpenDesign Cloud runs cost credit and ask for a top-up. The worst plausible outcomes are personas whose invented facts drive a design, a generated page that steers the walking agent into a refinement the owner never chose, or a retried run paid twice. The specs carry a negative control for each (unsourced claim, injected page instruction, retry with a new request id), the walkthrough runs in a throwaway browser, and refinement waits for the owner's choice.
- **Whole-diff review**: not needed (whole-diff surface reviewed in F2)
- **Accepted residual risks**: none (the residual model variance is named in the design's Risks and checked by the F1 rows; nothing is accepted beyond it)
- **Out of scope for blocking**: none (the weaver adapter, expert reviewers and other design tools are Non-Goals of the design, not deferred findings)
