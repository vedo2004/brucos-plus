import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import Dropdown from '../../components/Dropdown'
import PageHeader from '../../components/PageHeader'

// ADM-02: the admin panel. Each tab is its own page with its own URL (requirements §10);
// the page of the open tab is shown where <Outlet /> is.
// Pages shown here don't need their own container or PageHeader: this layout has them.
const SECTIONS = [
  { path: '/admin/users', label: 'Users' },
  { path: '/admin/dormitories', label: 'Dormitories' },
  { path: '/admin/guides', label: 'Student life guides' },
  { path: '/admin/scholarships', label: 'Scholarships' },
  { path: '/admin/instructions', label: 'Instructions' },
]

export default function AdminLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  // The tab of the open page. "Starts with", so /admin/guides/new still counts as Student life guides.
  const openSection = SECTIONS.find((section) => pathname.startsWith(section.path))

  return (
    <div className="container py-5">
      <PageHeader title="Admin" subtitle="Manage users and the content students see." />

      {/* Wider screens (768px and up): the glass pill.
      NavLink adds "active" to the tab of the open page, also on /admin/guides/new. */}
      <nav className="glass tab-switch tab-switch-lg mb-4 d-none d-md-grid" aria-label="Admin sections">
        {SECTIONS.map((section) => (
          <NavLink key={section.path} to={section.path} className="tab-switch-btn">
            {section.label}
          </NavLink>
        ))}
      </nav>


      {/* Smaller screens: a dropdown, like on Instructions and Student life */}
      <Dropdown
        className="mb-4 d-md-none"
        label="Admin section"
        value={openSection?.path ?? ''}
        onChange={(path) => navigate(path)}
        options={SECTIONS.map((section) => ({ value: section.path, label: section.label }))}
      />

      <Outlet />
    </div>
  )
}
