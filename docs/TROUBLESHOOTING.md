# Troubleshooting

## A2UI message rejected

Check the `version`, negotiated catalog IDs, child references, and function schemas. Reproduce the failure with a contract fixture.

## Stream connects but events arrive together

Check buffering in the TanStack Start runtime, reverse proxy, compression middleware, and response headers. Streaming behavior is a compatibility-spike gate.

## Duplicate UI after reconnect

Verify event IDs, replay position, surface IDs, and idempotent application of updates.

## MCP or A2A peer unavailable

Check the configured endpoint, service health, deadline, and trace entry. The UI should remain recoverable.

## Inspector and UI disagree

Both must derive from the same run journal. Look for presentation events created outside the evidence normalization pipeline.

## Secret appears in evidence

Stop using the affected output, remove the value from fixtures if necessary, and fix redaction at the server boundary before continuing.
