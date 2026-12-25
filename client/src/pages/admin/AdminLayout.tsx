import { NavLink, Outlet, useLocation } from 'react-router'
import PageHeader from '../../components/PageHeader'
import { useOpenTabInView } from '../../hooks/useOpenTabInView'

// ADM-02: the admin panel. Each tab is its own page with its own URL (requirements §10);
// the page of the open tab is shown where <Outlet /> is.
// Pages shown here don't need their own container or PageHeader: this layout has them.
const SECTIONS = [
  { path: '/admin/users', label: 'Users' },
  { path: '/admin/dormitories', label: 'Dormitories' },
  { path: '/admin/guides', label: 'Student life guides' },
  { path: '/admin/scholarships', label: 'Scholarships' },
]

export default function AdminLayout() {
  const { pathname } = useLocation()
  const tabPill = useOpenTabInView(pathname)

  return (
    <div className="container py-5">
      <PageHeader title="Admin" subtitle="Manage users and the content students see." />

      {/* One glass pill, like on Student life: on phones it can be swiped sideways.
          NavLink adds "active" to the tab of the open page, also on /admin/guides/new. */}
      <nav className="glass tab-switch tab-switch-lg mb-4" aria-label="Admin sections" ref={tabPill}>
        {SECTIONS.map((section) => (
          <NavLink key={section.path} to={section.path} className="tab-switch-btn">
            {section.label}
          </NavLink>
        ))}
      </nav>

      <Outlet />
    </div>
  )
}
