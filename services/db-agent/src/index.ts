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
import { dbDiagnosis } from '@warroom/scenario'
import express from 'express'

class DbAgentExecutor implements AgentExecutor {
  async execute(context: RequestContext, eventBus: ExecutionEventBus) {
    const task = {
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
    }
    eventBus.publish(AgentEvent.task(task))
    eventBus.publish(
      AgentEvent.message({
        role: Role.ROLE_AGENT,
        messageId: crypto.randomUUID(),
        parts: [
          {
            content: { $case: 'text', value: JSON.stringify(dbDiagnosis) },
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

export function startDbAgent(port = Number(process.env.PORT ?? 10001)) {
  const card: AgentCard = {
    name: 'War Room DB Specialist',
    description: 'Diagnoses deterministic database saturation incidents.',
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
        id: 'diagnose_database',
        name: 'Diagnose database',
        description: 'Diagnose checkout database saturation.',
        tags: ['database', 'incident'],
        examples: ['Diagnose INC-904'],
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
    new DbAgentExecutor(),
  )
  const app = express()
  app.get('/health', (_request, response) => response.json({ ok: true, service: 'db-agent' }))
  app.use(`/${AGENT_CARD_PATH}`, agentCardHandler({ agentCardProvider: requestHandler }))
  app.use(jsonRpcHandler({ requestHandler, userBuilder: UserBuilder.noAuthentication }))
  return app.listen(port, '127.0.0.1', () => {
    console.info(`db-agent listening on http://127.0.0.1:${port}`)
  })
}

if (import.meta.url === `file://${process.argv[1]}`) startDbAgent()
