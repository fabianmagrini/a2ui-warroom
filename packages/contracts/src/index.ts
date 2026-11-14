import { z } from 'zod'

export const IncidentStatusSchema = z.enum([
  'IDLE',
  'INVESTIGATING',
  'DIAGNOSED',
  'SIMULATING',
  'AWAITING_APPROVAL',
  'ROLLING_BACK',
  'MITIGATED',
])

export type IncidentStatus = z.infer<typeof IncidentStatusSchema>

export const MetricPointSchema = z.object({
  offsetSeconds: z.number().int().nonnegative(),
  value: z.number().nonnegative(),
})

export const LatencyMetricsSchema = z.object({
  service: z.string(),
  region: z.string(),
  unit: z.literal('ms'),
  thresholdMs: z.number().positive(),
  poolUsed: z.number().int().nonnegative(),
  poolCapacity: z.number().int().positive(),
  points: z.array(MetricPointSchema).min(2),
})

export const PullRequestSchema = z.object({
  id: z.literal('PR-4821'),
  number: z.literal(4821),
  title: z.string(),
  author: z.string(),
  filePath: z.string(),
  diffText: z.string(),
})

export const SpecialistDiagnosisSchema = z.object({
  specialist: z.enum(['db-agent', 'release-agent']),
  summary: z.string(),
  confidence: z.number().min(0).max(1),
  evidence: z.array(z.string()),
})

export const BlastRadiusSchema = z.object({
  trafficPct: z.number().min(0).max(100),
  projectedErrorRate: z.number().min(0).max(100),
  replicasAffected: z.number().int().nonnegative(),
  status: z.enum(['SAFE', 'WARNING', 'CRITICAL']),
})

export const BreakGlassContextSchema = z.object({
  clusterDisplay: z.string(),
  namespace: z.string(),
  auditTokenId: z.string(),
  approvalHash: z.string(),
})

export const TraceEventSchema = z.object({
  id: z.string(),
  runId: z.string(),
  traceId: z.string(),
  spanId: z.string(),
  parentSpanId: z.string().optional(),
  timestamp: z.string().datetime(),
  protocol: z.enum(['ag-ui', 'a2ui', 'a2a', 'mcp', 'function']),
  direction: z.enum(['in', 'out', 'internal']),
  source: z.string(),
  type: z.string(),
  title: z.string(),
  durationMs: z.number().nonnegative().optional(),
  bypassedLlm: z.boolean().optional(),
  payload: z.unknown().optional(),
})

export const IncidentSnapshotSchema = z.object({
  incidentId: z.literal('INC-904'),
  status: IncidentStatusSchema,
  metrics: LatencyMetricsSchema.optional(),
  dbDiagnosis: SpecialistDiagnosisSchema.optional(),
  releaseDiagnosis: SpecialistDiagnosisSchema.optional(),
  pullRequest: PullRequestSchema.optional(),
  blastRadius: BlastRadiusSchema,
  breakGlass: BreakGlassContextSchema.optional(),
  rollbackCommand: z.string().optional(),
})

export type LatencyMetrics = z.infer<typeof LatencyMetricsSchema>
export type PullRequest = z.infer<typeof PullRequestSchema>
export type SpecialistDiagnosis = z.infer<typeof SpecialistDiagnosisSchema>
export type BlastRadius = z.infer<typeof BlastRadiusSchema>
export type BreakGlassContext = z.infer<typeof BreakGlassContextSchema>
export type TraceEvent = z.infer<typeof TraceEventSchema>
export type IncidentSnapshot = z.infer<typeof IncidentSnapshotSchema>
