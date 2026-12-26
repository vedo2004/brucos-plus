import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { usePendingRequests } from '../context/PendingRequestsContext'
import ThemeToggle from './ThemeToggle'
import Avatar from './Avatar'
import Logo from './Logo'

export default function Navbar(){
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pendingCount } = usePendingRequests() // INS-13
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  // Escape closes the phone menu. The listener exists only while the menu is open.
  useEffect(() => {
    if (!menuOpen) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  function handleLogout() {
    closeMenu()
    logout()
    navigate('/login')
  }

  return (
    <>
    <nav className="navbar navbar-expand-lg sticky-top glass">
      <div className="container">
        <Link className="navbar-brand" to="/" onClick={closeMenu}>
            <Logo />
        </Link>

        <button
          className="navbar-toggler position-relative"
          type="button"
          aria-controls="mainNav"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="navbar-toggler-icon"></span>
          {/* INS-13: on phones the number is inside the closed menu, so a gold dot points to it */}
          {pendingCount > 0 && !menuOpen && <span className="navbar-dot"></span>}
        </button>

        {/* Phones: the dark layer behind the menu. A tap on it closes the menu, like the X */}
        <div className={menuOpen ? 'menu-backdrop show d-lg-none' : 'menu-backdrop d-lg-none'} onClick={closeMenu}></div>

        <div className={menuOpen ? 'collapse navbar-collapse show' : 'collapse navbar-collapse'} id="mainNav">
          <div className="navbar-menu">

            <div className="menu-head d-lg-none">
              <span className="h4 mb-0">Menu</span>
              <button
                type="button"
                className="btn btn-outline-primary menu-close"
                aria-label="Close menu"
                onClick={closeMenu}
              >
                <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6 L18 18 M18 6 L6 18" />
                </svg>
              </button>
            </div>
            {/* UI-04: in the middle, where you can go */}
            <ul className="navbar-nav">
              <li className="nav-item">
                <NavLink className="nav-link" to="/dormitories" onClick={closeMenu}>Dormitories</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/student-life" onClick={closeMenu}>Student life</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/scholarships" onClick={closeMenu}>Scholarships</NavLink>
              </li>
              <li className="nav-item">
                {/* INS-13: with requests waiting, the link shows how many and opens that tab */}
                <NavLink
                  className="nav-link"
                  to={pendingCount > 0 ? '/instructions?tab=received' : '/instructions'}
                  onClick={closeMenu}
                >
                  Instructions
                  {pendingCount > 0 && (
                    <span className="badge rounded-pill badge-accent ms-1">
                      {pendingCount}
                      <span className="visually-hidden"> waiting for your answer</span>
                    </span>
                  )}
                </NavLink>
              </li>
              {user?.role === 'ADMIN' && (
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin" onClick={closeMenu}>Admin</NavLink>
                </li>
              )}
            </ul>

            {/* On the right, your account */}
            <ul className={user ? 'navbar-nav navbar-account' : 'navbar-nav navbar-account navbar-guest'}>
              {user ? (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/profile" aria-label={`Profile: ${user.firstName}`} onClick={closeMenu}>
                      <Avatar user={user} size={28} />
                      <span className="navbar-name">{user.firstName}</span>
                    </NavLink>
                  </li>
                  <li className="nav-item navbar-logout">
                    <button className="btn btn-outline-primary btn-sm rounded-pill text-nowrap" onClick={handleLogout}>
                      Log out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item">
                    <Link className="btn btn-outline-primary btn-sm rounded-pill" to="/login" onClick={closeMenu}>Log in</Link>
                  </li>
                  <li className="nav-item">
                    <Link className="btn btn-primary btn-sm rounded-pill" to="/register" onClick={closeMenu}>Register</Link>
                  </li>
                </>
              )}
              <li className="nav-item">
                <ThemeToggle />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
    {/* Phones: an invisible layer under the open menu. A tap on it only closes the menu */}
    {menuOpen && <div className="navbar-backdrop d-lg-none" onClick={closeMenu}></div>}
    </>
  )
}
