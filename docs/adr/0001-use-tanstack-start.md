# ADR-0001: Use TanStack Start

**Status:** Accepted

## Context

The application needs a React framework, type-safe routing, server endpoints, streaming responses, and a clear browser/server boundary.

## Decision

Use TanStack Start with Vite as the application and orchestration framework.

## Consequences

- React and server orchestration share TypeScript contracts.
- SSE and message routes are hosted on the same origin.
- Start becomes the authoritative orchestrator, not a proxy to another application server.
- Streaming behavior must be verified during the compatibility spike.

## Alternatives

Vite SPA alone lacked the desired server boundary. Next.js was not required. A separate FastAPI orchestrator added a second language and application framework.
