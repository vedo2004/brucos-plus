import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api'
import type { MyAppointment, Rating } from '../../types'
import Avatar from '../../components/Avatar'
import AppointmentStatusBadge from '../../components/AppointmentStatusBadge'
import StarPicker from '../../components/StarPicker'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import {
  formatAppointmentTime,
  formatSessions,
  getAppointmentStatus,
  googleCalendarUrl,
  isPastAppointment,
  sessionCount,
  totalPrice,
} from '../../utils/booking'
import { formatPrice } from '../../utils/posts'

type Props = {
  view: 'upcoming' | 'history' // which tab: My appointments (upcoming) or History (past)
}

// INS-09: the My appointments and History tabs. Loads everything I booked (GET /api/appointments/mine)
// and shows only one side of it: upcoming soonest first, or past newest first. Each card has the
// status badge, and a declined one shows the instructor's reason (INS-07).
// INS-10: a completed lesson also lets you rate the instructor, or change your rating.
// INS-14: an approved lesson has a link that adds it to Google Calendar.
export default function MyAppointmentsList({ view }: Props) {
  const [appointments, setAppointments] = useState<MyAppointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Loads the list once when the tab opens
  useEffect(() => {
    api
      .get<MyAppointment[]>('/appointments/mine')
      .then((data) => setAppointments(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // INS-10: the rating box. Only one card's box is open at a time
  const [ratingId, setRatingId] = useState<number | null>(null) // the appointment whose box is open
  const [score, setScore] = useState(0) // the stars picked in that box, 0 = none yet
  const [saving, setSaving] = useState(false)
  const [ratingError, setRatingError] = useState<string | null>(null)

  // Opens the box on one card, starting from my current score if I have one
  function openRating(appointment: MyAppointment) {
    setRatingError(null)
    setScore(appointment.myRating ?? 0)
    setRatingId(appointment.id)
  }

  // Saves the score, then updates EVERY card with this instructor: the rating is theirs, not the lesson's
  async function saveRating(instructorId: number) {
    setRatingError(null)
    setSaving(true)
    try {
      const rating = await api.put<Rating>(`/instructors/${instructorId}/rating`, { score })
      setAppointments((previous) =>
        previous.map((a) => (a.post.owner.id === instructorId ? { ...a, myRating: rating.score } : a)),
      )
      setRatingId(null)
    } catch (err) {
      setRatingError(err instanceof Error ? err.message : 'Saving the rating failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  // Keep only this tab's side: History = past (isPastAppointment), My appointments = the rest.
  // The server sends soonest first; History wants newest first, so it's reversed.
  // filter() makes a NEW array, so reverse() changes only that copy, never the state itself.
  const isHistory = view === 'history'
  const shown = appointments.filter((appointment) => isPastAppointment(appointment) === isHistory)
  if (isHistory) {
    shown.reverse()
  }

  return (
    <>
      <ErrorMessage message={error} />

      {shown.length === 0 && !error && (
        <EmptyState
          text={isHistory ? 'Your past lessons will show here.' : 'No upcoming lessons. Find a tutor in Instructions.'}
        />
      )}

      <div className="row g-3">
        {shown.map((appointment) => {
          const count = sessionCount(appointment.startTime, appointment.endTime, appointment.post.sessionLength)
          return (
            <div className="col-12 col-lg-6" key={appointment.id}>
              <div className="card h-100">
                <div className="card-body">
                  {/* The lesson and its status */}
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                    <Link to={`/instructions/${appointment.post.id}`} className="fw-bold">
                      {appointment.post.title}
                    </Link>
                    <AppointmentStatusBadge appointment={appointment} />
                  </div>

                  {/* Who teaches */}
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Avatar user={appointment.post.owner} size={32} />
                    <span>
                      {appointment.post.owner.firstName} {appointment.post.owner.lastName}
                    </span>
                  </div>

                  {/* When, how long, how much */}
                  <p className="small mb-1">
                    <span className="text-body-secondary">When:</span>{' '}
                    {formatAppointmentTime(appointment.startTime, appointment.endTime)}
                  </p>
                  <p className="small mb-1">
                    <span className="text-body-secondary">Length:</span> {formatSessions(count)} ×{' '}
                    {appointment.post.sessionLength} min
                  </p>
                  <p className="small mb-3">
                    <span className="text-body-secondary">Price:</span>{' '}
                    {formatPrice(totalPrice(appointment.post.pricePerSession, count))}
                  </p>

                  {/* My own note, only if I wrote one */}
                  {appointment.studentNote && (
                    <p className="small mb-3">
                      <span className="text-body-secondary">Your note:</span> {appointment.studentNote}
                    </p>
                  )}

                  {/* INS-07: the instructor's reason, only on a declined request that has one */}
                  {appointment.status === 'DECLINED' && appointment.ownerMessage && (
                    <div className="alert alert-danger small py-2 mb-0">
                      <span className="fw-semibold">Reason from {appointment.post.owner.firstName}:</span>{' '}
                      {appointment.ownerMessage}
                    </div>
                  )}

                  {/* INS-14: only on an approved lesson that isn't over yet. Opens Google Calendar in a new tab */}
                  {getAppointmentStatus(appointment) === 'approved' && (
                    <div className="d-flex flex-wrap gap-2">
                      <a
                        href={googleCalendarUrl(appointment.post.title, appointment.startTime, appointment.endTime)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline-primary btn-sm"
                      >
                        Add to Google Calendar ↗
                      </a>
                    </div>
                  )}

                  {/* INS-10: rate the instructor, only on a completed lesson */}
                  {getAppointmentStatus(appointment) === 'completed' && (
                    <div className="border-top pt-3">
                      {ratingId === appointment.id ? (
                        // The rating box: stars, then Save rating or Back
                        <>
                          <p className="small fw-semibold mb-1">Your rating for {appointment.post.owner.firstName}</p>
                          <StarPicker value={score} onChange={setScore} disabled={saving} />
                          <ErrorMessage message={ratingError} />
                          <div className="d-flex flex-wrap gap-2 mt-2">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => saveRating(appointment.post.owner.id)}
                              disabled={saving || score === 0}
                            >
                              {saving ? 'Saving…' : 'Save rating'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-secondary btn-sm"
                              onClick={() => setRatingId(null)}
                              disabled={saving}
                            >
                              Back
                            </button>
                          </div>
                        </>
                      ) : appointment.myRating === null ? (
                        <button
                          type="button"
                          className="btn btn-accent btn-sm"
                          onClick={() => openRating(appointment)}
                          disabled={saving}
                        >
                          Rate instructor
                        </button>
                      ) : (
                        <div className="d-flex flex-wrap align-items-center gap-3">
                          <span className="small">
                            Your rating:{' '}
                            <span className="text-accent" role="img" aria-label={`${appointment.myRating} out of 5 stars`}>
                              {'★'.repeat(appointment.myRating)}
                              {'☆'.repeat(5 - appointment.myRating)}
                            </span>
                          </span>
                          <button
                            type="button"
                            className="btn btn-link btn-sm p-0"
                            onClick={() => openRating(appointment)}
                            disabled={saving}
                          >
                            Change rating
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
