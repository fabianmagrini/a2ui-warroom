# Cloud Incident War Room — MVP Specification

## 1. Product Goal

Build a demo-ready cloud incident War Room showing how A2UI v1.0, AG-UI, A2A, and MCP work together in a TypeScript application.

The product must tell a clear 90-second incident story and provide verifiable protocol evidence. The initial implementation uses deterministic fixtures so it is repeatable and independent of an LLM or external cloud service.

### Demo narrative

1. The operator triggers incident `INC-904`.
2. Telemetry shows checkout latency and database-pool saturation.
3. A database specialist diagnoses connection-pool exhaustion.
4. A release specialist correlates the regression with PR `#4821`.
5. The operator adjusts canary traffic and sees the projected blast radius.
6. The application securely hydrates a break-glass approval surface.
7. The operator approves rollback and copies the rollback command.
8. The incident transitions to `MITIGATED`.

The Protocol Inspector explains what happened across A2UI, AG-UI, A2A, and MCP during the same run.

## 2. Delivery Strategy

The project follows a **protocol-first skeleton, demo-first expansion** strategy.

### Stage A — Protocol-first skeleton

Establish one minimal interaction through the real protocol boundaries before building the full War Room. It must prove:

- A2UI v1.0 capability negotiation and React rendering.
- An AG-UI run and event stream.
- A real MCP request to a separate telemetry process.
- A real A2A request to a separate specialist process.
- Express compilation through the official TypeScript A2UI Agent SDK.
- Renderer-to-agent and agent-to-renderer function calls.
- Capture of raw, redacted protocol evidence.

### Stage B — Demo-first expansion

After the skeleton passes its integration test, freeze its contracts and build the complete deterministic incident narrative through those boundaries.

### Stage C — Optional live capabilities

Live LLM generation, production telemetry, authentication, persistence, and real cloud integrations are deferred until the deterministic demo is complete.

## 3. Architectural Principles

1. **A2UI v1.0 only.** No v0.8, v0.9, or v0.9.1 compatibility paths.
2. **TypeScript throughout.** The web app, orchestration, MCP service, and A2A agents run on Node.js.
3. **Real protocol boundaries.** MCP and A2A peers run as separate processes even with deterministic data.
4. **Deterministic by default.** The complete demo works without an LLM or external network.
5. **One authoritative event journal.** Status and inspector views derive from the same evidence.
6. **Secure server hydration.** Sensitive operational context never enters model-visible input.
7. **Thin transport layer.** AG-UI carries lifecycle events and A2UI payloads without a private UI protocol.
8. **Observable failures.** Timeouts, invalid messages, and unavailable peers are visible and recoverable.

## 4. Technology Stack

### Main application (`apps/web`)

- TanStack Start with Vite
- React 19 and TypeScript
- TanStack Router with file-based routes
- TanStack Query for snapshots and command mutations
- Zod for runtime validation
- Tailwind CSS, shadcn/ui, and Radix primitives
- Lucide React, Recharts or lightweight SVG, and Sonner
- `@a2ui/react`
- `@a2ui/web_core` v1.0 entry points
- `@a2ui/agent`
- AG-UI TypeScript packages

### Protocol services

- `@modelcontextprotocol/sdk`
- `@a2a-js/sdk`
- Node.js 20 or newer, subject to the compatibility spike
- Zod schemas for application-level contracts

### Tooling

- pnpm workspace
- Vitest and Testing Library
- Playwright
- ESLint and Prettier, or Biome, selected during scaffolding

Exact versions are pinned only after the compatibility spike succeeds.

## 5. System Topology

