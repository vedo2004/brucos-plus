import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import { GUIDE_CATEGORIES, type StudentGuide } from '../types'
import Loading from './Loading'
import ErrorMessage from './ErrorMessage'
import EmptyState from './EmptyState'

// UI-01: one student life guide from each category, for the home page.
// GET /api/guides sends them sorted by title, so each category's first guide is its first by title.
export default function GuideHighlights() {
  const [guides, setGuides] = useState<StudentGuide[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<StudentGuide[]>('/guides')
      .then((data) => setGuides(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} />

  // In tab order: the first guide of each category. A category without guides gives undefined,
  // which the filter removes.
  const picks = GUIDE_CATEGORIES.map((category) => guides.find((guide) => guide.category === category)).filter(
    (guide) => guide !== undefined,
  )

  if (picks.length === 0) return <EmptyState text="No guides yet." />

  return (
    <>
      <p className="eyebrow mb-1">One guide from each category</p>
      <div className="row row-cols-1 row-cols-md-2 gx-4 reveal-list">
        {picks.map((guide) => (
          <div className="col" key={guide.id}>
            <Link
              to={`/student-life/${guide.id}`}
              className="d-flex align-items-center gap-3 py-3 border-bottom text-reset text-decoration-none"
            >
              <img src={guide.imageUrl} className="guide-logo guide-logo-sm" alt="" />
              <div>
                <div className="eyebrow small">{guide.category}</div>
                <div className="fw-bold">{guide.title}</div>
                <div className="small text-body-secondary">{guide.summary}</div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </>
  )
}