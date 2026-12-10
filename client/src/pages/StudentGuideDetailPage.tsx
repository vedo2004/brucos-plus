import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api'
import type { StudentGuide } from '../types'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'


// LIFE-02: guide content is plain text. Blocks are separated by an empty line;
// the first line of a block is its heading, the rest are its lines.
type Section = {
  heading: string
  lines: string[]
}

function toSections(content: string): Section[] {
  return content.split('\n\n').map((block) => {
    const [heading, ...lines] = block.split('\n')
    return { heading, lines }
  })
}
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
          <img src={guide.imageUrl} className="card-img-top guide-logo guide-logo-lg" alt={guide.title} />
          <div className="card-body p-4">
            <span className="badge badge-accent mb-2">{guide.category}</span>
            <h1 className="h2 fw-bold mb-4">{guide.title}</h1>

            {toSections(guide.content).map((section, index) => {
              const paragraphs = section.lines.filter((line) => !line.startsWith('- '))
              const items = section.lines.filter((line) => line.startsWith('- '))

              return (
                <section key={index} className="mb-4">
                  <h2 className="h5 fw-bold text-brand text-decoration-underline">{section.heading}</h2>
                  {paragraphs.map((line, i) => (
                    <p key={i} className="mb-2">{line}</p>
                  ))}
                  {items.length > 0 && (
                    <ul className="mb-0">
                      {items.map((line, i) => (
                        <li key={i}>{line.slice(2)}</li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}

            <a href={guide.officialUrl} target="_blank" rel="noreferrer" className="btn btn-primary mt-3">
              Official website ↗
            </a>
          </div>
        </div>
      )}
    </div>
  )
}