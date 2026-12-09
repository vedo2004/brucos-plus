import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api'
import type { StudentGuide } from '../types'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'

// LIFE-02: one guide, with all its sections and the official link
export default function StudentGuideDetailPage() {
  const { id } = useParams()
  const [guide, setGuide] = useState<StudentGuide | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load the guide whose id is in the URL
  useEffect(() => {
    api
      .get<StudentGuide>(`/guides/${id}`)
      .then((data) => setGuide(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="container py-5">
      <Link
        to={guide ? `/student-life?tab=${encodeURIComponent(guide.category)}` : '/student-life'}
        className="d-inline-block mb-4"
      >
        ← Back to Student life
      </Link>

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {guide && (
        <div className="card">
          <img src={guide.imageUrl} className="card-img-top" alt={guide.title} />
          <div className="card-body p-4">
            <span className="badge badge-accent mb-2">{guide.category}</span>
            <h1 className="h2 fw-bold mb-4">{guide.title}</h1>

            {/* The content is plain text; pre-line keeps its line breaks */}
            <p style={{ whiteSpace: 'pre-line' }}>{guide.content}</p>

            <a href={guide.officialUrl} target="_blank" rel="noreferrer" className="btn btn-primary mt-3">
              Official website ↗
            </a>
          </div>
        </div>
      )}
    </div>
  )
}