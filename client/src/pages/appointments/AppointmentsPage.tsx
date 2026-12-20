import { useSearchParams } from 'react-router'
import PageHeader from '../../components/PageHeader'
import EmptyState from '../../components/EmptyState'
import RequestsReceivedList from './RequestsReceivedList'

// INS-07, INS-09: the three tabs of /appointments. The open tab is kept in the URL (?tab=received),
// so Refresh keeps it, and a link (e.g. the navbar's pending count, INS-13) can open a tab directly.
const TABS = [
  { key: 'mine', label: 'My appointments' },
  { key: 'received', label: 'Requests received' },
  { key: 'history', label: 'History' },
]

export default function AppointmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  // The tab named in the URL if it's one of TABS; anything else (no tab, or a typo) opens My appointments
  const activeTab = TABS.find((tab) => tab.key === searchParams.get('tab'))?.key ?? 'mine'

  // Clicking a tab only changes the URL; activeTab above follows it
  function selectTab(key: string) {
    setSearchParams({ tab: key }, { replace: true })
  }

  return (
    <div className="container py-5">
      <PageHeader
        title="Appointments"
        subtitle="Lessons you booked, and requests on your own posts."
      />

      <ul className="nav nav-tabs mb-4">
        {TABS.map((tab) => (
          <li className="nav-item" key={tab.key}>
            <button
              type="button"
              className={tab.key === activeTab ? 'nav-link active' : 'nav-link'}
              onClick={() => selectTab(tab.key)}
            >
              {tab.label}
            </button>
          </li>
        ))}
      </ul>

      {activeTab === 'mine' && <EmptyState text="Your booked lessons will show here soon (INS-09)." />}
      {activeTab === 'received' && <RequestsReceivedList />}
      {activeTab === 'history' && <EmptyState text="Your past lessons will show here soon (INS-09)." />}
    </div>
  )
}
