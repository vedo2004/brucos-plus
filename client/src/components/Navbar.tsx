import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function Navbar(){
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleLogout() {
    closeMenu()
    logout()
    navigate('/login')
  }

    return (
    <nav className="navbar navbar-expand-md sticky-top glass">
      <div className="container">
        <Link className="navbar-brand fw-bold text-brand" to="/" onClick={closeMenu}>
            Brucoš<span className="text-accent">+</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="mainNav"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={menuOpen ? 'collapse navbar-collapse show' : 'collapse navbar-collapse'} id="mainNav">
          <ul className="navbar-nav me-auto align-items-md-center">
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
              <NavLink className="nav-link" to="/instructions" onClick={closeMenu}>Instructions</NavLink>
            </li>
          </ul>

            <ul className="navbar-nav align-items-md-center">
            {user ? (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/appointments" onClick={closeMenu}>Appointments</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/profile" onClick={closeMenu}>{user.firstName}</NavLink>
                </li>
                {user.role === 'ADMIN' && (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin" onClick={closeMenu}>Admin</NavLink>
                  </li>
                )}
                <li className="nav-item">
                  <button className="btn btn-outline-primary btn-sm ms-md-2" onClick={handleLogout}>
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/login" onClick={closeMenu}>Log in</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/register" onClick={closeMenu}>Register</NavLink>
                </li>
              </>
            )}
            <li className="nav-item">
              <ThemeToggle />
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}
