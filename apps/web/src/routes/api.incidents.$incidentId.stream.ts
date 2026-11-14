import { createFileRoute } from '@tanstack/react-router'
import { buildScenarioEvents } from '../server/orchestration/scenario'

function encode(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`
}

export const Route = createFileRoute('/api/incidents/$incidentId/stream')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (params.incidentId !== 'INC-904') {
          return Response.json({ error: 'Unknown incident' }, { status: 404 })
        }

        const stream = new ReadableStream({
          async start(controller) {
            const encoder = new TextEncoder()
            try {
              const events = await buildScenarioEvents()
              for (const event of events) {
                controller.enqueue(encoder.encode(encode(event)))
                await new Promise((resolve) => setTimeout(resolve, 120))
              }
              controller.enqueue(encoder.encode(encode({ kind: 'complete' })))
            } catch (error) {
              controller.enqueue(
                encoder.encode(
                  encode({
                    kind: 'error',
                    message: error instanceof Error ? error.message : 'Scenario failed',
                  }),
                ),
              )
            } finally {
              controller.close()
            }
          },
        })

        return new Response(stream, {
          headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            Connection: 'keep-alive',
            'X-Accel-Buffering': 'no',
          },
        })
      },
    },
  },
})
