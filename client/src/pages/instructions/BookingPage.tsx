import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../api'
import type { PostDetail } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { formatPrice, formatRating } from '../../utils/posts'
import { bookingDays, formatLongDate } from '../../utils/booking'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import Avatar from '../../components/Avatar'
import BookingStepBar, { type BookingStep } from '../../components/BookingStepBar'
import DayPicker from '../../components/DayPicker'

// INS-06: /instructions/:id/book. Three steps: Day → Time → Confirm (agreed design, 14 Dec).
// Step 1 picks a day of the next 30 whose weekday has an availability slot.
export default function BookingPage() {
  const { id } = useParams()
  const { user } = useAuth()

  // The post, loaded the same way as PostDetailPage: the answer remembers which id it is for
  const [result, setResult] = useState<{
    id: string | undefined
    post: PostDetail | null
    error: string | null
  } | null>(null)

  const [step, setStep] = useState<BookingStep>(1)
  const [date, setDate] = useState<string | null>(null) // the picked day, e.g. "2026-12-24"

  // The 31 days of the strip, worked out once when the page opens.
  // useState(bookingDays) with no () runs bookingDays only on the first render.
  const [days] = useState(bookingDays)
  // Load the post (GET /api/posts/:id): title, owner, price, session length and weekly slots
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

  const current = result !== null && result.id === id ? result : null
  const loading = current === null
  const post = current?.post ?? null
  const error = current?.error ?? null

  // Why this post can't be booked, or null if it can. Only for the screen: the server refuses
  // the same cases (403 own post, 409 paused), so these messages aren't the only protection.
  let blocked: string | null = null
  if (post !== null && post.ownerId === user?.id) {
    blocked = "This is your own post, so you can't book it."
  } else if (post !== null && !post.isActive) {
    blocked = "This post is paused, so it can't be booked right now."
  }

  // Next is allowed only when the current step has what it needs
  const canGoOn = step === 1 && date !== null
  return (
    <div className="container py-5">
      <Link to={`/instructions/${id}`} className="d-inline-block mb-4">
        ← Back to post
      </Link>

      {loading && <Loading />}
      <ErrorMessage message={error} />
      {blocked && <div className="alert alert-secondary">{blocked}</div>}

      {post && !blocked && (
        <>
          {/* Who and what is being booked, and the step bar */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <div className="d-flex align-items-center gap-3">
              <Avatar user={post.owner} size={52} />
              <div>
                <h1 className="h2 fw-bold mb-1">{post.title}</h1>
                <p className="small text-body-secondary mb-0">
                  {post.owner.firstName} {post.owner.lastName} · {formatRating(post.rating)} ·{' '}
                  {post.sessionLength} min · <span className="fw-bold">{formatPrice(post.pricePerSession)}</span>
                </p>
              </div>
            </div>
            <BookingStepBar step={step} />
          </div>

          <div className="card">
            <div className="card-body p-4">
              {step === 1 && (
                <DayPicker
                  days={days}
                  availability={post.availability}
                  selected={date}
                  onPick={setDate}
                  ownerName={post.owner.firstName}
                />
              )}

              {/* Filled in by the next steps (8: Time, 9: Confirm) */}
              {step === 2 && <p className="mb-0">Pick a time: coming in the next step.</p>}
              {step === 3 && <p className="mb-0">Check and send: coming soon.</p>}

              {/* Bottom bar: what's picked so far, Back and Next */}
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 pt-3 border-top">
                <div className="fw-bold">{date ? formatLongDate(date) : 'No day picked yet'}</div>
                <div className="d-flex gap-2">
                  {step > 1 && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setStep((step - 1) as BookingStep)}
                    >
                      Back
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!canGoOn}
                    onClick={() => setStep((step + 1) as BookingStep)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
