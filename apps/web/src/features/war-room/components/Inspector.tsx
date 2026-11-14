import type { TraceEvent } from '@warroom/contracts'
import { Braces, Network, Radio, ShieldCheck } from 'lucide-react'

type InspectorTab = 'a2ui' | 'stream' | 'trace'

export function Inspector({
  events,
  tab,
  onTab,
}: {
  events: TraceEvent[]
  tab: InspectorTab
  onTab: (tab: InspectorTab) => void
}) {
  const compiled = [...events].reverse().find((event) => event.type === 'EXPRESS_COMPILED')
    ?.payload as { express?: string; messages?: unknown[] } | undefined

  return (
    <aside className="inspector">
      <header>
        <div>
          <span className="eyebrow">Protocol inspector</span>
          <h2>Runtime evidence</h2>
        </div>
        <span className="live-chip">
          <i /> LIVE
        </span>
      </header>
      <nav aria-label="Inspector tabs">
        <button
          type="button"
          className={tab === 'a2ui' ? 'active' : ''}
          onClick={() => onTab('a2ui')}
        >
          <Braces size={15} /> A2UI
        </button>
        <button
          type="button"
          className={tab === 'stream' ? 'active' : ''}
          onClick={() => onTab('stream')}
        >
          <Radio size={15} /> AG-UI
        </button>
        <button
          type="button"
          className={tab === 'trace' ? 'active' : ''}
          onClick={() => onTab('trace')}
        >
          <Network size={15} /> A2A + MCP
        </button>
      </nav>

      {tab === 'a2ui' && (
        <div className="inspector-body code-view">
          <section>
            <div className="section-label">
              <span>Express source</span>
              <b>MODEL FORMAT</b>
            </div>
            <pre>{compiled?.express ?? 'Waiting for an A2UI surface…'}</pre>
          </section>
          <section>
            <div className="section-label">
              <span>Wire JSON</span>
              <b>v1.0 VALIDATED</b>
            </div>
            <pre>{compiled?.messages ? JSON.stringify(compiled.messages, null, 2) : '—'}</pre>
          </section>
        </div>
      )}

      {tab === 'stream' && (
        <div className="inspector-body timeline">
          {events
            .filter((event) => event.protocol === 'ag-ui' || event.protocol === 'function')
            .map((event) => (
              <TraceRow key={event.id} event={event} />
            ))}
          {!events.length && <Empty />}
        </div>
      )}

      {tab === 'trace' && (
        <div className="inspector-body timeline">
          {events
            .filter((event) => ['mcp', 'a2a'].includes(event.protocol))
            .map((event) => (
              <TraceRow key={event.id} event={event} />
            ))}
          {!events.length && <Empty />}
        </div>
      )}
    </aside>
  )
}

function TraceRow({ event }: { event: TraceEvent }) {
  return (
    <article className="trace-row">
      <span className={`protocol-icon ${event.protocol}`}>{event.protocol.toUpperCase()}</span>
      <div>
        <strong>{event.title}</strong>
        <small>
          {event.source} · {event.spanId}
        </small>
        {event.bypassedLlm && (
          <em>
            <ShieldCheck size={12} /> Bypassed LLM prompt
          </em>
        )}
      </div>
    </article>
  )
}

function Empty() {
  return <p className="empty-state">Trigger INC-904 to capture protocol evidence.</p>
}
