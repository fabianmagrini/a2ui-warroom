import { ExpressParser } from '@a2ui/agent'
import { EventType, PROTOCOL_VERSION, type AGUIEvent } from '@ag-ui/core'
import type {
  BreakGlassContext,
  IncidentSnapshot,
  LatencyMetrics,
  PullRequest,
  SpecialistDiagnosis,
  TraceEvent,
} from '@warroom/contracts'
import { createTraceEvent } from '@warroom/observability'
import { estimateBlastRadius, rollbackCommand } from '@warroom/scenario'
import { warRoomCatalog } from '@warroom/a2ui-catalog'
import { callA2aAgent, callMcpTool } from './protocol-clients'

export type ScenarioEvent =
  | { kind: 'trace'; trace: TraceEvent; protocolEvent?: AGUIEvent }
  | { kind: 'stage'; snapshot: IncidentSnapshot }
  | { kind: 'a2ui'; express: string; messages: unknown[] }

const initialSnapshot = (): IncidentSnapshot => ({
  incidentId: 'INC-904',
  status: 'IDLE',
  blastRadius: estimateBlastRadius(10),
})

function metricExpress(metrics: LatencyMetrics): string {
  const values = metrics.points.map((point) => point.value).join(', ')
  return [
    'surface("incident-surface")',
    `root = MetricSparkline(title="Checkout p99 latency", unit="ms", thresholdMs=${metrics.thresholdMs}, values=[${values}])`,
  ].join('\n')
}

export async function buildScenarioEvents(): Promise<ScenarioEvent[]> {
  const events: ScenarioEvent[] = []
  let sequence = 1
  const trace = (
    protocol: TraceEvent['protocol'],
    source: string,
    type: string,
    title: string,
    payload?: unknown,
    bypassedLlm?: boolean,
    protocolEvent?: AGUIEvent,
  ) => {
    events.push({
      kind: 'trace',
      trace: createTraceEvent(sequence++, {
        protocol,
        direction: protocol === 'ag-ui' ? 'out' : 'internal',
        source,
        type,
        title,
        payload,
        bypassedLlm,
      }),
      protocolEvent,
    })
  }

  trace('ag-ui', 'orchestrator', 'RUN_STARTED', 'Incident run started', undefined, undefined, {
    type: EventType.RUN_STARTED,
    threadId: 'incident-INC-904',
    runId: 'run-INC-904',
    protocolVersion: PROTOCOL_VERSION,
  })
  const investigating: IncidentSnapshot = { ...initialSnapshot(), status: 'INVESTIGATING' }
  events.push({ kind: 'stage', snapshot: investigating })

  trace('mcp', 'telemetry-mcp', 'TOOL_CALL_START', 'Querying telemetry MCP')
  const metrics = await callMcpTool<LatencyMetrics>('get_latency_metrics', {
    service: 'checkout-api',
    region: 'ap-southeast-2',
  })
  trace('mcp', 'telemetry-mcp', 'TOOL_CALL_END', 'Latency and pool metrics received', {
    poolUsed: metrics.poolUsed,
    poolCapacity: metrics.poolCapacity,
  })

  const express = metricExpress(metrics)
  const parser = new ExpressParser(warRoomCatalog, 'incident-surface', '1.0')
  const messages = parser.compile(express)
  trace('a2ui', 'a2ui-agent', 'EXPRESS_COMPILED', 'Express compiled to A2UI v1.0', {
    express,
    messages,
  })
  events.push({ kind: 'a2ui', express, messages })
  events.push({ kind: 'stage', snapshot: { ...investigating, metrics } })

  trace('a2a', 'db-agent', 'TASK_STARTED', 'Consulting DB specialist')
  const dbDiagnosis = await callA2aAgent<SpecialistDiagnosis>(
    process.env.DB_AGENT_URL ?? 'http://127.0.0.1:10001',
    { incidentId: 'INC-904', metrics },
  )
  trace('a2a', 'db-agent', 'TASK_COMPLETED', 'DB specialist diagnosis received', dbDiagnosis)

  trace('a2a', 'release-agent', 'TASK_STARTED', 'Consulting release specialist')
  const [releaseDiagnosis, pullRequest] = await Promise.all([
    callA2aAgent<SpecialistDiagnosis>(process.env.RELEASE_AGENT_URL ?? 'http://127.0.0.1:10002', {
      incidentId: 'INC-904',
      service: 'checkout-api',
    }),
    callMcpTool<PullRequest>('get_recent_prs', { repo: 'checkout-platform' }),
  ])
  trace('a2a', 'release-agent', 'TASK_COMPLETED', 'Release correlation received', releaseDiagnosis)
  events.push({
    kind: 'stage',
    snapshot: {
      ...investigating,
      status: 'DIAGNOSED',
      metrics,
      dbDiagnosis,
      releaseDiagnosis,
      pullRequest,
    },
  })

  const breakGlass = await callMcpTool<BreakGlassContext>('get_breakglass_rbac_context', {
    incidentId: 'INC-904',
  })
  trace(
    'mcp',
    'telemetry-mcp',
    'SECURE_HYDRATION',
    'Break-glass context hydrated outside model input',
    breakGlass,
    true,
  )
  events.push({
    kind: 'stage',
    snapshot: {
      incidentId: 'INC-904',
      status: 'AWAITING_APPROVAL',
      metrics,
      dbDiagnosis,
      releaseDiagnosis,
      pullRequest,
      blastRadius: estimateBlastRadius(10),
      breakGlass: { ...breakGlass, approvalHash: '[REDACTED]' },
      rollbackCommand,
    },
  })
  trace(
    'ag-ui',
    'orchestrator',
    'RUN_FINISHED',
    'Investigation ready for approval',
    undefined,
    undefined,
    {
      type: EventType.RUN_FINISHED,
      threadId: 'incident-INC-904',
      runId: 'run-INC-904',
      result: { status: 'AWAITING_APPROVAL' },
    },
  )
  return events
}

export function createInitialSnapshot() {
  return initialSnapshot()
}
