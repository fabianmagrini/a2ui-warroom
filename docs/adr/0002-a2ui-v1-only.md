# ADR-0002: Require A2UI v1.0

**Status:** Accepted

## Context

The demo depends on bidirectional functions, mixed catalogs, and inline initial surface content.

## Decision

Accept and emit A2UI v1.0 only. Reject older versions rather than adding compatibility branches.

## Consequences

- Contracts and fixtures are simpler.
- Function behavior is explicit and correlated.
- Package compatibility must be proven and pinned.
- Negative tests cover older message versions.

## Alternatives

Supporting v0.9 would expand the state space without improving the intended demo.
