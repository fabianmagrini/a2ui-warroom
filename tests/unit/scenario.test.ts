import { describe, expect, it } from 'vitest'
import { estimateBlastRadius } from '@warroom/scenario'

describe('estimateBlastRadius', () => {
  it('returns deterministic bounded projections', () => {
    expect(estimateBlastRadius(0)).toEqual({
      trafficPct: 0,
      projectedErrorRate: 0.4,
      replicasAffected: 0,
      status: 'SAFE',
    })
    expect(estimateBlastRadius(100)).toEqual({
      trafficPct: 100,
      projectedErrorRate: 12.2,
      replicasAffected: 24,
      status: 'CRITICAL',
    })
  })

  it('bounds invalid percentages', () => {
    expect(estimateBlastRadius(-5).trafficPct).toBe(0)
    expect(estimateBlastRadius(140).trafficPct).toBe(100)
  })
})
