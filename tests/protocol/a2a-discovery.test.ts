import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { afterEach, describe, expect, it } from 'vitest'
import { startDbAgent } from '../../services/db-agent/src/index'

describe('A2A discovery boundary', () => {
  const servers: ReturnType<typeof startDbAgent>[] = []

  afterEach(async () => {
    await Promise.all(
      servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))),
    )
  })

  it('serves an official JSON-RPC agent card over a real socket', async () => {
    const server = startDbAgent(0)
    servers.push(server)
    if (!server.listening) await once(server, 'listening')
    const { port } = server.address() as AddressInfo

    const response = await fetch(`http://127.0.0.1:${port}/.well-known/agent-card.json`)
    const card = (await response.json()) as {
      name: string
      supportedInterfaces: Array<{ protocolBinding: string; protocolVersion: string }>
    }

    expect(response.ok).toBe(true)
    expect(card.name).toBe('War Room DB Specialist')
    expect(card.supportedInterfaces[0]).toMatchObject({
      protocolBinding: 'JSONRPC',
      protocolVersion: '1.0',
    })
  })
})