```text
┌──────────────────────────────────────────────────────────────────────┐
│ apps/web — TanStack Start                                           │
│                                                                      │
│  React War Room                  Protocol Inspector                  │
│  • A2UI v1.0 surface            • Raw protocol evidence             │
│  • Custom React catalog         • Normalized waterfall              │
│  • Operator interactions        • Express vs wire output            │
│                                                                      │
│  Start server                                                       │
│  • AG-UI stream and message routes                                  │
│  • Scenario orchestrator and A2UI Agent SDK                         │
│  • MCP and A2A clients                                              │
│  • Trace collection and redaction                                   │
└───────────────────────┬───────────────────────┬──────────────────────┘
                        │ MCP                   │ A2A v1.0
                        ▼                       ▼
┌───────────────────────────────┐   ┌─────────────────────────────────┐
│ services/telemetry-mcp        │   │ services/db-agent              │
│ • deterministic metrics       │   │ • DB saturation diagnosis      │
│ • recent PR fixtures          │   └─────────────────────────────────┘
│ • break-glass context         │   ┌─────────────────────────────────┐
└───────────────────────────────┘   │ services/release-agent         │
                                    │ • release and PR correlation    │
                                    └─────────────────────────────────┘
```

The browser communicates only with TanStack Start. The Start server calls MCP and A2A peers.

## 6. Repository Structure

```text
a2ui-warroom/
├── apps/web/src/
│   ├── routes/
│   ├── features/war-room/
│   │   ├── a2ui/
│   │   ├── components/
│   │   ├── events/
│   │   ├── hooks/
│   │   └── schemas/
│   ├── server/
│   │   ├── a2ui/
│   │   ├── ag-ui/
│   │   ├── orchestration/
│   │   ├── mcp/
│   │   └── a2a/
│   └── components/ui/
├── services/
│   ├── telemetry-mcp/
│   ├── db-agent/
│   └── release-agent/
├── packages/
│   ├── contracts/
│   ├── a2ui-catalog/
│   ├── scenario/
│   └── observability/
├── tests/
│   ├── protocol/
│   └── e2e/
└── pnpm-workspace.yaml
```

## 7. Application Routes and State

### Routes

```text
/                              Redirect to the demo incident
/incidents/$incidentId         Main War Room
/about                         Optional architecture explanation
```

Typed search parameters hold shareable view state:

```text
/incidents/INC-904?inspector=a2ui&drawer=open&mode=scripted
```

### State ownership

- **TanStack Router:** incident ID, inspector tab, drawer state, and demo mode.
- **TanStack Query:** initial snapshot and command mutations.
- **A2UI MessageProcessor:** surface, component, and data-model state.
- **Event journal:** ordered events, traces, and connection status.
- **Local React state:** ephemeral presentation details.

High-frequency SSE events are not modeled as individual Query cache entries.

## 8. Transport and Incident Contracts

### Browser-facing routes

```text
GET  /api/incidents/$incidentId/stream
POST /api/incidents/$incidentId/messages
POST /api/incidents/$incidentId/reset
GET  /api/health
```

- Server-to-browser traffic uses SSE.
- Browser-to-server A2UI messages use HTTP POST.
- AG-UI provides run, state, and tool lifecycle framing.
- A2UI v1.0 messages are carried without semantic rewriting.

### Incident state machine

```text
IDLE
  → INVESTIGATING
  → DIAGNOSED
  → SIMULATING
  → AWAITING_APPROVAL
  → ROLLING_BACK
  → MITIGATED
```

Reset returns the run to `IDLE` and clears surfaces, traces, slider state, approvals, and derived results.

## 9. A2UI v1.0 Contract

Every A2UI envelope contains `"version": "1.0"`. Older versions are rejected rather than coerced.

### Agent-to-renderer behavior

The application uses:

- `createSurface`
- `updateComponents`
- `updateDataModel`
- `deleteSurface`
- `callRendererFunction`
- `agentFunctionResponse`

The initial `createSurface` includes its component tree and data model where supported. Later metric and incident changes use `updateDataModel`; structural UI changes use `updateComponents`.

### Renderer-to-agent behavior

The application handles:

- `action`
- `callAgentFunction`
- `rendererFunctionResponse`
- `error`

Function responses preserve the originating `functionCallId`.

### Catalogs

The renderer registers:

1. A2UI Basic Catalog v1.0.
2. `https://demo.internal/catalogs/warroom/v1`.

