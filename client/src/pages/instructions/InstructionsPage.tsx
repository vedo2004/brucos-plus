import { Link, useSearchParams } from 'react-router'
import { usePendingRequests } from '../../context/PendingRequestsContext'
import Dropdown from '../../components/Dropdown'
import PageHeader from '../../components/PageHeader'
import AllPostsList from './AllPostsList'
import MyPostsList from './MyPostsList'
import MyAppointmentsList from '../appointments/MyAppointmentsList'
import RequestsReceivedList from '../appointments/RequestsReceivedList'
import TeachingList from '../appointments/TeachingList'

// INS-02, INS-03, INS-07, INS-09: the five tabs of /tutoring. The open tab is kept in the URL
// (?tab=mine), so after creating or editing a post you come back to My posts, Refresh keeps the tab,
// and a link (e.g. the navbar's pending count, INS-13) can open a tab directly.
const TABS = [
  { key: 'all', label: 'Find a tutor' },
  { key: 'mine', label: 'My offers' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'received', label: 'Requests' },
  { key: 'history', label: 'History' },
]

export default function InstructionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { pendingCount } = usePendingRequests() // the number next to Requests
  // The tab named in the URL if it's one of TABS; anything else (no tab, or a typo) opens All posts
  const activeTab = TABS.find((tab) => tab.key === searchParams.get('tab'))?.key ?? 'all'

  // Clicking a tab only changes the URL; activeTab above follows it
  function selectTab(key: string) {
    setSearchParams({ tab: key }, { replace: true })
  }

  return (
    <div className="container py-5">
      <PageHeader
        title="Tutoring"
        subtitle="Find a tutor or offer tutoring yourself, and keep track of your lessons."
        actions={
          <Link to="/tutoring/new" className="btn btn-primary">
            Offer tutoring
          </Link>
        }
      />

      {/* Wider screens (768px and up): the glass pill. The number is the navbar's (INS-13) */}
      <div
        className="glass tab-switch tab-switch-lg mb-4 d-none d-md-grid"
        role="group"
        aria-label="Tutoring"
      >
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

      {/* Smaller screens: a dropdown, like on Student life */}
      <Dropdown
        className="mb-4 d-md-none"
        label="Tutoring"
        value={activeTab}
        onChange={selectTab}
        options={TABS.map((tab) => ({
          value: tab.key,
          label: tab.key === 'received' && pendingCount > 0 ? `${tab.label} (${pendingCount})` : tab.label,
        }))}
      />

      {activeTab === 'all' && <AllPostsList />}
      {activeTab === 'mine' && <MyPostsList />}
      {activeTab === 'upcoming' && (
        <>
          <TeachingList view="upcoming" />
          <h2 className="h5 mb-3">Lessons you booked</h2>
          <MyAppointmentsList view="upcoming" />
        </>
      )}
      {activeTab === 'received' && <RequestsReceivedList />}
      {activeTab === 'history' && (
        <>
          <TeachingList view="history" />
          <h2 className="h5 mb-3">Lessons you booked</h2>
          <MyAppointmentsList view="history" />
        </>
      )}
    </div>
  )
}
