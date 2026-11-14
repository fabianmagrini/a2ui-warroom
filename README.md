# A2UI War Room

A deterministic cloud-incident War Room demonstrating A2UI v1.0, AG-UI, A2A, and MCP in a TypeScript application.

The project follows a **protocol-first skeleton, demo-first expansion** strategy: prove one real interaction across every protocol boundary, then build a polished and repeatable incident narrative on top.

## Status

The deterministic MVP is implemented. It runs a complete incident investigation across separate MCP and A2A processes, renders A2UI v1 surfaces, exposes correlated protocol evidence, and completes the approval and rollback path.

## Architecture

- TanStack Start and React 19
- TypeScript and Node.js throughout
- A2UI v1.0 only
- AG-UI for run and lifecycle streaming
- Separate deterministic MCP and A2A services
- No LLM or external cloud dependency in the baseline demo

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) and [docs/PROTOCOLS.md](./docs/PROTOCOLS.md).

## Development

Use Node 22 and pnpm 10.33.0, then run:

```bash
pnpm install
pnpm dev
pnpm check
pnpm test:protocol
pnpm test:e2e
```

`pnpm dev` starts the Start app and all three protocol peers. Open `http://localhost:3000` and select **Trigger incident**.

## Documentation

- [Documentation index](./docs/README.md)
- [Development guide](./docs/DEVELOPMENT.md)
- [Testing strategy](./docs/TESTING.md)
- [Demo runbook](./docs/DEMO.md)
- [Security policy](./SECURITY.md)
- [Contributing](./CONTRIBUTING.md)
- [Agent instructions](./AGENTS.md)

## Contributing

Start with [AGENTS.md](./AGENTS.md), then select a ready task from [docs/BACKLOG.md](./docs/BACKLOG.md). Every change must include proportionate tests and documentation.
