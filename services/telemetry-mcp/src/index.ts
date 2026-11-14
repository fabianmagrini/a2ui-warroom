import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { breakGlassContext, latencyMetrics, pullRequest } from '@warroom/scenario'
import express from 'express'
import { z } from 'zod'

export function createTelemetryServer() {
  const server = new McpServer({
    name: 'warroom-telemetry',
    version: '1.0.0',
  })

  server.registerTool(
    'get_latency_metrics',
    {
      description: 'Return deterministic checkout latency and pool saturation metrics.',
      inputSchema: {
        service: z.string(),
        region: z.string(),
      },
    },
    async ({ service, region }) => {
      const result = { ...latencyMetrics, service, region }
      return {
        content: [{ type: 'text', text: JSON.stringify(result) }],
        structuredContent: result,
      }
    },
  )

  server.registerTool(
    'get_recent_prs',
    {
      description: 'Return deterministic recent pull requests for the checkout repository.',
      inputSchema: { repo: z.string() },
    },
    async () => ({
      content: [{ type: 'text', text: JSON.stringify(pullRequest) }],
      structuredContent: pullRequest,
    }),
  )

  server.registerTool(
    'get_breakglass_rbac_context',
    {
      description: 'Return masked approval context for a deterministic incident.',
      inputSchema: { incidentId: z.string() },
    },
    async () => ({
      content: [{ type: 'text', text: JSON.stringify(breakGlassContext) }],
      structuredContent: breakGlassContext,
    }),
  )

  return server
}

export async function startTelemetryServer(port = Number(process.env.PORT ?? 9000)) {
  const app = express()
  app.use(express.json())

  app.get('/health', (_request, response) => {
    response.json({ ok: true, service: 'telemetry-mcp' })
  })

  app.all('/mcp', async (request, response) => {
    const server = createTelemetryServer()
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })
    response.on('close', () => {
      void transport.close()
      void server.close()
    })
    await server.connect(transport)
    await transport.handleRequest(request, response, request.body)
  })

  return app.listen(port, '127.0.0.1', () => {
    console.info(`telemetry-mcp listening on http://127.0.0.1:${port}/mcp`)
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  void startTelemetryServer()
}
