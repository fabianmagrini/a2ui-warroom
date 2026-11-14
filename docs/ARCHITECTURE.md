# Architecture

## Context

The War Room is a TypeScript system that demonstrates four protocols without relying on production services:

- A2UI v1.0 describes and updates native React UI.
- AG-UI carries run and lifecycle events.
- MCP exposes deterministic telemetry tools.
- A2A delegates diagnosis to specialist processes.

## Containers

```text
Browser
  │ SSE and HTTP POST
  ▼
TanStack Start
  ├── React War Room
  ├── A2UI renderer and custom catalog
  ├── scenario orchestrator
  ├── A2UI Agent SDK
  ├── event journal and redaction
  ├── MCP client ─────────► telemetry-mcp
  └── A2A client ─────────► db-agent / release-agent
```

TanStack Start is both the web framework and authoritative orchestrator. MCP and A2A peers remain separate processes to preserve real protocol boundaries.

## Responsibility boundaries

### Browser

- Renders registered A2UI components.
- Maintains A2UI surface state.
- Sends actions and function messages.
- Executes permitted renderer functions.
- Displays redacted evidence.

The browser never calls MCP or A2A peers directly.

### TanStack Start server

- Owns incident state and scenario sequencing.
- Negotiates A2UI v1.0 renderer capabilities.
- Compiles Express into validated transport messages.
- Emits AG-UI lifecycle events.
- Invokes MCP tools and A2A specialists.
- Correlates function calls and responses.
- Redacts evidence before browser delivery.

### Protocol peers

- Telemetry MCP owns deterministic tools and fixture data.
- DB agent owns database diagnosis.
- Release agent owns release correlation.
- Peers return domain results, not React components or browser code.

## Dependency rules

```text
UI → feature APIs → server orchestration → protocol adapters → SDKs
```

Forbidden dependencies:

- UI → MCP/A2A SDK
- protocol service → React UI
- shared contract package → application route
- fixture package → live network client

These rules should become lint-enforced during scaffolding.

## State ownership

| State | Owner |
|---|---|
| Route, incident ID, drawer, mode | TanStack Router |
| Snapshots and command mutations | TanStack Query |
| Surface tree and data model | A2UI MessageProcessor |
| Incident workflow | Start server |
| Raw and normalized trace events | Event journal |
| Deterministic domain data | Scenario package and peers |

## Reliability model

- Every run has stable run and trace identifiers.
- Every function response preserves its call identifier.
- SSE reconnection must not duplicate applied state.
- Event processing is idempotent where possible.
- Peer calls have explicit deadlines and structured errors.
- Reset deletes server and renderer session state.

## Security model

Model-visible input, server-hydrated context, browser-visible data, and raw operational data are separate trust zones. Sensitive context is fetched after model-visible processing, then reduced and redacted before browser delivery.

## Architecture changes

Changes to runtime ownership, protocol selection, dependency direction, or trust boundaries require an ADR.
