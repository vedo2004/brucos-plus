import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { api } from '../api'
import type { Scholarship } from '../types'
import { formatDate, isClosed } from '../utils/dates'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import DeadlineBadge from '../components/DeadlineBadge'

// SCH-03: the seed separates lines with "\n"; this turns the text into a list of lines
// and drops empty ones (so an extra Enter in the admin form later doesn't make an empty <p>)
function toLines(text: string): string[] {
  return text.split('\n').filter((line) => line.trim() !== '')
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
    scholarship: Scholarship | null
    error: string | null
  } | null>(null)

  // Load the scholarship whose id is in the URL
  useEffect(() => {
    let ignore = false // becomes true if the id changes before this answer arrives

    api
      .get<Scholarship>(`/scholarships/${id}`)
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

  return (
    <div className="container py-5">
      <Link to={backTo} className="d-inline-block mb-4">
        ← Back to Scholarships
      </Link>

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {scholarship && (
        <>
          <PageHeader
            title={scholarship.name}
            subtitle={scholarship.provider}
          />

          <div className="card">
            <div className="card-body p-4">
              {/* Amount and deadline side by side; one under the other on a phone */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6">
                  <p className="small text-body-secondary mb-1">Amount</p>
                  <p className="fw-semibold mb-0">{scholarship.amount}</p>
                </div>
                <div className="col-12 col-sm-6">
                  <p className="small text-body-secondary mb-1">Deadline</p>
                  <p className="fw-semibold mb-0">
                    {formatDate(scholarship.deadline)}
                    {/* SCH-06: Active / Closes soon / Closed, right after the date */}
                    <DeadlineBadge deadline={scholarship.deadline} />
                  </p>
                </div>
              </div>

              {/* SCH-03: full description, one paragraph per line */}
              <section className="mb-4">
                <h2 className="h5 fw-bold text-brand">About</h2>
                {toLines(scholarship.description).map((line, i) => (
                  <p key={i} className="mb-2">
                    {line}
                  </p>
                ))}
              </section>

              {/* SCH-03: eligibility rules as a list ("- " at the start is removed) */}
              <section className="mb-4">
                <h2 className="h5 fw-bold text-brand">Who can apply</h2>
                <ul className="mb-0">
                  {toLines(scholarship.eligibility).map((line, i) => (
                    <li key={i}>
                      {line.startsWith('- ') ? line.slice(2) : line}
                    </li>
                  ))}
                </ul>
              </section>

              {closed ? (
                <button type="button" className="btn btn-secondary" disabled>
                  Applications closed
                </button>
              ) : (
                <a
                  href={scholarship.applicationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  Apply ↗
                </a>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
