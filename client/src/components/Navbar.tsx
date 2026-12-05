import {Link, NavLink} from 'react-router'

export default function Navbar(){
    return (
    <nav className="navbar navbar-expand-md navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          Brucos+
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
          <ul className="navbar-nav me-auto">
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

          <ul className="navbar-nav">
            <li className="nav-item">
              <NavLink className="nav-link" to="/login">Log in</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/register">Register</NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}