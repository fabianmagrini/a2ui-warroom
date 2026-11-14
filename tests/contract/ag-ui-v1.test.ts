import { EventType, PROTOCOL_VERSION } from '@ag-ui/core'
import { describe, expect, it } from 'vitest'

describe('AG-UI v1 lifecycle', () => {
  it('uses official v1 event discriminators and protocol version', () => {
    expect(PROTOCOL_VERSION).toMatch(/^1\./)
    expect(EventType.RUN_STARTED).toBe('RUN_STARTED')
    expect(EventType.RUN_FINISHED).toBe('RUN_FINISHED')
  })
})