A surface may mix components from both catalogs. Custom child references use the official A2UI `ComponentId` and `ChildList` schema references.

## 10. War Room Catalog

### `MetricSparkline`

- Props: `title`, `unit`, `thresholdMs`, and `seriesPath`.
- Renders a dark operational metric card with a latency series and SLA threshold.
- Reads the series from the A2UI data model.

### `DiffSnippetCard`

- Props: `prTitle`, `author`, `filePath`, and `diffText`.
- Renders a unified diff for PR `#4821`.
- Highlights `poolTimeoutMs: 5000` changing to `150`.

### `BlastRadiusGauge`

- Props: `errorRate`, `replicasAffected`, and `status`.
- Updates from deterministic agent-function results.
- Clearly represents safe, warning, and critical projections.

## 11. Bidirectional Functions

### Agent function: `estimate_blast_radius`

Arguments:

- `prId: string`
- `trafficPct: number`

The function is declared in the catalog without a renderer implementation. A canary slider interaction routes it as `callAgentFunction` to a deterministic Start server handler. It returns `agentFunctionResponse` with projected error rate and affected replicas and uses no LLM tokens.

Slider traffic is controlled while keeping perceived local feedback below 100 ms.

### Renderer function: `copy_kubectl_cmd`

Arguments:

- `command: string`
- `toastMessage: string`

The browser implementation writes to the clipboard, displays a toast, and returns `rendererFunctionResponse` with success or error. The orchestrator does not advance the rollback flow until it receives the response.

## 12. Secure Break-Glass Hydration

The TypeScript implementation does not claim to use the Python-only A2UI `@macro` or `MacroExpander`.

Instead, the Start server uses a deterministic surface factory:

```ts
createBreakGlassApprovalSurface({
  incidentId,
  targetPr,
  rbacContext,
})
```

Flow:

1. The scenario or future LLM requests break-glass approval.
2. Start calls `get_breakglass_rbac_context` through MCP.
3. The server creates validated A2UI v1.0 messages with the hydrated context.
4. React receives only registered Basic and War Room components.

Security requirements:

- Cluster context and approval hashes never enter model-visible input.
- Sensitive values are redacted from inspector evidence where appropriate.
- Server-hydrated fields are marked `Bypassed LLM Prompt`.
- Tests prove sensitive values are absent from Express source and model fixtures.

## 13. Deterministic MCP Service

`services/telemetry-mcp` exposes:

- `get_latency_metrics(service, region)`: 20 points rising from about `140 ms` to `4,820 ms`, plus pool saturation of `98/100`.
- `get_recent_prs(repo)`: PR `#4821`, its metadata, and diff.
- `get_breakglass_rbac_context(incident_id)`: masked cluster identifier, namespace, audit token ID, and mock approval hash.

The data is deterministic, but the application uses a real MCP client/server connection.

## 14. A2A Specialists

The project uses the official TypeScript/JavaScript A2A SDK.

### DB specialist

- Runs separately and advertises an A2A agent card.
- Receives incident and telemetry context.
- Returns a structured pool-exhaustion diagnosis.

### Release specialist

- Runs separately and advertises an A2A agent card.
- Receives incident and repository context.
- Returns PR correlation and diff metadata.

The skeleton needs only the DB specialist. The release specialist is added during expansion. A2A JSON-RPC versus REST is selected during the compatibility spike.

## 15. Protocol Inspector

The inspector maintains two layers.

### Evidence layer

- Immutable copies of actual protocol traffic.
- Redaction before browser delivery.
- Correlation identifiers and timestamps.
- Express source and compiled A2UI wire output.

### Presentation layer

- A normalized event timeline.
- Readable labels and durations.
- Protocol provenance badges.
- A causal waterfall.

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

### Inspector tabs

1. **A2UI:** Express input, compiled v1.0 wire messages, and token comparison.
2. **AG-UI:** lifecycle, state changes, tool calls, and function latency.
3. **A2A & MCP:** delegation and tool-call waterfall with provenance.

## 16. Milestones

### Milestone 0 — Compatibility spike

