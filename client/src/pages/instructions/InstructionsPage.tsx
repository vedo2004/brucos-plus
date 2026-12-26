import { Link, useSearchParams } from 'react-router'
import PageHeader from '../../components/PageHeader'
import AllPostsList from './AllPostsList'
import MyPostsList from './MyPostsList'

// INS-02, INS-03: the two tabs of /instructions. The open tab is kept in the URL (?tab=mine),
// so after creating or editing a post you come back to My posts, and Refresh keeps the tab.
const TABS = [
  { key: 'all', label: 'All posts' },
  { key: 'mine', label: 'My posts' },
]

export default function InstructionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  // Anything other than "mine" (no tab, or a typo in the URL) opens All posts
  const activeTab = searchParams.get('tab') === 'mine' ? 'mine' : 'all'

  // Clicking a tab only changes the URL; activeTab above follows it
  function selectTab(key: string) {
    setSearchParams({ tab: key }, { replace: true })
  }

  return (
    <div className="container py-5">
      <PageHeader
        title="Instructions"
        subtitle="Find a tutor for your course, or offer tutoring yourself."
        actions={
          <Link to="/instructions/new" className="btn btn-primary">
            New post
          </Link>
        }
      />

      {/* The same glass pill as on Appointments */}
      <div className="glass tab-switch tab-switch-sm mb-4" role="group" aria-label="Instructions">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={tab.key === activeTab ? 'tab-switch-btn active' : 'tab-switch-btn'}
            aria-pressed={tab.key === activeTab}
            onClick={() => selectTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'all' && <AllPostsList />}
      {activeTab === 'mine' && <MyPostsList />}
    </div>
  )
}
