# Development Guide

## Prerequisites

- Node.js 22 or newer (`.node-version` pins 22)
- pnpm 10.33.0

The lockfile pins A2UI React/Web Core 0.15.0 (the v1 wire implementation), A2UI Agent 0.1.0, AG-UI 1.0.4, MCP SDK 1.32.2, and A2A SDK 1.3.0.

## Intended services

| Service | Default port |
|---|---:|
| TanStack Start | 3000 |
| Telemetry MCP | 9000 |
| DB agent | 10001 |
| Release agent | 10002 |

Ports must be configurable through documented environment variables.

## Intended workflow

```bash
pnpm install
pnpm dev
pnpm doctor
pnpm check
```

`pnpm doctor` verifies the local runtime and required workspace files. `pnpm check` runs formatting, linting, type checking, unit and contract tests, and production builds.

Run `pnpm test:e2e` separately while the four local ports are free; Playwright starts the complete system and exercises the incident through mitigation.

## Environment files

Commit `.env.example`, never `.env`. The deterministic baseline should require no secret values.

## Debugging

- Use structured logs with run and trace identifiers.
- Prefer inspector evidence over ad hoc console logging.
- Do not log full unredacted protocol payloads.
- Reproduce protocol defects with checked-in fixtures.
- Keep the incident route client-rendered and lazy-loaded: `@a2ui/react` registers custom elements and must not be evaluated in the Node.js SSR module graph.

## Generated files

Document generated sources beside their generator. Generated route trees required by the framework may be committed if the scaffold recommends it; build output and caches are ignored.