- Pin compatible package versions.
- Render one Basic Catalog and one custom component.
- Verify Start SSE streaming without buffering.
- Select the A2A transport.
- Record valid fixtures for every boundary.
- Document SDK limitations and workarounds.

If the spike fails, revise the architecture before proceeding.

### Milestone 1 — Protocol walking skeleton

1. User starts a protocol check.
2. Start emits an AG-UI run event.
3. Start calls telemetry through MCP.
4. Start invokes the DB specialist through A2A.
5. Start compiles a real Express block.
6. React renders the A2UI v1.0 surface.
7. An action returns to the server.
8. Both function directions are exercised.
9. Inspector displays the actual trace.

Acceptance:

- All protocols cross real process boundaries.
- Basic and custom components render on one surface.
- A v0.9 fixture is rejected.
- One integration test covers the complete path.
- Peer failure produces a visible, recoverable error.

### Milestone 2 — Incident narrative

- Add the complete state machine.
- Add metric, diagnosis, and PR surfaces.
- Add canary simulation and blast-radius results.
- Add secure break-glass hydration.
- Add rollback and mitigation.

### Milestone 3 — Inspector and presentation polish

- Complete all inspector tabs.
- Add reset and rehearsal controls.
- Add loading, timeout, reconnection, and partial-stream states.
- Complete responsive and accessibility treatment.

### Milestone 4 — Demo hardening

- Add the full Playwright scenario.
- Test failure paths and duplicate events.
- Verify redaction and secret isolation.
- Verify one-command startup.
- Rehearse the 90-second flow.

## 17. Testing Strategy

### Contract tests

- Express compiles to expected A2UI v1.0 messages.
- All A2UI messages validate against v1.0 schemas.
- Older versions are rejected.
- MCP and A2A fixtures satisfy application schemas.
- Function IDs correlate with their responses.

### Security and resilience tests

- Break-glass context is absent from model-visible fixtures and Express source.
- Inspector evidence is redacted.
- MCP or A2A unavailable and timed out.
- Invalid Express output or unsupported catalog.
- Interrupted SSE connection.
- Duplicate and out-of-order events.
- Clipboard permission denied.

### End-to-end test

Playwright executes:

```text
trigger → investigate → diagnose → simulate → approve → rollback → mitigate
```

It also verifies inspector provenance and reset behavior.

## 18. Development Interface

```text
pnpm dev              Start the complete system
pnpm dev:web          Start TanStack Start
pnpm dev:protocols    Start MCP and A2A peers
pnpm test             Run unit and contract tests
pnpm test:protocol    Run the walking-skeleton integration test
pnpm test:e2e         Run the browser demo test
```

Native development is established before Docker packaging.

## 19. Demo-Ready Acceptance Criteria

- The entire flow works offline and repeatedly without page reloads.
- Reset produces a clean run.
- All A2UI traffic uses version `1.0`.
- Express and compiled wire output come from the same run.
- The slider feels immediate and uses `callAgentFunction` without an LLM.
- Rollback uses `callRendererFunction` and handles failure.
- Specialist contributions have real A2A provenance.
- Telemetry and break-glass data have real MCP provenance.
- Sensitive context never appears in model-visible input.
- Inspector evidence matches visible UI state.
- Peer failure is recoverable without restarting the app.
- The system starts with one command.
- The full demo passes in Playwright.

## 20. Deferred Scope

- Live LLM generation
- Real Prometheus, Kubernetes, AWS, or GitHub integrations
- Authentication and authorization
- Persistent incident history
- Multiple incidents and multi-user collaboration
- Production deployment architecture
- Python A2UI macros
- v0.x A2UI compatibility

## 21. Compatibility-Spike Decision Log

