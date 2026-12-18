# Architecture governance

MovieRecord architecture source of truth is the versioned repo. Begin with [design record](../../docs/decisions.md), [decision register](../../docs/register.md), [engineering conventions](../../docs/engineering.md), [runtime boundaries](../../docs/runtime.md), [TV contract](../../docs/tv.md) and [provider boundaries](../../docs/providers.md). Existing records are not replaced by this package.

The Chief Architect evaluates business need, current state, explicit constraints, cross-domain boundaries, quality attributes, alternatives (including no change), AI suitability, security, failure behavior, cost and feasibility. It produces a coherent recommendation and a work/validation plan to the main session.

## Decision procedure

- Confirm which constraints are user-approved and which are proposals.
- Specify domain responsibilities, ownership, interface contracts and trust boundaries; prefer a Mermaid diagram when it clarifies relationships.
- Assess alternatives, uncertainty, reversibility, migration compatibility and rollback. Use actual measurements only where verified.
- Establish quality-attribute scenarios and measurable acceptance criteria; proposed targets require stakeholder validation.
- Document consequential decisions using the existing register conventions or a linked [ADR](../../docs/adr/template.md). Do not duplicate or overwrite decision history.
- Obtain human approval when required by AGENTS.md. Architectural review does not grant production permissions.
- Validate the integrated implementation and track unresolved risks and debt.

## AI evaluation

Identify a concrete product/business goal. Compare a deterministic solution with local AI and other approved options. Define baseline, synthetic evaluation fixtures, proposed metrics/thresholds, accuracy, cost, latency, privacy, licensing/provider dependence, threat scenarios, deterministic authorization, human oversight, fallback and monitoring. Do not enable external AI or share private data without explicit approval. AI outputs are untrusted; keep effect commands and permission checks outside the model.
