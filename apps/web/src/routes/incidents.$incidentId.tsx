import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { WarRoom } from '../features/war-room/components/WarRoom'

const searchSchema = z.object({
  inspector: z.enum(['a2ui', 'stream', 'trace']).catch('a2ui'),
})

export const Route = createFileRoute('/incidents/$incidentId')({
  validateSearch: searchSchema,
  component: WarRoom,
})
