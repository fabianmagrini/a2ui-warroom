# Backlog

Tasks are ordered by dependency. An item is ready only when all listed dependencies are complete. Each implementation task includes tests and documentation.

## Milestone 0 — Compatibility spike

### M0-01: Scaffold the pnpm workspace

**Scope:** Root workspace, TanStack Start app, shared TypeScript configuration, formatting, linting, and target scripts.

**Acceptance:**

- `pnpm install`, `pnpm build`, and `pnpm check` run.
- Node and pnpm versions are pinned.
- No protocol integration is added yet.

**Dependencies:** None.

### M0-02: Prove A2UI v1.0 Basic Catalog rendering

**Scope:** Render one validated Basic Catalog surface through the official React renderer.

**Acceptance:**

- The message contains `version: "1.0"`.
- A valid fixture renders.
- A v0.9 fixture is rejected by a contract test.

**Dependencies:** M0-01.

### M0-03: Register one custom catalog component

**Scope:** Define the War Room catalog and render a minimal custom component alongside a Basic component.

**Acceptance:**

- The catalog validates.
- Both catalog origins are visible in test evidence.
- Invalid child references fail validation.

**Dependencies:** M0-02.

### M0-04: Verify AG-UI and Start streaming

**Scope:** Stream a minimal run through a TanStack Start server route.

**Acceptance:**

- Events arrive progressively without buffering.
- Cancellation and reconnect behavior are documented.
- Exact AG-UI-to-A2UI mapping is recorded in `docs/PROTOCOLS.md`.

**Dependencies:** M0-01.

### M0-05: Prove deterministic MCP call

**Scope:** Separate telemetry MCP process with one latency tool.

**Acceptance:**

- Start calls the tool over a real MCP connection.
- Success and timeout paths are tested.
- Redacted trace evidence is captured.

**Dependencies:** M0-01.

### M0-06: Prove deterministic A2A delegation

**Scope:** Separate DB specialist process using the official A2A JavaScript SDK.

**Acceptance:**

- Agent discovery and one task complete.
- JSON-RPC or REST selection is documented in an ADR.
- Success and timeout paths are tested.

**Dependencies:** M0-01.

### M0-07: Complete the protocol walking skeleton

**Scope:** Connect AG-UI, A2UI, MCP, and A2A into the Protocol Check screen.

**Acceptance:**

- One integration test crosses all real boundaries.
- Both A2UI function directions complete.
- Inspector shows correlated evidence.
- A failed peer produces a recoverable error.

**Dependencies:** M0-02 through M0-06.

## Milestone 1 — Deterministic incident narrative

- M1-01: Incident state machine and reset
- M1-02: Metric sparkline and telemetry updates
- M1-03: DB diagnosis surface
- M1-04: Release specialist and PR diff
- M1-05: Canary slider and blast-radius function
- M1-06: Secure break-glass hydration
- M1-07: Rollback renderer function and mitigation

Each item must include unit, contract, and component tests appropriate to its boundary.

## Milestone 2 — Inspector and resilience

- M2-01: Immutable evidence journal
- M2-02: Express versus wire inspector
- M2-03: AG-UI lifecycle timeline
- M2-04: A2A and MCP waterfall
- M2-05: SSE reconnect and deduplication
- M2-06: Peer timeout and retry UX

## Milestone 3 — Demo hardening

- M3-01: Complete Playwright happy path
- M3-02: Failure-path Playwright coverage
- M3-03: Accessibility audit
- M3-04: Performance and slider-latency verification
- M3-05: `pnpm doctor` and one-command startup
- M3-06: Final demo runbook and screenshots
