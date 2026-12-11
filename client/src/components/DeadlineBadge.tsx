import { getDeadlineStatus, type DeadlineStatus } from '../utils/dates'

// SCH-06: for each status, the text on the badge and its Bootstrap color class.
// Closed is red so it stands out; the "Applications closed" button stays grey (btn-secondary).
const BADGES: Record<DeadlineStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'text-bg-success' },
  closingSoon: { label: 'Closes soon', className: 'text-bg-warning' },
  closed: { label: 'Closed', className: 'text-bg-danger' },
}

type Props = {
  deadline: string
}

// SCH-06: the status badge shown right after "Deadline: <date>" on the card and the detail page
export default function DeadlineBadge({ deadline }: Props) {
  const badge = BADGES[getDeadlineStatus(deadline)]
  return <span className={`badge ${badge.className} ms-2`}>{badge.label}</span>
}
