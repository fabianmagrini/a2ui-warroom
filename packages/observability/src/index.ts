import type { TraceEvent } from '@warroom/contracts'

const sensitiveKeys = new Set(['approvalHash', 'token', 'secret', 'credential'])

export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact)
  if (!value || typeof value !== 'object') return value

  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      key,
      sensitiveKeys.has(key) ? '[REDACTED]' : redact(child),
    ]),
  )
}

export function createTraceEvent(
  sequence: number,
  event: Omit<TraceEvent, 'id' | 'runId' | 'traceId' | 'spanId' | 'timestamp'>,
): TraceEvent {
  const suffix = String(sequence).padStart(3, '0')
  return {
    ...event,
    id: `evt-${suffix}`,
    runId: 'run-inc-904',
    traceId: 'trace-inc-904',
    spanId: `span-${suffix}`,
    timestamp: new Date(Date.UTC(2026, 10, 14, 1, 0, sequence)).toISOString(),
    payload: redact(event.payload),
  }
}
