import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../api'
import type { Scholarship } from '../types'
import { formatDate, isClosed } from '../utils/dates'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'
import DeadlineBadge from '../components/DeadlineBadge'
import Tilt from '../components/Tilt'
import CardLink from '../components/CardLink'

// SCH-01: one card per scholarship with an Apply button
// SCH-02: by default only the user's program + open to all; "Show all" removes the filter
// SCH-04: the API sends them sorted (open first, nearest deadline on top); past deadline shows "Closed"
// SCH-06: a status badge after the deadline (Active / Closes soon / Closed)
export default function ScholarshipsPage() {
  // SCH-02: the switch lives in the URL (?all=true), like the tab on Student life
  const [searchParams, setSearchParams] = useSearchParams()
  const showAll = searchParams.get('all') === 'true'

  function toggleShowAll() {
    setSearchParams(showAll ? {} : { all: 'true' }, { replace: true })
  }

  // The last answer from the API, and which list it is for (showAll on or off)
  const [result, setResult] = useState<{
    showAll: boolean
    scholarships: Scholarship[]
    error: string | null
  } | null>(null)

  // Load the scholarships when the page opens, and again every time the switch flips
  useEffect(() => {
    let ignore = false // becomes true if the switch flips before this answer arrives

    api
      .get<Scholarship[]>(showAll ? '/scholarships?all=true' : '/scholarships')
      .then((data) => {
        if (!ignore) setResult({ showAll, scholarships: data, error: null })
      })
      .catch((err: Error) => {
        if (!ignore)
          setResult({ showAll, scholarships: [], error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [showAll])

  // Worked out on every render, so it never needs its own setState:
  // the answer only counts if it is for the list the switch shows right now
  const current = result !== null && result.showAll === showAll ? result : null
  const loading = current === null
  const scholarships = current?.scholarships ?? []
  const error = current?.error ?? null

  const showAllSwitch = (
    <div className="form-check form-switch mb-0">
      <input
        className="form-check-input"
        type="checkbox"
        role="switch"
        id="show-all-scholarships"
        checked={showAll}
        onChange={toggleShowAll}
      />
      <label className="form-check-label" htmlFor="show-all-scholarships">
        Show all
      </label>
    </div>
  )

  return (
    <div className="container py-5">
      <PageHeader
        title="Scholarships"
        subtitle={
          showAll
            ? 'All scholarships for students in Sarajevo, with links to apply.'
            : 'Scholarships for your study program and ones open to all programs.'
        }
        actions={showAllSwitch}
      />
      {loading && <Loading />}
      <ErrorMessage message={error} />

      {!loading && !error && (
        <>
          {scholarships.length === 0 && (
            <EmptyState
              text={
                showAll
                  ? 'No scholarships yet.'
                  : 'No scholarships for your study program right now. Turn on "Show all" to see every scholarship.'
              }
            />
          )}

          <div className="row g-3">
            {scholarships.map((scholarship) => {
              // SCH-04: work it out once per card, used for the Apply / "Applications closed" button
              const closed = isClosed(scholarship.deadline)

              return (
                <div className="col-12 col-md-6 col-lg-4" key={scholarship.id}>
                  <Tilt className="card h-100">
                    <div className="card-body d-flex flex-column">
                      <h2 className="h5 card-title mb-1">{scholarship.name}</h2>
                      <p className="small text-body-secondary mb-3">
                        {scholarship.provider}
                      </p>
                      <p className="card-text flex-grow-1">
                        {scholarship.shortDescription}
                      </p>

                      <p className="small mb-1">
                        <span className="text-body-secondary">Amount:</span>{' '}
                        {scholarship.amount}
                      </p>
                      <p className="small mb-3">
                        <span className="text-body-secondary">Deadline:</span>{' '}
                        {formatDate(scholarship.deadline)}
                        {/* SCH-06: Active / Closes soon / Closed, right after the date */}
                        <DeadlineBadge deadline={scholarship.deadline} />
                      </p>

                      {/* SCH-03: Details opens the full description and eligibility rules */}
                      <div className="d-flex flex-wrap gap-2">
                        <CardLink
                          to={`/scholarships/${scholarship.id}`}
                          state={{ showAll }}
                          className="btn btn-outline-primary"
                        >
                          Details
                        </CardLink>
                        {/* SCH-04: no Apply link after the deadline */}
                        {closed ? (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            disabled
                          >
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
                  </Tilt>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
