import { A2A_PROTOCOL_VERSION, AGENT_CARD_PATH, type AgentCard, Role, TaskState } from '@a2a-js/sdk'
import {
  AgentEvent,
  type AgentExecutor,
  DefaultRequestHandler,
  type ExecutionEventBus,
  InMemoryTaskStore,
  type RequestContext,
} from '@a2a-js/sdk/server'
import { agentCardHandler, jsonRpcHandler, UserBuilder } from '@a2a-js/sdk/server/express'
import { releaseDiagnosis } from '@warroom/scenario'
import express from 'express'

class ReleaseAgentExecutor implements AgentExecutor {
  async execute(context: RequestContext, eventBus: ExecutionEventBus) {
    eventBus.publish(
      AgentEvent.task({
        id: context.taskId,
        contextId: context.contextId,
        status: {
          state: TaskState.TASK_STATE_COMPLETED,
          timestamp: new Date().toISOString(),
          message: undefined,
        },
        artifacts: [],
        history: [context.userMessage],
        metadata: {},
      }),
    )
    eventBus.publish(
      AgentEvent.message({
        role: Role.ROLE_AGENT,
        messageId: crypto.randomUUID(),
        parts: [
          {
            content: { $case: 'text', value: JSON.stringify(releaseDiagnosis) },
            metadata: {},
            filename: '',
            mediaType: 'application/json',
          },
        ],
        contextId: context.contextId,
        taskId: context.taskId,
        extensions: [],
        metadata: {},
        referenceTaskIds: [],
      }),
    )
  }

  async cancelTask(_taskId: string, eventBus: ExecutionEventBus) {
    eventBus.finished()
  }
}

export function startReleaseAgent(port = Number(process.env.PORT ?? 10002)) {
  const card: AgentCard = {
    name: 'War Room Release Specialist',
    description: 'Correlates deterministic releases and incident regressions.',
    supportedInterfaces: [
      {
        url: `http://127.0.0.1:${port}/`,
        protocolBinding: 'JSONRPC',
        protocolVersion: A2A_PROTOCOL_VERSION,
        tenant: '',
      },
    ],
    provider: { organization: 'War Room Demo', url: 'https://demo.internal' },
    version: '1.0.0',
    capabilities: {
      streaming: false,
      pushNotifications: false,
      extensions: [],
      extendedAgentCard: false,
    },
    securitySchemes: {},
    securityRequirements: [],
    defaultInputModes: ['application/json', 'text'],
    defaultOutputModes: ['application/json'],
    skills: [
      {
        id: 'correlate_release',
        name: 'Correlate release',
        description: 'Correlate recent releases with an incident.',
        tags: ['release', 'incident'],
        examples: ['Correlate releases for INC-904'],
        inputModes: ['application/json', 'text'],
        outputModes: ['application/json'],
        securityRequirements: [],
      },
    ],
    documentationUrl: '',
    signatures: [],
  }
  const requestHandler = new DefaultRequestHandler(
    card,
    new InMemoryTaskStore(),
    new ReleaseAgentExecutor(),
  )
  const app = express()
  app.get('/health', (_request, response) => response.json({ ok: true, service: 'release-agent' }))
  app.use(`/${AGENT_CARD_PATH}`, agentCardHandler({ agentCardProvider: requestHandler }))
  app.use(jsonRpcHandler({ requestHandler, userBuilder: UserBuilder.noAuthentication }))
  return app.listen(port, '127.0.0.1', () => {
    console.info(`release-agent listening on http://127.0.0.1:${port}`)
  })
}

if (import.meta.url === `file://${process.argv[1]}`) startReleaseAgent()
