# Contributing

## Before starting

Read [AGENTS.md](./AGENTS.md) and select a ready item from [docs/BACKLOG.md](./docs/BACKLOG.md). Confirm that its dependencies are complete.

## Development flow

1. Create a focused branch.
2. Implement one independently verifiable task.
3. Add tests alongside the change.
4. Run scoped checks during development.
5. Run `pnpm check` before opening a pull request once available.
6. Update relevant documentation.
7. Complete the pull-request checklist.

## Pull requests

Pull requests should explain:

- What changed and why.
- Which backlog item or requirement is addressed.
- Which protocol or schema contracts changed.
- Commands run and their results.
- Security or redaction impact.
- Screenshots for visible UI changes.
- Follow-up work or known limitations.

Architecture changes require an ADR under `docs/adr/`.

## Commit style

Use concise imperative subjects. Prefer focused commits such as:

```text
Add A2UI v1 catalog validation
Implement deterministic latency MCP tool
Document AG-UI event mapping
```

## Review standards

Reviewers should prioritize correctness, protocol compliance, determinism, security, test evidence, and clarity over cleverness.
