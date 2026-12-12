import { createLazyFileRoute } from '@tanstack/react-router'
import { WarRoom } from '../features/war-room/components/WarRoom'

export const Route = createLazyFileRoute('/incidents/$incidentId')({
  component: WarRoom,
})
