import { Link } from 'react-router'
import { SECTION_INFO } from '../sections'

// UI-02: the footer at the bottom of every page: what Brucoš+ is, links to the four sections
// (from sections.ts, like the intro pages) and who made it.

// The year for "© 2026 Brucoš+". Worked out once when the app loads, not on every render:
// React expects a component to give the same result every time it draws (the linter checks this).
const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="footer glass">
      <div className="container py-4">
        <div className="row g-4">
          {/* Brand and one sentence about the site */}
          <div className="col-md-5">
            <Link className="footer-brand fw-bold text-brand text-decoration-none" to="/">
              Brucoš<span className="text-accent">+</span>
            </Link>
            <p className="small text-body-secondary mt-2 mb-0">
              Dormitories, student life, scholarships and peer tutoring for students in Sarajevo, in one place.
            </p>
          </div>

          {/* The four sections. Logged out, each one opens its intro page (AUTH-07). */}
          <div className="col-6 col-md-3">
            <h2 className="h6 fw-bold mb-3">Sections</h2>
            <ul className="list-unstyled small mb-0">
              {Object.values(SECTION_INFO).map((section) => (
                <li className="mb-2" key={section.path}>
                  <Link to={section.path}>{section.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About the project */}
          <div className="col-6 col-md-4">
            <h2 className="h6 fw-bold mb-3">About</h2>
            <p className="small text-body-secondary mb-2">A course project for CS412 Web Application Development.</p>
            <p className="small text-body-secondary mb-2">Made by Vedad, Husein and Ahmed Behaudin.</p>
            <p className='small text-body-secondary mb-2'>Map style: "Muted Blue" by Anonymous,{' '}
            <a href="https://snazzymaps.com/style/83/muted-blue" target="_blank" rel="noreferrer">
             Snazzy Maps
            </a></p>
            {/* INS-15: Calendarific's free plan asks for this credit */}
            <p className="small text-body-secondary mb-0">
              Holidays:{' '}
              <a href="https://calendarific.com" target="_blank" rel="noreferrer">
                Calendarific
              </a>
            </p>
          </div>
        </div>

        <p className="small text-body-secondary border-top mt-4 pt-3 mb-0">© {YEAR} Brucoš+</p>
      </div>
    </footer>
  )
}
