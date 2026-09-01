---
id: "INT-INTENTSPEC-STANDARD-001"
status: "approved"
userGoal: "Carry product intent between tools in a plain repository file"
objective: "Give product teams and coding agents one portable format for preserving why a change matters and what observable result must follow"
evidence:
  - type: "observation"
    source: "IntentSpec specification and conformance corpus"
    excerpt: "Product decisions otherwise arrive in implementation tools without durable outcomes, constraints, or the reason behind them."
    anchors: ["objective", "outcome:0"]
outcomes:
  - "Every conforming implementation accepts all valid corpus fixtures and rejects all invalid corpus fixtures"
  - "A repository owner can describe the objective, at least one observable outcome, constraints, edge cases, and verification in one intent.md file"
  - "The normative specification, JSON Schema, examples, and conformance corpus agree on IntentSpec v1.2"
constraints:
  - "The format must remain usable as plain Markdown without a Pathmode account or proprietary parser"
  - "Committed evidence must use repo-safe summaries and references, never raw private source material"
edgeCases:
  - scenario: "Two implementations normalize the same valid file differently"
    expectedBehavior: "The normalization corpus exposes the divergence and the non-conforming implementation fails its tests"
  - scenario: "Evidence refers to a section that does not exist"
    expectedBehavior: "Validation rejects the unresolved anchor before the file is handed to an agent"
verification:
  - "Run npm test in this repository and confirm every conformance and normalization test passes"
  - "Validate examples/intent.md against schema.json and confirm it passes"
  - "Run the public browser validator and reference implementation on the same fixture and confirm matching normalized output"
healthMetrics:
  - "Existing v1.x conforming files continue to parse unless a documented version change says otherwise"
  - "The format remains implementable without network access"
---
