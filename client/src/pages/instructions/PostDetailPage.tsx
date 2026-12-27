import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../api'
import type { PostDetail } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { formatPrice } from '../../utils/posts'
import StarRating from '../../components/StarRating'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import Avatar from '../../components/Avatar'
import BackLink from '../../components/BackLink'
import DetailSection from '../../components/DetailSection'
import WeekStrip from '../../components/WeekStrip'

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
  const backTo = isOwner ? '/tutoring?tab=mine' : '/tutoring'

  // INS-05: "Need another time? Email Amina". A mailto: link opens the student's email app with the
  // owner's address and the post title as subject. encodeURIComponent makes the title safe inside
  // a link ("C++" would otherwise turn into spaces). null = no link (the owner didn't allow email).
  const emailLink =
    post !== null && post.ownerEmail !== null
      ? `mailto:${post.ownerEmail}?subject=${encodeURIComponent(post.title)}`
      : null
    // UI-12: Edit on your own offer, otherwise Book a lesson (not while it is paused, INS-16)
  function mainButton(className: string) {
    if (post === null) return null
    if (isOwner) {
      return (
        <Link to={`/tutoring/${post.id}/edit`} className={`btn btn-outline-primary ${className}`}>
          Edit
        </Link>
      )
    }
    return (
      post.isActive && (
        <Link to={`/tutoring/${post.id}/book`} className={`btn btn-primary ${className}`}>
          Book a lesson
        </Link>
      )
    )
  }

  return (
    <div className="container py-5">
      <BackLink to={backTo} text="Tutoring" />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {post && (
        <>
          <header className="card detail-hero">
            <Avatar user={post.owner} size={112} />
            <div>
              {/* INS-11: the instructor's average as stars with "4.3 (12)", or only "No ratings yet" */}
              <p className="detail-eyebrow">
                <span className="text-body">
                  {post.owner.firstName} {post.owner.lastName}
                </span>
                <StarRating rating={post.rating} />
              </p>
              <h1>{post.title}</h1>
              <p className="detail-subtitle">
                {post.course} · {post.studyProgram.name}
              </p>
            </div>
          </header>

          {/* INS-16: a paused post can't be booked. The owner is told what that means for others. */}
          {!post.isActive && (
            <div className="alert alert-secondary mt-4 mb-0">
              <span className="badge text-bg-secondary me-2">Paused</span>
              {isOwner
                ? "Other students can't book this offer until you resume it."
                : "This offer is paused, so it can't be booked right now."}
            </div>
          )}

          <div className="detail-columns">
            <div className="card detail-main">
              {/* INS-05: when the instructor is available each week */}
              <DetailSection icon="calendar" title="Every week">
                {post.availability.length > 0 ? (
                  <WeekStrip slots={post.availability} />
                ) : (
                  <p>No weekly times set yet.</p>
                )}
                {/* INS-05: only if the owner ticked "Also open to other times by email", never on your own post */}
                {emailLink && !isOwner && (
                  <p>
                    Need another time? <a href={emailLink}>Email {post.owner.firstName}</a>
                  </p>
                )}
              </DetailSection>

              {/* INS-01: the texts the owner wrote, with their line breaks kept */}
              <DetailSection icon="book" title="About" lead>
                <p style={keepLineBreaks}>{post.description}</p>
              </DetailSection>

              <DetailSection icon="study" title="Experience">
                <p style={keepLineBreaks}>{post.experience}</p>
              </DetailSection>

              {/* UI-12: "C++, pointers, debugging" → one pill for each */}
              <DetailSection icon="star" title="Skills">
                <ul className="detail-chips">
                  {post.skills
                    .split(/[,\n]/)
                    .filter((skill) => skill.trim() !== '')
                    .map((skill, i) => (
                      <li key={i}>{skill.trim()}</li>
                    ))}
                </ul>
              </DetailSection>
            </div>

            <aside className="card detail-side">
              <div>
                <p className="detail-label">Price</p>
                <p className="detail-key">
                  {formatPrice(post.pricePerSession)} <small>per lesson</small>
                </p>
              </div>
              {mainButton('detail-button')}
              <dl className="detail-facts">
                <div>
                  <dt>Lesson</dt>
                  <dd>{post.sessionLength} minutes</dd>
                </div>
                {/* INS-18: the server sends the link only to the owner and to approved students */}
                <div>
                  <dt>Where</dt>
                  <dd>{post.isOnline ? 'Online' : 'In person'}</dd>
                  {!post.isOnline && post.place && <dd className="detail-note">{post.place}</dd>}
                  {post.isOnline && post.place && (
                    <dd>
                      <a href={post.place} target="_blank" rel="noreferrer">
                        Open the meeting ↗
                      </a>
                    </dd>
                  )}
                  {post.isOnline && !post.place && !isOwner && (
                    <dd className="detail-note">You get the link when {post.owner.firstName} approves your lesson.</dd>
                  )}
                </div>
              </dl>
            </aside>
          </div>

          {/* Phones: the button stays at the bottom of the screen (a paused offer has no button) */}
          {(isOwner || post.isActive) && (
            <div className="glass detail-dock">
              <span className="detail-dock-text">{formatPrice(post.pricePerSession)}</span>
              {mainButton('')}
            </div>
          )}
        </>
      )}
    </div>
  )
}