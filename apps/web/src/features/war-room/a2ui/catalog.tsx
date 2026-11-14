import { A2uiSurface, createComponentImplementation, type ReactCatalogComponent } from '@a2ui/react'
import {
  blastRadiusGaugeApi,
  diffSnippetCardApi,
  metricSparklineApi,
  WARROOM_CATALOG_ID,
} from '@warroom/a2ui-catalog'
import { Catalog } from '@a2ui/web_core/catalog'
import type { SurfaceModel } from '@a2ui/web_core/state'

function linePath(values: number[], width = 420, height = 112) {
  if (values.length < 2) return ''
  const max = Math.max(...values, 1)
  return values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * width
      const y = height - (value / max) * height
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
}

const metricImplementation = createComponentImplementation(metricSparklineApi, ({ props }) => {
  const latest = props.values.at(-1) ?? 0
  const path = linePath(props.values)
  return (
    <article className="metric-card" data-testid="a2ui-metric-card">
      <div className="metric-heading">
        <div>
          <span className="eyebrow">A2UI surface · live telemetry</span>
          <h2>{props.title}</h2>
        </div>
        <strong>
          {latest.toLocaleString()} <small>{props.unit}</small>
        </strong>
      </div>
      <svg
        className="sparkline"
        role="img"
        aria-label={`${props.title} reached ${latest} ${props.unit}`}
        viewBox="0 0 420 120"
      >
        <defs>
          <linearGradient id="metric-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff615a" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ff615a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line
          x1="0"
          x2="420"
          y1={112 - (props.thresholdMs / Math.max(...props.values)) * 112}
          y2={112 - (props.thresholdMs / Math.max(...props.values)) * 112}
          stroke="#ffb454"
          strokeDasharray="5 5"
        />
        <path d={`${path} L 420 112 L 0 112 Z`} fill="url(#metric-fill)" />
        <path d={path} fill="none" stroke="#ff615a" strokeWidth="3" />
      </svg>
      <div className="metric-foot">
        <span>Baseline 140 ms</span>
        <span className="danger-text">SLA {props.thresholdMs} ms</span>
      </div>
    </article>
  )
})

const diffImplementation = createComponentImplementation(diffSnippetCardApi, ({ props }) => (
  <article className="panel">
    <span className="eyebrow">Release evidence</span>
    <h3>{props.prTitle}</h3>
    <p>
      {props.author} · {props.filePath}
    </p>
    <pre>{props.diffText}</pre>
  </article>
))

const gaugeImplementation = createComponentImplementation(blastRadiusGaugeApi, ({ props }) => (
  <article className="panel">
    <span className={`status-dot ${props.status.toLowerCase()}`}>{props.status}</span>
    <strong>{props.errorRate}% projected errors</strong>
    <p>{props.replicasAffected} replicas affected</p>
  </article>
))

export const reactWarRoomCatalog = new Catalog<ReactCatalogComponent>(
  WARROOM_CATALOG_ID,
  '1.0',
  [metricImplementation, diffImplementation, gaugeImplementation],
  [],
  {
    title: 'War Room React Catalog',
    declaredProtocolVersion: '1.0',
  },
)

export function WarRoomA2uiSurface({ surface }: { surface: SurfaceModel<ReactCatalogComponent> }) {
  return <A2uiSurface surface={surface} />
}
