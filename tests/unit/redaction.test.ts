import { describe, expect, it } from 'vitest'
import { redact } from '@warroom/observability'

describe('redact', () => {
  it('removes sensitive values recursively', () => {
    const value = redact({
      incident: 'INC-904',
      nested: { approvalHash: 'sha256:secret', token: 'token-value' },
    })
    expect(JSON.stringify(value)).not.toContain('sha256:secret')
    expect(JSON.stringify(value)).not.toContain('token-value')
    expect(value).toEqual({
      incident: 'INC-904',
      nested: { approvalHash: '[REDACTED]', token: '[REDACTED]' },
    })
  })
})
