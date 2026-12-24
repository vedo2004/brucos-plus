import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Section } from '../sections'
import Reveal from './Reveal'

type Props = {
  number: number // 1–4: shown as "01"; even numbers get the glass strip and swap sides
  section: Section
  children: ReactNode // what goes next to the text: the points now, highlights for students later
}

// UI-01: one band of the home page for one section: its number, title, description and link on one
// side, `children` on the other. Every second band is a glass strip with the text on the right.
export default function SectionBand({ number, section, children }: Props) {
  const even = number % 2 === 0

  return (
    <section className={even ? 'band glass' : 'band'}>
      <div className="container py-5">
        <div className="row g-4 g-lg-5 align-items-center">
          <Reveal className={even ? 'col-lg-4 order-lg-2' : 'col-lg-4'}>
            <p className="eyebrow mb-1">{String(number).padStart(2, '0')}</p>
            <h2 className="display-6 fw-bold mb-2">{section.title}</h2>
            <div className="accent-bar mb-3"></div>
            <p className="fs-5 fw-light mb-4">{section.description}</p>
            <Link to={section.path} className="btn btn-outline-primary">
              Open {section.title} →
            </Link>
          </Reveal>
          <Reveal className={even ? 'col-lg-8 order-lg-1' : 'col-lg-8'}>{children}</Reveal>
        </div>
      </div>
    </section>
  )
}