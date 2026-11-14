# Security Policy

## Scope

This project is initially a deterministic demonstration and must not be connected to production infrastructure without a separate security review.

## Core requirements

- Do not commit credentials, tokens, private keys, or unmasked production identifiers.
- Environment secrets belong in ignored `.env` files; commit only documented `.env.example` files.
- Break-glass context must be hydrated server-side after model-visible processing.
- Raw protocol evidence must be redacted before browser delivery.
- Logs should record metadata and hashes rather than sensitive payloads.
- Browser code must not receive credentials for MCP, A2A, or cloud systems.
- Validate every external message at the process boundary.

## Reporting

Do not open a public issue containing a vulnerability or secret. Report security concerns privately to the repository owner through GitHub's private vulnerability reporting when enabled.

## Demo data

All incident IDs, cluster identifiers, hashes, commands, and tokens used by the baseline demo are fixtures. They must be clearly non-production and safe to publish.
