import { Role, type SendMessageResult } from '@a2a-js/sdk'
import { ClientFactory } from '@a2a-js/sdk/client'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'

export async function callMcpTool<T>(
  name: string,
  args: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> {
  const client = new Client({ name: 'warroom-orchestrator', version: '1.0.0' })
  const transport = new StreamableHTTPClientTransport(
    new URL(process.env.TELEMETRY_MCP_URL ?? 'http://127.0.0.1:9000/mcp'),
  )
  try {
    await client.connect(transport)
    const result = await client.callTool({ name, arguments: args }, undefined, {
      signal,
    })
    if (result.isError) throw new Error(`MCP tool ${name} failed`)
    if (result.structuredContent) return result.structuredContent as T
    const content = result.content as Array<{ type: string; text?: string }>
    const text = content.find((part) => part.type === 'text')
    if (!text || text.type !== 'text') throw new Error(`MCP tool ${name} returned no data`)
    return JSON.parse(text.text ?? '') as T
  } finally {
    await client.close()
  }
}

function textFromA2aResult(result: SendMessageResult): string {
  if ('parts' in result) {
    const part = result.parts.find((candidate) => candidate.content?.$case === 'text')
    return part?.content?.$case === 'text' ? part.content.value : ''
  }
  const artifact = result.artifacts.at(-1)
  const part = artifact?.parts.find((candidate) => candidate.content?.$case === 'text')
  return part?.content?.$case === 'text' ? part.content.value : ''
}

export async function callA2aAgent<T>(
  url: string,
  prompt: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> {
  const client = await new ClientFactory().createFromUrl(url)
  const result = await client.sendMessage(
    {
      tenant: '',
      message: {
        messageId: crypto.randomUUID(),
        contextId: '',
        taskId: '',
        role: Role.ROLE_USER,
        parts: [
          {
            content: { $case: 'text', value: JSON.stringify(prompt) },
            metadata: {},
            filename: '',
            mediaType: 'application/json',
          },
        ],
        metadata: {},
        extensions: [],
        referenceTaskIds: [],
      },
      configuration: {
        acceptedOutputModes: ['application/json'],
        taskPushNotificationConfig: undefined,
        returnImmediately: false,
      },
      metadata: {},
    },
    { signal },
  )
  const text = textFromA2aResult(result)
  if (!text) throw new Error('A2A specialist returned no JSON result')
  return JSON.parse(text) as T
}
