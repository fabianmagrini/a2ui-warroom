import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: () =>
        Response.json({
          ok: true,
          service: 'warroom-web',
          protocols: { a2ui: '1.0', a2a: '1.0', mcp: 'streamable-http' },
        }),
    },
  },
})
