# ADR-0005: Deterministic Baseline

**Status:** Accepted

## Context

Live LLM and cloud dependencies can make a short technical demo slow, expensive, or unreliable.

## Decision

The baseline demo uses deterministic fixtures behind real MCP and A2A boundaries. Live capabilities are optional later stages.

## Consequences

- The complete flow works offline.
- Protocol behavior remains authentic while domain data is predictable.
- Tests can use stable clocks, identifiers, and outputs.
- Live integrations must preserve the same contracts.

## Alternatives

Using live systems from the beginning was rejected because it reduced repeatability without being necessary to prove the protocols.
