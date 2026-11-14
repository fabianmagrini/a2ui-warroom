# ADR 0006: Use A2A JSON-RPC

## Status

Accepted.

## Decision

The Start server discovers each specialist through its A2A agent card and invokes it with the official `@a2a-js/sdk` JSON-RPC client. Each specialist runs in a separate Node.js process.

## Rationale

JSON-RPC is the SDK's interoperable A2A v1 path and preserves agent-card discovery, task identifiers, status, and artifacts without inventing a private REST transport. The deterministic demo data changes the implementation behind the agent, not the protocol boundary.

## Consequences

- Ports 10001 and 10002 host independent A2A peers.
- Protocol failures remain observable network failures.
- Agent cards and task results can be captured as redacted evidence.
