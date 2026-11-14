import { createFileRoute } from '@tanstack/react-router'
import { estimateBlastRadius, rollbackCommand } from '@warroom/scenario'
import { z } from 'zod'

const MessageSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('estimate'), trafficPct: z.number().min(0).max(100) }),
  z.object({ type: z.literal('approve') }),
  z.object({
    type: z.literal('rendererFunctionResponse'),
    functionCallId: z.string(),
    success: z.boolean(),
  }),
])

export const Route = createFileRoute('/api/incidents/$incidentId/messages')({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        if (params.incidentId !== 'INC-904') {
          return Response.json({ error: 'Unknown incident' }, { status: 404 })
        }
        const parsed = MessageSchema.safeParse(await request.json())
        if (!parsed.success) {
          return Response.json({ error: 'Invalid renderer message' }, { status: 400 })
        }
        if (parsed.data.type === 'estimate') {
          return Response.json({
            version: '1.0',
            agentFunctionResponse: {
              surfaceId: 'incident-surface',
              functionCallId: `blast-${parsed.data.trafficPct}`,
              value: estimateBlastRadius(parsed.data.trafficPct),
            },
          })
        }
        if (parsed.data.type === 'approve') {
          return Response.json({
            version: '1.0',
            callRendererFunction: {
              surfaceId: 'incident-surface',
              functionCallId: 'copy-rollback-command',
              callFunction: {
                '@call': 'copy_kubectl_cmd',
                catalogId: 'https://demo.internal/catalogs/warroom/v1',
                args: {
                  command: rollbackCommand,
                  toastMessage: 'Rollback command copied',
                },
              },
            },
          })
        }
        return Response.json({
          status: parsed.data.success ? 'MITIGATED' : 'AWAITING_APPROVAL',
        })
      },
    },
  },
})
