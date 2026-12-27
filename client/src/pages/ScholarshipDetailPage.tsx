import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import { api } from '../api'
import type { ScholarshipDetail } from '../types'
import { daysLeftText, isClosed } from '../utils/dates'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import DeadlineBadge from '../components/DeadlineBadge'
import BackLink from '../components/BackLink'
import DetailSection from '../components/DetailSection'

// SCH-03: the seed separates lines with "\n"; this turns the text into a list of lines
// and drops empty ones (so an extra Enter in the admin form later doesn't make an empty <p>)
function toLines(text: string): string[] {
  return text.split('\n').filter((line) => line.trim() !== '')
}

// UI-12: who it is for. A few programs are named; a long list is only counted.
function forWhom(scholarship: ScholarshipDetail): string {
  if (scholarship.openToAll) return 'Every study program'
  if (scholarship.programs.length > 3) return `${scholarship.programs.length} study programs`
  return scholarship.programs.map((program) => program.name).join(', ')
}

// SCH-03: one scholarship with its full description and eligibility rules
// SCH-04: past deadline shows "Closed" and no Apply link
// SCH-06: a status badge after the deadline (Active / Closes soon / Closed)
export default function ScholarshipDetailPage() {
  const { id } = useParams()

  // SCH-02: the list page tells us if "Show all" was on, so "Back" returns to the same list.
  // Opened from a bookmark or a refresh, there's no state, so we go back to the default list.
  const location = useLocation()
  const cameFromShowAll =
    (location.state as { showAll?: boolean } | null)?.showAll === true
  const backTo = cameFromShowAll ? '/scholarships?all=true' : '/scholarships'
  // The last answer from the API, and which id it is for
  const [result, setResult] = useState<{
    id: string | undefined
    scholarship: ScholarshipDetail | null
    error: string | null
  } | null>(null)

  // Load the scholarship whose id is in the URL
  useEffect(() => {
    let ignore = false // becomes true if the id changes before this answer arrives

    api
      .get<ScholarshipDetail>(`/scholarships/${id}`)
      .then((data) => {
        if (!ignore) setResult({ id, scholarship: data, error: null })
      })
      .catch((err: Error) => {
        if (!ignore) setResult({ id, scholarship: null, error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [id])

  // Worked out on every render: the answer only counts if it's for the id in the URL now
  const current = result !== null && result.id === id ? result : null
  const loading = current === null
  const scholarship = current?.scholarship ?? null
  // SCH-04: false while loading (no scholarship yet); used for the Apply / "Applications closed" button
  const closed = scholarship !== null && isClosed(scholarship.deadline)
  const error = current?.error ?? null

    // UI-12: the deadline for the calendar page at the top, e.g. "Jan", "6" and "2027"
  const deadline = new Date(scholarship?.deadline ?? 0)
  const datePart = (options: Intl.DateTimeFormatOptions) => deadline.toLocaleString('en-GB', options)

  const applyButton = (className: string) =>
    closed ? (
      <button type="button" className={`btn btn-secondary ${className}`} disabled>
        Applications closed
      </button>
    ) : (
      <a
        href={scholarship?.applicationUrl}
        target="_blank"
        rel="noreferrer"
        className={`btn btn-primary ${className}`}
      >
        Apply ↗
      </a>
    )

  return (
    <div className="container py-5">
      <BackLink to={backTo} text="Scholarships" />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {scholarship && (
        <>
          <header className="card detail-hero">
            {/* The same date is written out in the box on the right, so a screen reader skips this one */}
            <div className="detail-calendar" aria-hidden="true">
              <div className="detail-calendar-month">{datePart({ month: 'short' })}</div>
              <div className="detail-calendar-day">{datePart({ day: 'numeric' })}</div>
              <div className="detail-calendar-year">{datePart({ year: 'numeric' })}</div>
            </div>
            <div>
              <p className="detail-eyebrow">
                {/* SCH-06: Active / Closes soon / Closed */}
                <DeadlineBadge deadline={scholarship.deadline} />
                {!closed && <span>{daysLeftText(scholarship.deadline)}</span>}
              </p>
              <h1>{scholarship.name}</h1>
              <p className="detail-subtitle">{scholarship.provider}</p>
            </div>
          </header>

          <div className="detail-columns">
            <div className="card detail-main">
              {/* SCH-03: full description, one paragraph per line */}
              <DetailSection icon="info" title="About" lead>
                {toLines(scholarship.description).map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </DetailSection>

              {/* SCH-03: eligibility rules as a list ("- " at the start is removed) */}
              <DetailSection icon="person" title="Who can apply">
                <ul className="detail-checks">
                  {toLines(scholarship.eligibility).map((line, i) => (
                    <li key={i}>{line.startsWith('- ') ? line.slice(2) : line}</li>
                  ))}
                </ul>
              </DetailSection>
            </div>

            <aside className="card detail-side">
              <div>
                <p className="detail-label">Amount</p>
                <p className={scholarship.amount.length > 24 ? 'detail-key detail-key-long' : 'detail-key'}>
                  {scholarship.amount}
                </p>
              </div>
              {applyButton('detail-button')}
              <dl className="detail-facts">
                <div>
                  <dt>Deadline</dt>
                  <dd>
                    {datePart({ day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </dd>
                </div>
                <div>
                  <dt>For</dt>
                  <dd>{forWhom(scholarship)}</dd>
                </div>
              </dl>
            </aside>
          </div>

          {/* Phones: the button stays at the bottom of the screen */}
          <div className="glass detail-dock">
            <span className="detail-dock-text">{!closed && daysLeftText(scholarship.deadline)}</span>
            {applyButton('')}
          </div>
        </>
      )}
    </div>
  )
}