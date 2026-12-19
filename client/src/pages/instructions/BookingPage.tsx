import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../../api'
import type { DaySlots, PostDetail } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { formatPrice, formatRating } from '../../utils/posts'
import {
  bookingDays,
  formatLongDate,
  formatSelection,
  formatSessions,
  tapTime,
  totalPrice,
  type Selection,
} from '../../utils/booking'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import Avatar from '../../components/Avatar'
import BookingStepBar, { type BookingStep } from '../../components/BookingStepBar'
import DayPicker from '../../components/DayPicker'
import TimeSlotPicker from '../../components/TimeSlotPicker'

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
  const [selection, setSelection] = useState<Selection | null>(null) // the picked times (step 2)

  // The picked day's start times, and which day they are for (like `result` above)
  const [slotsResult, setSlotsResult] = useState<{
    date: string
    data: DaySlots | null
    error: string | null
  } | null>(null)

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

  // INS-06: the start times of the picked day (GET /api/posts/:id/slots?date=…). Loaded as soon as
  // a day is picked, so the Time step is usually ready when the student presses Next.
  useEffect(() => {
    if (date === null) {
      return
    }
    let ignore = false // becomes true if another day is picked before this answer arrives

    api
      .get<DaySlots>(`/posts/${id}/slots?date=${date}`)
      .then((data) => {
        if (!ignore) setSlotsResult({ date, data, error: null })
      })
      .catch((err: Error) => {
        if (!ignore) setSlotsResult({ date, data: null, error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [id, date])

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

  // INS-06: picking another day forgets the picked times (they belonged to the old day)
  function pickDate(newDate: string) {
    setDate(newDate)
    setSelection(null)
  }

  // The start times of the picked day, only if they're for that day (same idea as `current`)
  const currentSlots = slotsResult !== null && slotsResult.date === date ? slotsResult : null
  const slotsLoading = date !== null && currentSlots === null

  // The picked times as text for the bottom bar, e.g. "11:00–13:00 · 2 sessions · 30 KM"
  const pickedText =
    selection !== null && post !== null && currentSlots?.data
      ? `${formatSelection(currentSlots.data.slots, selection, post.sessionLength)} · ${formatSessions(selection.count)} · ${formatPrice(totalPrice(post.pricePerSession, selection.count))}`
      : null

  // INS-05: "None of these work? Email Amina", only if the owner allows email (same link as the post page)
  const emailLink =
    post !== null && post.ownerEmail !== null
      ? `mailto:${post.ownerEmail}?subject=${encodeURIComponent(post.title)}`
      : null

  // Next is allowed only when the current step has what it needs
  const canGoOn = (step === 1 && date !== null) || (step === 2 && selection !== null)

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
                  onPick={pickDate}
                  ownerName={post.owner.firstName}
                />
              )}

              {/* Step 2: the day's start times. Step 3 is filled in by step 9. */}
              {step === 2 && date !== null && (
                <TimeSlotPicker
                  date={date}
                  loading={slotsLoading}
                  data={currentSlots?.data ?? null}
                  error={currentSlots?.error ?? null}
                  selection={selection}
                  onTap={(button) => setSelection(tapTime(selection, button))}
                  onChangeDay={() => setStep(1)}
                  ownerName={post.owner.firstName}
                  emailLink={emailLink}
                />
              )}
              {step === 3 && <p className="mb-0">Check and send: coming soon.</p>}

              {/* Bottom bar: what's picked so far, Back and Next */}
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 pt-3 border-top">
                <div>
                  <div className="small text-body-secondary">{date ? formatLongDate(date) : 'No day picked yet'}</div>
                  {step > 1 && <div className="fw-bold">{pickedText ?? 'No time picked yet'}</div>}
                </div>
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
