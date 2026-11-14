# A2UI War Room

A deterministic cloud-incident War Room demonstrating A2UI v1.0, AG-UI, A2A, and MCP in a TypeScript application.

The project follows a **protocol-first skeleton, demo-first expansion** strategy: prove one real interaction across every protocol boundary, then build a polished and repeatable incident narrative on top.

## Status

The repository is currently in the planning and compatibility-spike phase. The authoritative product scope is in [spec.md](./spec.md), and implementation tasks are tracked in [docs/BACKLOG.md](./docs/BACKLOG.md).

## Architecture

- TanStack Start and React 19
- TypeScript and Node.js throughout
- A2UI v1.0 only
- AG-UI for run and lifecycle streaming
- Separate deterministic MCP and A2A services
- No LLM or external cloud dependency in the baseline demo

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) and [docs/PROTOCOLS.md](./docs/PROTOCOLS.md).

## Development

The executable workspace will be created during Milestone 0. The intended developer interface is:

```bash
pnpm install
pnpm dev
pnpm check
pnpm test:protocol
pnpm test:e2e
```

These commands are targets, not yet implemented. Do not report them as passing until the workspace scripts exist.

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
