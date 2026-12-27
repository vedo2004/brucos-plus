import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, ApiError } from '../../api'
import type { Appointment, BookingInput, DaySlots, Holiday, PostDetail } from '../../types'
import { useAuth } from '../../context/AuthContext'
import { formatPlace, formatPrice, formatRating } from '../../utils/posts'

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
import BookingConfirm from '../../components/BookingConfirm'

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

  // The picked day's start times, and which load they are for (like `result` above).
  // key = date + reload number, e.g. "2026-12-24#0"; reload goes up when the times must be fetched again.
  const [slotsResult, setSlotsResult] = useState<{
    key: string
    data: DaySlots | null
    error: string | null
  } | null>(null)
  const [reload, setReload] = useState(0)

  // Step 3 (Confirm) and sending
  const [note, setNote] = useState('') // the optional note for the instructor
  const [sending, setSending] = useState(false) // true while POST /appointments is on its way
  const [sendError, setSendError] = useState<string | null>(null) // the server's "no", e.g. 409
  const [sent, setSent] = useState<Appointment | null>(null) // the new PENDING request, after sending

  // The 31 days of the strip, worked out once when the page opens.
  // useState(bookingDays) with no () runs bookingDays only on the first render.
  const [days] = useState(bookingDays)

  // INS-15: the holidays in those days (GET /api/holidays)
  const [holidays, setHolidays] = useState<Holiday[]>([])

  useEffect(() => {
    api
      .get<Holiday[]>('/holidays')
      .then((data) => setHolidays(data))
      .catch(() => {}) // without the list no day is grey, but the server still refuses a holiday
  }, [])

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
    const key = `${date}#${reload}`

    api
      .get<DaySlots>(`/posts/${id}/slots?date=${date}`)
      .then((data) => {
        if (!ignore) setSlotsResult({ key, data, error: null })
      })
      .catch((err: Error) => {
        if (!ignore) setSlotsResult({ key, data: null, error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [id, date, reload])

  const current = result !== null && result.id === id ? result : null
  const loading = current === null
  const post = current?.post ?? null
  const error = current?.error ?? null

  // Why this post can't be booked, or null if it can. Only for the screen: the server refuses
  // the same cases (403 own post, 409 paused), so these messages aren't the only protection.
  let blocked: string | null = null
  if (post !== null && post.ownerId === user?.id) {
    blocked = "This is your own offer, so you can't book it."
  } else if (post !== null && !post.isActive) {
    blocked = "This offer is paused, so it can't be booked right now."
  }

  // INS-06: picking another day forgets the picked times (they belonged to the old day)
  function pickDate(newDate: string) {
    setDate(newDate)
    setSelection(null)
    setSendError(null)
  }

  // The start times of the picked day, only if they're from the latest load of that day
  const currentSlots = slotsResult !== null && slotsResult.key === `${date}#${reload}` ? slotsResult : null
  const slotsLoading = date !== null && currentSlots === null

  // The pick as texts, for the bottom bar, the Confirm step and the "Request sent" screen
  const daySlots = currentSlots?.data?.slots ?? null
  const timeText =
    selection !== null && daySlots !== null && post !== null
      ? formatSelection(daySlots, selection, post.sessionLength)
      : null
  const priceText =
    selection !== null && post !== null ? formatPrice(totalPrice(post.pricePerSession, selection.count)) : null
  // e.g. "11:00–13:00 · 2 sessions · 30 KM"
  const pickedText =
    timeText !== null && selection !== null ? `${timeText} · ${formatSessions(selection.count)} · ${priceText}` : null

  // INS-06: send the request (POST /api/appointments). The page sends only the first time and how
  // many sessions; the server checks everything again inside its transaction (step 4).
  async function sendRequest() {
    if (post === null || selection === null || daySlots === null) {
      return
    }
    const body: BookingInput = {
      postId: post.id,
      startTime: daySlots[selection.slotIndex].times[selection.first].startTime,
      sessions: selection.count,
      studentNote: note,
    }

    setSending(true)
    setSendError(null)
    try {
      setSent(await api.post<Appointment>('/appointments', body))
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      // 409 (taken meanwhile, already pending, paused) or 400 (e.g. the time has passed): the times
      // on screen are out of date. Load the day again and go back to Time; the note is kept.
      if (err instanceof ApiError && (err.status === 409 || err.status === 400)) {
        setSelection(null)
        setReload((n) => n + 1)
        setStep(2)
      }
    } finally {
      setSending(false)
    }
  }

  // INS-05: "None of these work? Email Amina", only if the owner allows email (same link as the post page)
  const emailLink =
    post !== null && post.ownerEmail !== null
      ? `mailto:${post.ownerEmail}?subject=${encodeURIComponent(post.title)}`
      : null

  // Next is allowed only when the current step has what it needs
  const canGoOn = (step === 1 && date !== null) || (step >= 2 && selection !== null && !sending)

  return (
    <div className="container py-5">
      <Link to={`/instructions/${id}`} className="d-inline-block mb-4">
        ← Back to offer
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
            {/* INS-06: after sending, the whole card becomes the "Request sent" screen */}
            {sent && date !== null ? (
              <div className="card-body p-4 text-center">
                <span className="badge text-bg-warning mb-3">PENDING</span>
                <h2 className="h3 fw-bold mb-2">Request sent</h2>
                <p className="text-body-secondary mb-4">
                  {formatLongDate(date)} at {timeText}. {post.owner.firstName} will approve or decline it.
                </p>
                <Link to="/instructions?tab=upcoming" className="fw-semibold">
                  Go to Upcoming →
                </Link>
              </div>
            ) : (
              <div className="card-body p-4">
                {/* The server's "no" after Send, e.g. "Someone already booked this time" */}
                <ErrorMessage message={sendError} />

                {step === 1 && (
                  <DayPicker
                    days={days}
                    availability={post.availability}
                    holidays={holidays}
                    selected={date}
                    onPick={pickDate}
                    ownerName={post.owner.firstName}
                  />
                )}

                {/* Step 2: the day's start times */}
                {step === 2 && date !== null && (
                  <TimeSlotPicker
                    date={date}
                    loading={slotsLoading}
                    data={currentSlots?.data ?? null}
                    error={currentSlots?.error ?? null}
                    selection={selection}
                    onTap={(button) => {
                      setSelection(tapTime(selection, button))
                      setSendError(null)
                    }}
                    onChangeDay={() => setStep(1)}
                    ownerName={post.owner.firstName}
                    emailLink={emailLink}
                  />
                )}
                {step === 3 && date !== null && timeText !== null && selection !== null && priceText !== null && (
                  <BookingConfirm
                    dayText={formatLongDate(date)}
                    timeText={timeText}
                    sessionsText={`${formatSessions(selection.count)} × ${post.sessionLength} min`}
                    instructorName={`${post.owner.firstName} ${post.owner.lastName}`}
                    priceText={priceText}
                    whereText={formatPlace(post)}
                    isOnline={post.isOnline}
                    ownerFirstName={post.owner.firstName}
                    note={note}
                    onNoteChange={setNote}
                  />
                )}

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
                      onClick={step === 3 ? sendRequest : () => setStep((step + 1) as BookingStep)}
                    >
                      {step < 3 ? 'Next' : sending ? 'Sending…' : 'Send request'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
