import type { Appointment } from '../types'
import { getAppointmentStatus, type AppointmentDisplayStatus } from '../utils/booking'

// INS-09: for each status, the text on the badge and its Bootstrap color class
const BADGES: Record<AppointmentDisplayStatus, { label: string; className: string }> = {
  waiting: { label: 'Waiting for answer', className: 'text-bg-warning' },
  approved: { label: 'Approved', className: 'text-bg-success' },
  declined: { label: 'Declined', className: 'text-bg-danger' },
  cancelled: { label: 'Cancelled', className: 'text-bg-secondary' },
  completed: { label: 'Completed', className: 'text-bg-primary' },
  expired: { label: 'Expired', className: 'text-bg-secondary' },
}

type Props = {
  appointment: Pick<Appointment, 'status' | 'startTime' | 'endTime'>
}

// INS-09: the status badge on a My appointments or History card
export default function AppointmentStatusBadge({ appointment }: Props) {
  const badge = BADGES[getAppointmentStatus(appointment)]
  return <span className={`badge ${badge.className}`}>{badge.label}</span>
}
