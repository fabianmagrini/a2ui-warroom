# Agent Instructions

These instructions apply to the entire repository.

## Mission

Build a well-documented, well-tested Cloud Incident War Room that demonstrates real A2UI v1.0, AG-UI, A2A, and MCP boundaries while remaining deterministic and demo-ready.

## Required reading

Before changing code:

1. Read `spec.md`.
2. Read `docs/ARCHITECTURE.md`.
3. Read `docs/BACKLOG.md` and identify the task and its dependencies.
4. Read the relevant protocol and testing documentation.
5. Inspect existing code and tests before proposing a new abstraction.

## Hard constraints

- Use TypeScript and Node.js throughout.
- Use TanStack Start for the web application and orchestration server.
- Accept and emit A2UI v1.0 only.
- Do not add v0.x compatibility paths.
- Keep MCP and A2A peers as real process boundaries.
- Keep the baseline scenario deterministic and independent of an LLM.
- Do not claim use of Python `@macro` or `MacroExpander`.
- Sensitive operational context must not enter model-visible input or unredacted logs.
- React code must not import MCP or A2A SDKs directly.
- Protocol adapters must not import web UI components.

## Dependency direction

```text
routes and components
        ↓
feature APIs and A2UI renderer adapters
        ↓
TanStack Start server orchestration
        ↓
MCP, A2A, AG-UI, and A2UI protocol adapters
        ↓
external SDKs
```

Shared packages may contain schemas, fixtures, catalog definitions, and observability types. They must not depend on application routes.

## Working method

1. State material assumptions.
2. Implement the smallest complete vertical change.
3. Add or update tests in the same change.
4. Preserve protocol evidence needed by the inspector.
5. Update documentation or add an ADR when architecture changes.
6. Run the narrowest relevant checks during development.
7. Run `pnpm check` before completion once that script exists.
8. Report commands run, results, and remaining risks.

Never report a command as passing if it does not exist or was not run.

## Testing expectations

- Pure logic requires unit tests.
- Protocol messages require schema or contract tests.
- Cross-process behavior requires integration tests.
- Operator journeys require Playwright coverage.
- Security-sensitive hydration requires negative assertions proving secrets are absent.
- Time-dependent behavior uses a controllable clock.
- Tests must not depend on the public internet.

See `docs/TESTING.md`.

## Documentation expectations

- Keep `README.md` focused on onboarding.
- Keep `spec.md` authoritative for product requirements.
- Keep implementation sequencing in `docs/BACKLOG.md`.
- Record durable architecture choices in `docs/adr/`.
- Update message examples in `docs/PROTOCOLS.md` when contracts change.
- Avoid duplicating large sections across documents; link to the authoritative source.

## Definition of done

A task is complete only when:

- Its acceptance criteria are satisfied.
- Relevant tests are added and pass.
- Formatting, linting, type checking, and build checks pass when available.
- Failure behavior is handled where relevant.
- Logs and inspector evidence are redacted.
- Documentation reflects user-visible or architectural changes.
- No unrelated files are modified.

## Git hygiene

- Keep commits focused and reviewable.
- Do not commit environment files, generated build output, logs, or test artifacts.
- Do not rewrite shared history.
- Do not weaken tests merely to make a change pass.
