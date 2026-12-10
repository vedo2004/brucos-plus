import { useEffect, useState } from 'react'
import { api } from '../api'
import type { Scholarship } from '../types'
import { formatDate } from '../utils/dates'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'

// SCH-01: one card per scholarship with an Apply button
export default function ScholarshipsPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load the scholarships once, when the page opens
  useEffect(() => {
    api
      .get<Scholarship[]>('/scholarships')
      .then((data) => setScholarships(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container py-5">
      <PageHeader title="Scholarships" subtitle="Scholarships for students in Sarajevo, with links to apply." />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {!loading && !error && scholarships.length === 0 && <EmptyState text="No scholarships yet." />}

      <div className="row g-3">
        {scholarships.map((scholarship) => (
          <div className="col-12 col-md-6 col-lg-4" key={scholarship.id}>
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title mb-1">{scholarship.name}</h2>
                <p className="small text-body-secondary mb-3">{scholarship.provider}</p>
                <p className="card-text flex-grow-1">{scholarship.shortDescription}</p>

                <p className="small mb-1">
                  <span className="text-body-secondary">Amount:</span> {scholarship.amount}
                </p>
                <p className="small mb-3">
                  <span className="text-body-secondary">Deadline:</span> {formatDate(scholarship.deadline)}
                </p>

                <a
                  href={scholarship.applicationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary align-self-start"
                >
                  Apply ↗
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
