import type {
  BlastRadius,
  BreakGlassContext,
  LatencyMetrics,
  PullRequest,
  SpecialistDiagnosis,
} from '@warroom/contracts'

const values = [
  140, 146, 151, 149, 158, 165, 172, 181, 204, 260, 410, 740, 1120, 1680, 2350, 3120, 3890, 4410,
  4680, 4820,
]

export const latencyMetrics: LatencyMetrics = {
  service: 'checkout-api',
  region: 'ap-southeast-2',
  unit: 'ms',
  thresholdMs: 500,
  poolUsed: 98,
  poolCapacity: 100,
  points: values.map((value, index) => ({ offsetSeconds: index * 15, value })),
}

export const pullRequest: PullRequest = {
  id: 'PR-4821',
  number: 4821,
  title: 'Tighten pg pool timeout',
  author: 'maya.chen',
  filePath: 'services/checkout/src/db/pool.ts',
  diffText: '-  poolTimeoutMs: 5000,\n+  poolTimeoutMs: 150,',
}

export const dbDiagnosis: SpecialistDiagnosis = {
  specialist: 'db-agent',
  summary: 'Connection pool exhaustion is amplifying checkout latency.',
  confidence: 0.97,
  evidence: ['98 of 100 connections occupied', 'p99 latency reached 4,820 ms'],
}

export const releaseDiagnosis: SpecialistDiagnosis = {
  specialist: 'release-agent',
  summary: 'PR #4821 reduced the pool timeout immediately before the regression.',
  confidence: 0.94,
  evidence: ['poolTimeoutMs changed from 5000 to 150', 'deployed 8 minutes before spike'],
}

export const breakGlassContext: BreakGlassContext = {
  clusterDisplay: 'arn:aws:eks:ap-southeast-2:…:prod-checkout',
  namespace: 'prod-ap-se2',
  auditTokenId: 'aud_9f2a…',
  approvalHash: 'sha256:7b51…d9a0',
}

export function estimateBlastRadius(trafficPct: number): BlastRadius {
  const bounded = Math.max(0, Math.min(100, trafficPct))
  const projectedErrorRate = Number((0.4 + bounded * 0.118).toFixed(1))
  const replicasAffected = Math.min(24, Math.ceil((bounded / 100) * 24))
  const status = projectedErrorRate < 3 ? 'SAFE' : projectedErrorRate < 8 ? 'WARNING' : 'CRITICAL'

  return { trafficPct: bounded, projectedErrorRate, replicasAffected, status }
}

export const rollbackCommand = 'kubectl rollout undo deployment/checkout-api -n prod-ap-se2'
