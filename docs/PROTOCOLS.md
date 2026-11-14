# Protocol Boundaries

## A2UI v1.0

A2UI is the only UI protocol. Every envelope must contain `"version": "1.0"`. Older messages are rejected and covered by negative contract tests.

The renderer registers the Basic Catalog v1.0 and the War Room catalog. Initial surfaces prefer inline components and data; later data and structural changes use their respective update messages.

Required message coverage:

- `createSurface`
- `updateComponents`
- `updateDataModel`
- `deleteSurface`
- `action`
- `callAgentFunction`
- `agentFunctionResponse`
- `callRendererFunction`
- `rendererFunctionResponse`
- `error`

## AG-UI

AG-UI frames run lifecycle, tool activity, state changes, and A2UI payload delivery. It must not reinterpret A2UI component or data semantics.

The stream uses the official `@ag-ui/core` v1 event discriminators. The server emits `RUN_STARTED` before investigation and `RUN_FINISHED` after the deterministic evidence is assembled. Each lifecycle event carries `threadId` and `runId`; the start event also advertises `PROTOCOL_VERSION`. A2UI messages are transported alongside the lifecycle as opaque protocol payloads and retain their own semantics.

| War Room transition | AG-UI event | A2UI effect |
|---|---|---|
| Trigger incident | `RUN_STARTED` | none |
| Telemetry arrives | trace/tool evidence | `createSurface` for the metric surface |
| Diagnosis assembled | state snapshot in the application stream | surface cards become visible |
| Approval is ready | `RUN_FINISHED` | interactive functions remain available |

The TanStack Start endpoint uses SSE. Events are written as individual frames, and the browser closes the `EventSource` on completion or component cleanup. A reconnect starts a fresh deterministic run; durable resume/deduplication is deferred to M2-05.

## MCP

The Start server is the MCP client. `telemetry-mcp` is a separate deterministic server exposing latency, recent-PR, and break-glass context tools.

Each call records:

- Tool name
- Redacted arguments
- Start and end time
- Outcome
- Trace context
- Whether returned fields bypassed model-visible input

## A2A

The Start server discovers and invokes TypeScript specialist agents through the official A2A SDK. Agent cards and task results are captured as redacted evidence.

The selected transport is official A2A JSON-RPC with agent-card discovery. See [ADR 0006](./adr/0006-use-a2a-json-rpc.md).

## Correlation

```ts
type TraceContext = {
  runId: string
  traceId: string
  spanId: string
  parentSpanId?: string
  protocol: 'ag-ui' | 'a2ui' | 'a2a' | 'mcp' | 'function'
  source: string
}
```

Adapters translate protocol-specific identifiers into this normalized context without discarding the original identifiers.

## Evidence handling

Evidence is captured at transport boundaries, redacted on the server, and then exposed to the inspector. Presentation events may summarize evidence but never replace it.

Representative valid and invalid fixtures belong under `tests/fixtures/<protocol>/`.
