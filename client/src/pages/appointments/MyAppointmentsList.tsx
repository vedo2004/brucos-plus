import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api'
import type { MyAppointment } from '../../types'
import Avatar from '../../components/Avatar'
import AppointmentStatusBadge from '../../components/AppointmentStatusBadge'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import { formatAppointmentTime, formatSessions, isPastAppointment, sessionCount, totalPrice } from '../../utils/booking'
import { formatPrice } from '../../utils/posts'

type Props = {
  view: 'upcoming' | 'history' // which tab: My appointments (upcoming) or History (past)
}

// INS-09: the My appointments and History tabs. Loads everything I booked (GET /api/appointments/mine)
// and shows only one side of it: upcoming soonest first, or past newest first. Each card has the
// status badge, and a declined one shows the instructor's reason (INS-07).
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
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
