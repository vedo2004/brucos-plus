import { Link } from 'react-router'
import SarajevoSkyline from '../components/SarajevoSkyline'

// UI-01: the three steps from visitor to logged-in student, shown under the buttons
const STEPS = [
  { title: 'Register', text: 'With your university email and study program.' },
  { title: 'Confirm your email', text: 'Open the link we send you (24 hours).' },
  { title: 'Log in', text: 'All four sections open up.' },
]

// UI-01: the home page. The top part (hero): what Brucoš+ is, Register / Log in, how it works.
export default function HomePage() {
  return (
    <section className='hero'>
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
  )
}