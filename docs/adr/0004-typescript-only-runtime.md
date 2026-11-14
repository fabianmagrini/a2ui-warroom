# ADR-0004: TypeScript-Only Runtime

**Status:** Accepted

## Context

The original design used Python for macros and A2A integration. Official TypeScript SDKs cover the required A2UI, MCP, and A2A capabilities.

## Decision

Use TypeScript and Node.js for the web app, orchestration, and protocol peers.

## Consequences

- Contracts and tooling are shared across processes.
- The system does not use or claim Python `@macro` support.
- Break-glass UI is constructed by a deterministic TypeScript surface factory.

## Alternatives

A Python orchestrator and a Python macro sidecar added cross-language complexity that was not essential to the product claim.
