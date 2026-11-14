# Testing Strategy

## Principles

- Test behavior at the lowest useful level.
- Validate messages at every process boundary.
- Keep tests deterministic and independent of the public internet.
- Test failure behavior alongside success behavior.
- Prove absence of sensitive values, not only presence of expected output.

## Test levels

| Level | Examples |
|---|---|
| Unit | Incident reducer, blast-radius math, redaction |
| Schema | Zod and official protocol validation |
| Contract | Express-to-A2UI output, function correlation |
| Component | Catalog rendering and interactions |
| Integration | Real MCP and A2A child processes |
| End-to-end | Complete operator journey in Playwright |
| Resilience | Timeouts, duplicates, malformed messages, reconnect |
| Security | Secret isolation and evidence redaction |

## Fixture requirements

```text
tests/fixtures/
├── a2ui/
├── ag-ui/
├── a2a/
├── mcp/
└── express/
```

Each fixture should document its producer, consumer, protocol version, expected validation result, expected state change, and sensitive-field classification.

Include invalid fixtures for:

- A2UI v0.9
- Unknown catalogs
- Dangling component references
- Invalid function arguments
- Mismatched function call IDs
- Malformed specialist results

## Determinism

- Use a controllable clock.
- Seed generated identifiers.
- Use relative scenario timestamps.
- Allocate test ports safely.
- Apply explicit deadlines.
- Disable public-network access where practical.
- Avoid snapshotting volatile timestamps or stack traces.

## Target commands

```text
pnpm test:unit
pnpm test:contract
pnpm test:component
pnpm test:protocol
pnpm test:e2e
pnpm check
```

`pnpm check` should run formatting verification, linting, type checking, unit tests, contract tests, and the production build. CI adds protocol and end-to-end tests when stable.

These commands are implemented during scaffolding. Until then, documentation checks are manual.

## Completion evidence

Every pull request records commands actually run and their results. A skipped check must include a reason and follow-up item.
