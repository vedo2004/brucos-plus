import { Link, useLocation } from 'react-router'
import { SECTION_INFO, type SectionKey } from '../sections'

// AUTH-07: what a visitor who is not logged in sees when they open a section (ProtectedRoute shows it).
// A short explanation of the section, and the way in: Log in or Register.
type Props = {
  section: SectionKey
}

export default function SectionIntroPage({ section }: Props) {
  const info = SECTION_INFO[section]
  const location = useLocation()

  // The address the visitor wanted, e.g. /scholarships/3 or /instructions?tab=mine.
  // Log in passes it on, so the login page can send them back here afterwards.
  const from = location.pathname + location.search

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-xl-7 reveal-list">
          <div className="card">
            <div className="card-body p-4 p-md-5">
              <h1 className="h2 fw-bold mb-2">{info.title}</h1>
              <div className="accent-bar mb-3"></div>
              <p className="lead mb-4">{info.description}</p>

              {/* What you get after logging in. d-flex keeps a long line's second row next to the ✓ */}
              <ul className="list-unstyled mb-4 reveal-list reveal-later">
                {info.points.map((point) => (
                  <li className="d-flex gap-2 mb-2" key={point}>
                    <span className="text-brand fw-bold" aria-hidden="true">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <p className="text-body-secondary mb-3">
                Log in to open {info.title}. New here? Register with your university email.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/login" state={{ from }} className="btn btn-primary">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-outline-primary">
                  Register
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}