import { warRoomCatalog } from '@warroom/a2ui-catalog'
import { describe, expect, it } from 'vitest'

describe('War Room catalog', () => {
  it('declares only A2UI v1.0 components and functions', () => {
    expect(warRoomCatalog.protocolVersion).toBe('1.0')
    expect([...warRoomCatalog.components.keys()]).toEqual([
      'MetricSparkline',
      'DiffSnippetCard',
      'BlastRadiusGauge',
    ])
    expect([...warRoomCatalog.functions.keys()]).toEqual([
      'estimate_blast_radius',
      'copy_kubectl_cmd',
    ])
    expect(warRoomCatalog.toJson().protocolVersion).toBe('1.0')
  })
})
