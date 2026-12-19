import { Link } from 'react-router'
import SarajevoSkyline from '../components/SarajevoSkyline'
import SectionBand from '../components/SectionBand'
import { SECTION_INFO } from '../sections'

// UI-01: the three steps from visitor to logged-in student, shown under the buttons
const STEPS = [
  { title: 'Register', text: 'With your university email and study program.' },
  { title: 'Confirm your email', text: 'Open the link we send you (24 hours).' },
  { title: 'Log in', text: 'All four sections open up.' },
]

// UI-01: the home page: the hero (what Brucoš+ is, Register / Log in, how it works), one band per
// section, and a last call to register
export default function HomePage() {
  return (
    <>
      <section className="hero">
        <SarajevoSkyline />
        <div className="container py-5 position-relative">
          <div className="row">
            <div className="col-lg-8 col-xl-7">
              <p className="eyebrow mb-2">Feeling lost? Don't worry, Brucoš+ is here to help you</p>
              <h1 className="display-3 fw-bold mb-3">
                Brucoš<span className="text-accent">+</span>
              </h1>
              <div className="accent-bar mb-4"></div>
              <p className="lead mb-4">
                Dormitories, student life, scholarships and peer tutoring: everything a student in Sarajevo
                needs, in one place.

                Become a Brucoš+ member today and enjoy your student life.
              </p>
              <div className="d-flex flex-wrap gap-2 mb-5">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Register
                </Link>
                <Link to="/login" className="btn btn-outline-primary btn-lg">
                  Log in
                </Link>
              </div>

              <p className="eyebrow mb-3">How to become a Brucoš+ member</p>
              <div className="border-top pt-3">
                <ol className="row row-cols-1 row-cols-sm-3 g-3 list-unstyled mb-0">
                  {STEPS.map((step, index) => (
                    <li className="col d-flex gap-3" key={step.title}>
                      <span className="step-number" aria-hidden="true">
                        {index + 1}
                      </span>
                      <div>
                        <div className="fw-bold small">{step.title}</div>
                        <div className="small text-body-secondary">{step.text}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* One band per section, in the order of sections.ts (like the footer) */}
      {Object.values(SECTION_INFO).map((section, index) => (
        <SectionBand key={section.path} number={index + 1} section={section}>
          <ul className="row row-cols-1 row-cols-md-2 g-4 list-unstyled mb-0">
            {section.points.map((point) => (
              <li className="col d-flex gap-3" key={point}>
                <span className="check-circle" aria-hidden="true">
                  ✓
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </SectionBand>
      ))}

      <section className="container py-5 text-center">
        <h2 className="display-6 fw-bold mb-2">Start with your university email</h2>
        <div className="accent-bar mx-auto mb-3"></div>
        <p className="text-body-secondary mb-4">For students of UNSA, IUS, SSST and IBU.</p>
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link to="/register" className="btn btn-primary btn-lg">
            Register
          </Link>
          <Link to="/login" className="btn btn-outline-primary btn-lg">
            Log in
          </Link>
        </div>
      </section>
    </>
  )
}