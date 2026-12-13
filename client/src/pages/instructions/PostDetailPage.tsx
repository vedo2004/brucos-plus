import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../api'
import type { PublicPost } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { formatPrice, formatRating } from '../../utils/posts'
import PageHeader from '../../components/PageHeader'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import Avatar from '../../components/Avatar'

// CSS white-space: pre-line keeps the line breaks (Enter) the owner typed in the post form
const keepLineBreaks = { whiteSpace: 'pre-line' } as const

// INS-05: one post with all its details, and "Book appointment" (hidden on your own post).
// INS-11: the instructor's average rating. INS-16: a paused post shows "Paused" and can't be booked.
export default function PostDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()

  // The last answer from the API, and which id it is for (same pattern as ScholarshipDetailPage)
  const [result, setResult] = useState<{
    id: string | undefined
    post: PublicPost | null
    error: string | null
  } | null>(null)

  // Load the post whose id is in the URL (GET /api/posts/:id)
  useEffect(() => {
    let ignore = false // becomes true if the id changes before this answer arrives

    api
      .get<PublicPost>(`/posts/${id}`)
      .then((data) => {
        if (!ignore) setResult({ id, post: data, error: null })
      })
      .catch((err: Error) => {
        if (!ignore) setResult({ id, post: null, error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [id])

  // Worked out on every render: the answer only counts if it's for the id in the URL now
  const current = result !== null && result.id === id ? result : null
  const loading = current === null
  const post = current?.post ?? null
  const error = current?.error ?? null

  // INS-05: your own post gets Edit instead of Book. This only changes the screen:
  // the server checks again when booking (Phase B), so a hidden button isn't the only protection.
  const isOwner = post !== null && post.ownerId === user?.id
  // Back to the tab you most likely came from
  const backTo = isOwner ? '/instructions?tab=mine' : '/instructions'

  return (
    <div className="container py-5">
      <Link to={backTo} className="d-inline-block mb-4">
        ← Back to Instructions
      </Link>

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {post && (
        <>
          <PageHeader
            title={post.title}
            subtitle={`${post.course} · ${post.studyProgram.name}`}
            actions={
              isOwner ? (
                <Link to={`/instructions/${post.id}/edit`} className="btn btn-outline-primary">
                  Edit
                </Link>
              ) : (
                post.isActive && (
                  <Link to={`/instructions/${post.id}/book`} className="btn btn-primary">
                    Book appointment
                  </Link>
                )
              )
            }
          />

          {/* INS-16: a paused post can't be booked. The owner is told what that means for others. */}
          {!post.isActive && (
            <div className="alert alert-secondary">
              <span className="badge text-bg-secondary me-2">Paused</span>
              {isOwner
                ? "Other students can't book this post until you resume it."
                : "This post is paused, so it can't be booked right now."}
            </div>
          )}

          <div className="card">
            <div className="card-body p-4">
              {/* Session, price and instructor side by side; one under the other on a phone */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-4">
                  <p className="small text-body-secondary mb-1">Session</p>
                  <p className="fw-semibold mb-0">{post.sessionLength} min</p>
                </div>
                <div className="col-12 col-sm-4">
                  <p className="small text-body-secondary mb-1">Price per session</p>
                  <p className="fw-semibold mb-0">{formatPrice(post.pricePerSession)}</p>
                </div>
                <div className="col-12 col-sm-4">
                  <p className="small text-body-secondary mb-1">Instructor</p>
                  {/* INS-11: the instructor's average, e.g. "4.3 (12)", or "No ratings yet" */}
                  <div className="d-flex align-items-center gap-2">
                    <Avatar user={post.owner} size={36} />
                    <div className="small">
                      <div className="fw-semibold">
                        {post.owner.firstName} {post.owner.lastName}
                      </div>
                      <div className="text-body-secondary">Rating: {formatRating(post.rating)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* INS-01: the texts the owner wrote, with their line breaks kept */}
              <section className="mb-4">
                <h2 className="h5 fw-bold text-brand">About</h2>
                <p className="mb-0" style={keepLineBreaks}>{post.description}</p>
              </section>

              <section className="mb-4">
                <h2 className="h5 fw-bold text-brand">Experience</h2>
                <p className="mb-0" style={keepLineBreaks}>{post.experience}</p>
              </section>

              <section>
                <h2 className="h5 fw-bold text-brand">Skills</h2>
                <p className="mb-0" style={keepLineBreaks}>{post.skills}</p>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