| Decision | Required outcome |
|---|---|
| Exact package versions | Node 22; pnpm 10.33.0; A2UI React/Web Core 0.15.0; A2UI Agent 0.1.0; AG-UI 1.0.4; MCP 1.32.2; A2A 1.3.0 |
| A2UI React imports | `@a2ui/react` catalog, `MessageProcessor`, and `A2uiSurface`; Express compilation through `@a2ui/agent` |
| AG-UI mapping | Official `RUN_STARTED`/`RUN_FINISHED` lifecycle; A2UI remains an opaque protocol payload; see `docs/PROTOCOLS.md` |
| A2A transport | Official SDK JSON-RPC with agent-card discovery; see ADR 0006 |
| SSE runtime | Verified progressive frames; client cleanup cancels; reconnect restarts the deterministic run |
| Validation | Zod application schemas plus A2UI catalog/Express compilation and negative v0.9 contract tests |
| Deployment target | Deferred unless required by runtime constraints |

These are implementation findings, not reasons to delay the repository plan.

## 22. Non-Functional Requirements

### Accessibility

- Primary operator workflows must be keyboard accessible.
- Custom catalog components must expose meaningful labels and status semantics.
- Status must not rely on color alone.
- Motion must respect reduced-motion preferences.
- The demo target is WCAG 2.2 AA for implemented flows.

### Performance

- Local slider feedback should be perceived within 100 ms.
- The initial shell should remain usable while protocol services connect.
- Inspector rendering must not block application of A2UI messages.
- Event history must use bounded retention or virtualization when necessary.

### Reliability

- Reset must restore a clean session without restarting processes.
- Duplicate stream events must not duplicate UI.
- Protocol calls require explicit deadlines and structured errors.
- Partial protocol failure must leave the operator with a retry or reset path.

### Security and privacy

- Every external message is validated at its process boundary.
- Sensitive server context is redacted before browser delivery.
- Logs contain trace metadata rather than unredacted sensitive payloads.
- The deterministic baseline contains no real credentials or production identifiers.

### Compatibility

- Exact Node, pnpm, browser, and SDK versions are recorded by the compatibility spike.
- Chromium is the initial automated browser target; additional support is documented when verified.

## 23. Engineering Definition of Done

A backlog item is complete only when:

- Its acceptance criteria are met.
- Relevant unit, schema, contract, integration, or end-to-end tests pass.
- Formatting, linting, type checking, and production build checks pass when available.
- Success and relevant failure behavior are handled.
- Protocol evidence remains correlated and redacted.
- User-visible and architectural changes are documented.
- An ADR records any durable architecture change.
- The change introduces no unrelated modifications.

The target repository-wide gate is `pnpm check`. Contributors and coding agents must report the checks actually run and must not claim unavailable checks as passing.

## 24. Agentic Development Requirements

- Root agent instructions live in `AGENTS.md`.
- Work is selected from `docs/BACKLOG.md` and respects declared dependencies.
- Tasks are small enough to implement and verify independently.
- Agents inspect existing code and tests before adding abstractions.
- Tests and documentation are part of the same change as implementation.
- Generated output, environment secrets, logs, and test artifacts are never committed.
- Architecture, trust-boundary, or protocol changes require an ADR.
- The baseline development and test loop must not require public-network access after dependencies are installed.

## 25. Requirements Traceability

| Requirement | Milestone | Planned evidence |
|---|---|---|
| A2UI v1.0 only | M0 | Version contract tests and invalid v0.9 fixture |
| Basic and custom catalogs | M0 | Renderer component and catalog validation tests |
| Progressive AG-UI delivery | M0 | Streaming integration test |
| Real MCP boundary | M0 | Cross-process tool integration test |
| Real A2A boundary | M0 | Discovery and task integration test |
| Bidirectional A2UI functions | M0 | Function correlation contract test |
| Incident state machine | M1 | Unit tests and Playwright assertions |
| Slider feedback below 100 ms | M1/M3 | Deterministic performance test |
| Secure break-glass hydration | M1 | Negative secret-isolation tests |
| Evidence-backed inspector | M2 | Trace correlation integration tests |
| Recoverable SSE interruption | M2 | Reconnection and deduplication test |
| Complete demo narrative | M3 | Playwright happy-path test |
| Accessible operator flow | M3 | Automated and manual accessibility checks |
