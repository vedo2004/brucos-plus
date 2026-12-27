import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../api'
import type { PostDetail } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { formatAvailability, formatPlace, formatPrice } from '../../utils/posts'
import StarRating from '../../components/StarRating'
import PageHeader from '../../components/PageHeader'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import Avatar from '../../components/Avatar'

// CSS white-space: pre-line keeps the line breaks (Enter) the owner typed in the post form
const keepLineBreaks = { whiteSpace: 'pre-line' } as const

// INS-05: one post with all its details, its weekly availability and "Book appointment" (hidden on
// your own post), plus "Need another time? Email <first name>" when the owner allows it.
// INS-11: the instructor's average rating. INS-16: a paused post shows "Paused" and can't be booked.
export default function PostDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()

  // The last answer from the API, and which id it is for (same pattern as ScholarshipDetailPage)
  const [result, setResult] = useState<{
    id: string | undefined
    post: PostDetail | null
    error: string | null
  } | null>(null)

  // Load the post whose id is in the URL (GET /api/posts/:id)
  useEffect(() => {
    let ignore = false // becomes true if the id changes before this answer arrives

    api
      .get<PostDetail>(`/posts/${id}`)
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

  // INS-05: "Need another time? Email Amina". A mailto: link opens the student's email app with the
  // owner's address and the post title as subject. encodeURIComponent makes the title safe inside
  // a link ("C++" would otherwise turn into spaces). null = no link (the owner didn't allow email).
  const emailLink =
    post !== null && post.ownerEmail !== null
      ? `mailto:${post.ownerEmail}?subject=${encodeURIComponent(post.title)}`
      : null

  return (
    <div className="container py-5">
      <Link to={backTo} className="d-inline-block mb-4">
        ← Back to Tutoring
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
                    Book a lesson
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
                ? "Other students can't book this offer until you resume it."
                : "This offer is paused, so it can't be booked right now."}
            </div>
          )}

          <div className="card">
            <div className="card-body p-4">
              {/* Lesson, price, where and tutor: a row on a laptop, 2 × 2 on a tablet, a list on a phone */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-lg-3">
                  <p className="small text-body-secondary mb-1">Lesson</p>
                  <p className="fw-semibold mb-0">{post.sessionLength} min</p>
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <p className="small text-body-secondary mb-1">Price per lesson</p>
                  <p className="fw-semibold mb-0">{formatPrice(post.pricePerSession)}</p>
                </div>
                {/* INS-18: the server sends the link only to the owner and to approved students */}
                <div className="col-12 col-sm-6 col-lg-3">
                  <p className="small text-body-secondary mb-1">Where</p>
                  <p className="fw-semibold mb-0">{formatPlace(post)}</p>
                  {post.isOnline && post.place && (
                    <a href={post.place} target="_blank" rel="noreferrer" className="small">
                      Open the meeting ↗
                    </a>
                  )}
                  {post.isOnline && !post.place && !isOwner && (
                    <p className="small text-body-secondary mb-0">
                      You get the link when {post.owner.firstName} approves your lesson.
                    </p>
                  )}
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <p className="small text-body-secondary mb-1">Tutor</p>
                  {/* INS-11: the instructor's average as stars with "4.3 (12)", or only "No ratings yet" */}
                  <div className="d-flex align-items-center gap-2">
                    <Avatar user={post.owner} size={36} />
                    <div className="small">
                      <div className="fw-semibold">
                        {post.owner.firstName} {post.owner.lastName}
                      </div>
                      <div className="text-body-secondary">
                        <StarRating rating={post.rating} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* INS-05: when the instructor is available each week, e.g. "Mon 20:00–21:00 · Thu 18:15–20:15" */}
              <section className="mb-4">
                <h2 className="h5 fw-bold text-brand">Availability</h2>
                <p className="mb-0">
                  {post.availability.length > 0 ? formatAvailability(post.availability) : 'No weekly times set yet.'}
                </p>
                {/* INS-05: only if the owner ticked "Also open to other times by email", never on your own post */}
                {emailLink && !isOwner && (
                  <p className="small mt-2 mb-0">
                    Need another time? <a href={emailLink}>Email {post.owner.firstName}</a>
                  </p>
                )}
              </section>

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
