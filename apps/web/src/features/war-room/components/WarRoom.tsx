import { MessageProcessor } from '@a2ui/web_core/processing'
import { basicCatalog } from '@a2ui/web_core/v1_0'
import type { SurfaceModel } from '@a2ui/web_core/state'
import type { ReactCatalogComponent } from '@a2ui/react'
import type { IncidentSnapshot, TraceEvent } from '@warroom/contracts'
import { estimateBlastRadius } from '@warroom/scenario'
import {
  Activity,
  AlertTriangle,
  Check,
  ChevronRight,
  Copy,
  Database,
  GitPullRequest,
  Play,
  RotateCcw,
  Server,
  ShieldAlert,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toast, Toaster } from 'sonner'
import { Inspector } from './Inspector'
import { reactWarRoomCatalog, WarRoomA2uiSurface } from '../a2ui/catalog'

const emptySnapshot: IncidentSnapshot = {
  incidentId: 'INC-904',
  status: 'IDLE',
  blastRadius: estimateBlastRadius(10),
}

type InspectorTab = 'a2ui' | 'stream' | 'trace'

export function WarRoom() {
  const [snapshot, setSnapshot] = useState<IncidentSnapshot>(emptySnapshot)
  const [events, setEvents] = useState<TraceEvent[]>([])
  const [surface, setSurface] = useState<SurfaceModel<ReactCatalogComponent>>()
  const [running, setRunning] = useState(false)
  const [tab, setTab] = useState<InspectorTab>('a2ui')
  const [error, setError] = useState<string>()
  const sourceRef = useRef<EventSource | undefined>(undefined)

  const processor = useMemo(() => {
    const next = new MessageProcessor<ReactCatalogComponent>(
      [basicCatalog, reactWarRoomCatalog],
      undefined,
      {
        version: '1.0',
        reportErrorsOnly: true,
        errorHandler: (rendererError) => setError(rendererError.error.message),
      },
    )
    next.onSurfaceCreated((created) => setSurface(created))
    return next
  }, [])

  useEffect(
    () => () => {
      sourceRef.current?.close()
      processor.dispose()
    },
    [processor],
  )

  function trigger() {
    sourceRef.current?.close()
    setSnapshot({ ...emptySnapshot, status: 'INVESTIGATING' })
    setEvents([])
    setSurface(undefined)
    setError(undefined)
    setRunning(true)

    const source = new EventSource('/api/incidents/INC-904/stream')
    sourceRef.current = source
    source.onmessage = ({ data }) => {
      const event = JSON.parse(data) as
        | { kind: 'trace'; trace: TraceEvent }
        | { kind: 'stage'; snapshot: IncidentSnapshot }
        | { kind: 'a2ui'; messages: unknown[] }
        | { kind: 'complete' }
        | { kind: 'error'; message: string }
      if (event.kind === 'trace') setEvents((current) => [...current, event.trace])
      if (event.kind === 'stage') setSnapshot(event.snapshot)
      if (event.kind === 'a2ui') processor.processMessagesWithErrors(event.messages)
      if (event.kind === 'error') {
        setError(event.message)
        setRunning(false)
        source.close()
      }
      if (event.kind === 'complete') {
        setRunning(false)
        source.close()
      }
    }
    source.onerror = () => {
      if (source.readyState === EventSource.CLOSED) return
      setError('Protocol stream disconnected. Reset and retry the incident.')
      setRunning(false)
      source.close()
    }
  }

  function reset() {
    sourceRef.current?.close()
    setSnapshot(emptySnapshot)
    setEvents([])
    setSurface(undefined)
    setError(undefined)
    setRunning(false)
  }

  async function updateTraffic(trafficPct: number) {
    setSnapshot((current) => ({
      ...current,
      status: 'SIMULATING',
      blastRadius: estimateBlastRadius(trafficPct),
    }))
    const started = performance.now()
    const response = await fetch('/api/incidents/INC-904/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'estimate', trafficPct }),
    })
    const message = (await response.json()) as {
      agentFunctionResponse: { value: IncidentSnapshot['blastRadius']; functionCallId: string }
    }
    setSnapshot((current) => ({
      ...current,
      status: 'AWAITING_APPROVAL',
      blastRadius: message.agentFunctionResponse.value,
    }))
    setEvents((current) => [
      ...current,
      {
        id: `evt-function-${trafficPct}`,
        runId: 'run-inc-904',
        traceId: 'trace-inc-904',
        spanId: `span-function-${trafficPct}`,
        timestamp: new Date().toISOString(),
        protocol: 'function',
        direction: 'out',
        source: 'estimate_blast_radius',
        type: 'agentFunctionResponse',
        title: `Blast radius updated in ${Math.round(performance.now() - started)} ms`,
        durationMs: performance.now() - started,
      },
    ])
  }

  async function approveRollback() {
    const response = await fetch('/api/incidents/INC-904/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'approve' }),
    })
    const message = (await response.json()) as {
      callRendererFunction: {
        functionCallId: string
        callFunction: { args: { command: string; toastMessage: string } }
      }
    }
    let success = false
    try {
      await navigator.clipboard.writeText(message.callRendererFunction.callFunction.args.command)
      toast.success(message.callRendererFunction.callFunction.args.toastMessage)
      success = true
    } catch {
      toast.error('Clipboard unavailable — command remains visible')
    }
    await fetch('/api/incidents/INC-904/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'rendererFunctionResponse',
        functionCallId: message.callRendererFunction.functionCallId,
        success,
      }),
    })
    if (success) {
      setSnapshot((current) => ({ ...current, status: 'MITIGATED' }))
      setEvents((current) => [
        ...current,
        {
          id: 'evt-renderer-function',
          runId: 'run-inc-904',
          traceId: 'trace-inc-904',
          spanId: 'span-renderer-function',
          timestamp: new Date().toISOString(),
          protocol: 'function',
          direction: 'in',
          source: 'copy_kubectl_cmd',
          type: 'rendererFunctionResponse',
          title: 'Renderer copied approved rollback command',
        },
      ])
    }
  }

  const latestTrace = events.at(-1)?.title

  return (
    <main className="app-shell">
      <Toaster theme="dark" position="bottom-center" />
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">
            <Activity size={18} />
          </span>
          <div>
            <strong>GROUND CONTROL</strong>
            <small>Cloud operations · A2UI v1.0</small>
          </div>
        </div>
        <div className="run-status">
          <span className={`incident-state ${snapshot.status.toLowerCase()}`}>
            {snapshot.status.replaceAll('_', ' ')}
          </span>
          <span className="service-health">
            <i /> 4 protocols ready
          </span>
          <button type="button" className="ghost-button" onClick={reset}>
            <RotateCcw size={15} /> Reset
          </button>
          <button type="button" className="primary-button" onClick={trigger} disabled={running}>
            <Play size={15} fill="currentColor" />
            {running ? 'Running incident…' : 'Trigger INC-904'}
          </button>
        </div>
      </header>

      <div className="workspace">
        <section className="war-room">
          <header className="incident-header">
            <div>
              <span className="eyebrow">Active incident · ap-southeast-2</span>
              <h1>Checkout latency regression</h1>
              <p>Automated triage across telemetry, database health, and recent releases.</p>
            </div>
            <div className="severity">
              <AlertTriangle size={17} /> SEV-1
            </div>
          </header>

          {latestTrace && (
            <div className="activity-strip">
              <span className={running ? 'pulse' : ''} />
              {latestTrace}
              <ChevronRight size={14} />
            </div>
          )}
          {error && (
            <div className="error-banner">
              <AlertTriangle size={16} /> {error}
              <button type="button" onClick={trigger}>
                Retry
              </button>
            </div>
          )}

          {snapshot.status === 'IDLE' && (
            <button type="button" className="empty-canvas" onClick={trigger}>
              <span>
                <Play size={22} fill="currentColor" />
              </span>
              <strong>Run the deterministic incident</strong>
              <small>Cross A2UI, AG-UI, MCP, and A2A boundaries in one trace.</small>
            </button>
          )}

          {surface && <WarRoomA2uiSurface surface={surface} />}

          {snapshot.metrics && (
            <div className="signal-grid">
              <article className="signal-card">
                <Database size={18} />
                <span>Pool saturation</span>
                <strong>
                  {snapshot.metrics.poolUsed}/{snapshot.metrics.poolCapacity}
                </strong>
                <div className="progress">
                  <i style={{ width: `${snapshot.metrics.poolUsed}%` }} />
                </div>
              </article>
              <article className="signal-card">
                <Server size={18} />
                <span>Affected service</span>
                <strong>{snapshot.metrics.service}</strong>
                <small>{snapshot.metrics.region}</small>
              </article>
            </div>
          )}

          {snapshot.dbDiagnosis && (
            <section className="diagnosis-grid">
              <article className="diagnosis-card">
                <div className="card-icon purple">
                  <Database size={17} />
                </div>
                <div>
                  <span className="eyebrow">a2a://db-agent · 97% confidence</span>
                  <h3>{snapshot.dbDiagnosis.summary}</h3>
                  <ul>
                    {snapshot.dbDiagnosis.evidence.map((item) => (
                      <li key={item}>
                        <Check size={13} /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
              {snapshot.pullRequest && (
                <article className="diff-card">
                  <div className="diff-title">
                    <div className="card-icon blue">
                      <GitPullRequest size={17} />
                    </div>
                    <div>
                      <span className="eyebrow">a2a://release-agent</span>
                      <h3>
                        PR #{snapshot.pullRequest.number} · {snapshot.pullRequest.title}
                      </h3>
                      <small>{snapshot.pullRequest.filePath}</small>
                    </div>
                  </div>
                  <pre>
                    <span className="removed">- poolTimeoutMs: 5000,</span>
                    {'\n'}
                    <span className="added">+ poolTimeoutMs: 150,</span>
                  </pre>
                </article>
              )}
            </section>
          )}

          {snapshot.breakGlass && (
            <section className="remediation-panel">
              <div className="remediation-heading">
                <div>
                  <span className="eyebrow">Deterministic function · zero LLM tokens</span>
                  <h2>Canary blast-radius simulation</h2>
                </div>
                <span className={`risk-badge ${snapshot.blastRadius.status.toLowerCase()}`}>
                  {snapshot.blastRadius.status}
                </span>
              </div>
              <div className="slider-row">
                <label htmlFor="traffic">
                  Canary traffic <strong>{snapshot.blastRadius.trafficPct}%</strong>
                </label>
                <input
                  id="traffic"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={snapshot.blastRadius.trafficPct}
                  onChange={(event) => void updateTraffic(Number(event.target.value))}
                />
              </div>
              <div className="projection-grid">
                <div>
                  <span>Projected error rate</span>
                  <strong>{snapshot.blastRadius.projectedErrorRate}%</strong>
                </div>
                <div>
                  <span>Replicas affected</span>
                  <strong>{snapshot.blastRadius.replicasAffected}/24</strong>
                </div>
                <div>
                  <span>Recommended action</span>
                  <strong>Rollback PR #4821</strong>
                </div>
              </div>

              <div className="approval-card">
                <ShieldAlert size={22} />
                <div>
                  <span className="eyebrow">Secure server hydration · bypassed LLM prompt</span>
                  <h3>Break-glass rollback approval</h3>
                  <p>
                    {snapshot.breakGlass.clusterDisplay} · {snapshot.breakGlass.namespace} ·{' '}
                    {snapshot.breakGlass.auditTokenId}
                  </p>
                  <code>{snapshot.rollbackCommand}</code>
                </div>
                <button
                  type="button"
                  className="approve-button"
                  onClick={() => void approveRollback()}
                  disabled={snapshot.status === 'MITIGATED'}
                >
                  {snapshot.status === 'MITIGATED' ? (
                    <>
                      <Check size={16} /> Mitigated
                    </>
                  ) : (
                    <>
                      <Copy size={16} /> Approve & copy
                    </>
                  )}
                </button>
              </div>
            </section>
          )}
        </section>
        <Inspector events={events} tab={tab} onTab={setTab} />
      </div>
    </main>
  )
}
