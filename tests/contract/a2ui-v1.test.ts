import { ExpressParser } from '@a2ui/agent'
import { AgentToRendererMessageSchema } from '@a2ui/web_core/v1_0'
import { warRoomCatalog } from '@warroom/a2ui-catalog'
import { describe, expect, it } from 'vitest'

describe('A2UI v1.0 contract', () => {
  it('compiles Express into a valid v1.0 custom surface', () => {
    const parser = new ExpressParser(warRoomCatalog, 'incident-surface', '1.0')
    const messages = parser.compile(
      [
        'surface("incident-surface")',
        'root = MetricSparkline(title="Checkout p99", unit="ms", thresholdMs=500, values=[140, 4820])',
      ].join('\n'),
    )

    expect(messages).toHaveLength(1)
    expect(messages[0]?.version).toBe('1.0')
    expect(AgentToRendererMessageSchema.safeParse(messages[0]).success).toBe(true)
  })

  it('rejects a v0.9 message at the v1 schema boundary', () => {
    expect(
      AgentToRendererMessageSchema.safeParse({
        version: '0.9',
        createSurface: { surfaceId: 'legacy', catalogId: warRoomCatalog.id },
      }).success,
    ).toBe(false)
  })
})
