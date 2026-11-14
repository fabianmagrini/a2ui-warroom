# Development Guide

## Prerequisites

The compatibility spike will pin:

- Node.js version
- pnpm version
- Exact A2UI, AG-UI, MCP, and A2A package versions

Do not rely on globally floating SDK versions after the lockfile is created.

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

`pnpm doctor` should eventually verify versions, environment variables, port availability, service health, and A2UI v1.0 fixture validation.

## Environment files

Commit `.env.example`, never `.env`. The deterministic baseline should require no secret values.

## Debugging

- Use structured logs with run and trace identifiers.
- Prefer inspector evidence over ad hoc console logging.
- Do not log full unredacted protocol payloads.
- Reproduce protocol defects with checked-in fixtures.

## Generated files

Document generated sources beside their generator. Generated route trees required by the framework may be committed if the scaffold recommends it; build output and caches are ignored.
