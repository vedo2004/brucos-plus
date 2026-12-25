import { useSearchParams } from 'react-router'
import { usePendingRequests } from '../../context/PendingRequestsContext'
import PageHeader from '../../components/PageHeader'
import RequestsReceivedList from './RequestsReceivedList'
import MyAppointmentsList from './MyAppointmentsList'

// INS-07, INS-09: the three tabs of /appointments. The open tab is kept in the URL (?tab=received),
// so Refresh keeps it, and a link (e.g. the navbar's pending count, INS-13) can open a tab directly.
const TABS = [
  { key: 'mine', label: 'Upcoming' },
  { key: 'received', label: 'Requests' },
  { key: 'history', label: 'History' },
]

export default function AppointmentsPage() {
  const { pendingCount } = usePendingRequests() // the number next to Requests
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

      {/* One glass pill instead of Bootstrap tabs. The number is the navbar's (INS-13) */}
      <div className="glass tab-switch mb-4" role="group" aria-label="Appointments">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={tab.key === activeTab ? 'tab-switch-btn active' : 'tab-switch-btn'}
            aria-pressed={tab.key === activeTab}
            onClick={() => selectTab(tab.key)}
          >
            {tab.label}
            {tab.key === 'received' && pendingCount > 0 && (
              <span className="badge rounded-pill badge-accent ms-1">
                {pendingCount}
                <span className="visually-hidden"> waiting for your answer</span>
              </span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'mine' && <MyAppointmentsList view="upcoming" />}
      {activeTab === 'received' && <RequestsReceivedList />}
      {activeTab === 'history' && <MyAppointmentsList view="history" />}
    </div>
  )
}
