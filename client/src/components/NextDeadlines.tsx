import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import type { Scholarship } from '../types'
import { daysLeft, isClosed } from '../utils/dates'
import Loading from './Loading'
import ErrorMessage from './ErrorMessage'
import EmptyState from './EmptyState'
import DeadlineBadge from './DeadlineBadge'

// UI-01: "27 days left", "1 day left", or "Last day" when the deadline is today
function daysLeftText(isoDate: string): string {
  const days = daysLeft(isoDate)
  if (days === 0) return 'Last day'
  return `${days} ${days === 1 ? 'day' : 'days'} left`
}

// UI-01: the student's next 3 scholarship deadlines, for the home page.
// GET /api/scholarships already sends the ones for their program + open to all, open ones first with
// the nearest deadline on top (SCH-02, SCH-04), so we keep the open ones and take the first 3.
export default function NextDeadlines() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Scholarship[]>('/scholarships')
      .then((data) => setScholarships(data.filter((s) => !isClosed(s.deadline)).slice(0, 3)))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} />
  if (scholarships.length === 0) {
    return <EmptyState text="No open scholarships for your study program right now." />
  }

  return (
    <>
      <p className="eyebrow mb-1">Next deadlines for your program</p>
      {scholarships.map((scholarship) => {
        const deadline = new Date(scholarship.deadline)

        return (
          <Link
            to={`/scholarships/${scholarship.id}`}
            key={scholarship.id}
            className="d-flex align-items-center gap-3 py-3 border-bottom text-reset text-decoration-none"
          >
            {/* The deadline like a calendar page: the day big, month and year under it */}
            <div className="deadline-date text-center">
              <div className="h2 fw-bold text-brand lh-1 mb-0">
                {deadline.toLocaleDateString('en-GB', { day: 'numeric' })}
              </div>
              <div className="eyebrow small text-nowrap">
                {deadline.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
              </div>
            </div>
            <div className="flex-grow-1">
              <div className="fw-bold">{scholarship.name}</div>
              <div className="small text-body-secondary">
                {scholarship.provider} · {scholarship.amount}
              </div>
            </div>
            <div className="text-end flex-shrink-0">
              <DeadlineBadge deadline={scholarship.deadline} />
              <div className="small text-body-secondary mt-1">{daysLeftText(scholarship.deadline)}</div>
            </div>
          </Link>
        )
      })}
    </>
  )
}