import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function Navbar(){
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

    return (
    <nav className="navbar navbar-expand-md sticky-top glass">
      <div className="container">
        <Link className="navbar-brand fw-bold text-brand" to="/">
            Brucoš<span className="text-accent">+</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto align-items-md-center">
            <li className="nav-item">
              <NavLink className="nav-link" to="/dormitories">Dormitories</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/student-life">Student life</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/scholarships">Scholarships</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/instructions">Instructions</NavLink>
            </li>
          </ul>

            <ul className="navbar-nav align-items-md-center">
            {user ? (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/profile">{user.firstName}</NavLink>
                </li>
                {user.role === 'ADMIN' && (
                  <li className="nav-item">
                    <NavLink className="nav-link" to="/admin">Admin</NavLink>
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
                  <NavLink className="nav-link" to="/login">Log in</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/register">Register</NavLink>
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