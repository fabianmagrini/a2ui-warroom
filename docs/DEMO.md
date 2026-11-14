# Demo Runbook

## Goal

Present the complete incident story in approximately 90 seconds with no external dependencies.

## Happy path

1. Reset the application.
2. Trigger `INC-904`.
3. Show latency and pool saturation.
4. Show DB and release specialist provenance.
5. Open PR `#4821` diff.
6. Adjust canary traffic.
7. Approve break-glass rollback.
8. Confirm clipboard action and mitigation.
9. Open the inspector waterfall.

## Presenter checks

- All protocol services are healthy.
- The app is in scripted mode.
- Clipboard permission is available or the failure path is understood.
- Inspector evidence has no sensitive values.
- Reset has been tested immediately before presenting.

## Recovery

- If a peer fails, show the visible failure and retry control.
- If SSE reconnects, verify the same run resumes without duplicate cards.
- If clipboard access fails, show the error response and manual command fallback.
- Reset must restore the initial state without restarting processes.

The runbook will gain exact commands and screenshots after the UI exists.
