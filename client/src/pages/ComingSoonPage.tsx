import { Link } from 'react-router'
import CenteredCard from '../components/CenteredCard'
import StatusIcon from '../components/StatusIcon'

type Props = {
  title: string
  reqIds?: string
}

// A page that is planned but not built yet (e.g. Appointments). UI-03: the same card as the login pages,
// with pulsing dots; the requirement IDs stay as a small note at the bottom.
export default function ComingSoonPage({ title, reqIds }: Props) {
  return (
    <CenteredCard
      title={title}
      icon={<StatusIcon name="wait" />}
      subtitle="This page is coming soon. We're still building it."
      footer={reqIds ? `Planned: ${reqIds}` : undefined}
    >
      <Link to="/" className="btn btn-outline-primary w-100">
        Back to home
      </Link>
    </CenteredCard>
  )
}