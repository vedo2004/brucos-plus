import { Link } from 'react-router'
import { SECTION_INFO, type SectionKey } from '../sections'
import SectionIcon from './SectionIcon'

// UI-09: the four sections as a stack of cards: a fan on a laptop, one under the other on a phone.
export default function SectionStack() {
  return (
    <nav className="section-stack reveal-list reveal-later" aria-label="Sections">
      {(Object.keys(SECTION_INFO) as SectionKey[]).map((key) => (
        <Link key={key} to={SECTION_INFO[key].path} className="stack-card card">
          <SectionIcon name={key} />
          <span className="stack-title">{SECTION_INFO[key].title}</span>
          <span className="stack-text">{SECTION_INFO[key].description}</span>
          <span className="stack-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      ))}
    </nav>
  )
}