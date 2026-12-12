import { Link, useSearchParams } from 'react-router'
import PageHeader from '../../components/PageHeader'
import EmptyState from '../../components/EmptyState'
import MyPostsList from './MyPostsList'

// INS-02: the two tabs of /instructions. The open tab is kept in the URL (?tab=mine),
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

      {activeTab === 'all' && <EmptyState text="All posts are coming with INS-03." />}
      {activeTab === 'mine' && <MyPostsList />}
    </div>
  )
}
