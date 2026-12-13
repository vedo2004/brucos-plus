import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import PageHeader from '../../components/PageHeader'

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
  const location = useLocation()
  const navigate = useNavigate()

  // The section the open page belongs to. "Starts with", so /admin/guides/new still counts as
  // Student life guides (the NavLink tabs already work like that).
  const currentSection = SECTIONS.find((section) => location.pathname.startsWith(section.path))

  return (
    <div className="container py-5">
      <PageHeader title="Admin" subtitle="Manage users and the content students see." />

      {/* Wider screens (768px and up): tabs. NavLink adds "active" to the tab of the open page. */}
      <ul className="nav nav-tabs mb-4 d-none d-md-flex">
        {SECTIONS.map((section) => (
          <li className="nav-item" key={section.path}>
            <NavLink to={section.path} className="nav-link">
              {section.label}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Smaller screens: a dropdown, like Student life */}
      <select
        className="form-select mb-4 d-md-none"
        aria-label="Admin section"
        value={currentSection?.path ?? ''}
        onChange={(event) => navigate(event.target.value)}
      >
        {SECTIONS.map((section) => (
          <option key={section.path} value={section.path}>
            {section.label}
          </option>
        ))}
      </select>

      <Outlet />
    </div>
  )
}