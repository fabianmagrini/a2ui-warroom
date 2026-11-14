# ADR-0003: Protocol-First Skeleton, Demo-First Expansion

**Status:** Accepted

## Context

A purely demo-first build could hide integration risks until late. A fully protocol-first build could spend the schedule on infrastructure without delivering a convincing experience.

## Decision

Cross each real protocol boundary once in a minimal walking skeleton, freeze the contracts, then prioritize the deterministic operator experience.

## Consequences

- Early work produces integration evidence rather than visual polish.
- Later UI work uses established boundaries.
- The walking-skeleton integration test is a milestone gate.

## Alternatives

Pure demo-first and full protocol-first approaches were rejected as unbalanced for the project.
