import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({
      to: '/incidents/$incidentId',
      params: { incidentId: 'INC-904' },
      search: { inspector: 'a2ui' as const },
    })
  },
})
