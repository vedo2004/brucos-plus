import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import type { User } from '../types'
import Loading from '../components/Loading'
import SarajevoSkyline from '../components/SarajevoSkyline'
import SectionBand from '../components/SectionBand'
import ClosestDorms from '../components/ClosestDorms'
import GuideHighlights from '../components/GuideHighlights'
import NextDeadlines from '../components/NextDeadlines'
import NewestTutors from '../components/NewestTutors'
import { SECTION_INFO, type SectionKey } from '../sections'
import Reveal from '../components/Reveal'
import Logo from '../components/Logo'

// UI-01: the three steps from visitor to logged-in student, shown under the buttons
const STEPS = [
  { title: 'Register', text: 'With your university email and study program.' },
  { title: 'Confirm your email', text: 'Open the link we send you (24 hours).' },
  { title: 'Log in', text: 'All four sections open up.' },
]

// UI-01: the hero for visitors: what Brucoš+ is, Register / Log in, how it works
function VisitorHero() {
  return (
    <>
      <p className="eyebrow mb-2">Feeling lost? Don't worry, Brucoš+ is here to help you</p>
      <h1 className="mt-3 mb-4">
        <Logo className="logo-hero" />
      </h1>
      <div className="accent-bar mb-4"></div>
      <p className="lead mb-4">
        Dormitories, student life, scholarships and peer tutoring: everything a student in Sarajevo
        needs, in one place.

        Become a Brucoš+ member today and enjoy your student life.
      </p>
      <div className="d-flex flex-wrap gap-2 mb-5 reveal-list reveal-later">
        <Link to="/register" className="btn btn-primary btn-lg">
          Register
        </Link>
        <Link to="/login" className="btn btn-outline-primary btn-lg">
          Log in
        </Link>
      </div>

      <p className="eyebrow mb-3">How to become a Brucoš+ member</p>
      <div className="border-top pt-3">
        <ol className="row row-cols-1 row-cols-sm-3 g-3 list-unstyled mb-0 reveal-list reveal-last">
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
    </>
  )
}

type StudentHeroProps = {
  user: User
}

// UI-01: the hero for a logged-in student: a greeting and a shortcut into every section
function StudentHero({ user }: StudentHeroProps) {
  return (
    <>
      <h1 className="display-3 fw-bold mb-3">Hi, {user.firstName}</h1>
      <div className="accent-bar mb-4"></div>
      <p className="lead mb-4">
        Here is what's new for you in Sarajevo today. Jump into a section, or scroll for the highlights.
      </p>
      <div className="d-flex flex-wrap gap-2 reveal-list reveal-later">
        {Object.values(SECTION_INFO).map((section) => (
          <Link key={section.path} to={section.path} className="btn btn-outline-primary">
            {section.title}
          </Link>
        ))}
        {user.role === 'ADMIN' && (
          <Link to="/admin" className="btn btn-outline-primary">
            Admin panel
          </Link>
        )}
      </div>
    </>
  )
}

type SectionPointsProps = {
  points: string[]
}

// UI-01: a section's points with a ✓ each (sections.ts), next to the section in its band
function SectionPoints({ points }: SectionPointsProps) {
  return (
    <ul className="row row-cols-1 row-cols-md-2 g-4 list-unstyled mb-0 reveal-list">
      {points.map((point) => (
        <li className="col d-flex gap-3" key={point}>
          <span className="check-circle" aria-hidden="true">
            ✓
          </span>
          <span>{point}</span>
        </li>
      ))}
    </ul>
  )
}

// UI-01: what goes next to a section in its band. A logged-in student gets the section's
// highlights; a visitor (and, until its highlights are built, a student) gets the points.
function bandContent(key: SectionKey, loggedIn: boolean): ReactNode {
  if (loggedIn && key === 'dormitories') return <ClosestDorms />
  if (loggedIn && key === 'student-life') return <GuideHighlights />
  if (loggedIn && key === 'scholarships') return <NextDeadlines />
  if (loggedIn && key === 'instructions') return <NewestTutors />
  return <SectionPoints points={SECTION_INFO[key].points} />
}

// UI-01: the home page: the hero (one for visitors, one for logged-in students), one band per
// section, and for visitors a last call to register
export default function HomePage() {
  const { user, loading } = useAuth()

  // A saved login is still being checked (GET /api/auth/me): we don't know yet which version to show
  if (loading) return <Loading />

  return (
    <>
      <section className="hero">
        <SarajevoSkyline />
        <div className="container py-5 position-relative">
          <div className="row">
            <div className="col-lg-8 col-xl-7 reveal-list">
              {user ? <StudentHero user={user} /> : <VisitorHero />}
            </div>
          </div>
        </div>
      </section>

      {/* One band per section, in the order of sections.ts (like the footer) */}
      {(Object.keys(SECTION_INFO) as SectionKey[]).map((key, index) => (
        <SectionBand key={key} number={index + 1} section={SECTION_INFO[key]}>
          {bandContent(key, user !== null)}
        </SectionBand>
      ))}

      {/* Only visitors need the last call to register */}
      {!user && (
        <Reveal className="container py-5 text-center">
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
        </Reveal>
      )}
    </>
  )
}