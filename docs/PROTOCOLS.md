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

The compatibility spike will document the exact event mapping. Until then, event names in the specification are requirements rather than verified SDK APIs.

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

JSON-RPC versus REST remains a compatibility-spike decision. Do not create a private imitation transport.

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
