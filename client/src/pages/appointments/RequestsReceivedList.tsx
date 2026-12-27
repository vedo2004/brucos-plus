import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, ApiError } from '../../api'
import { usePendingRequests } from '../../context/PendingRequestsContext'
import type { ReceivedRequest } from '../../types'
import Avatar from '../../components/Avatar'
import AppointmentStatusBadge from '../../components/AppointmentStatusBadge'
import Tilt from '../../components/Tilt'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import { formatAppointmentTime, formatSessions, sessionCount } from '../../utils/booking'

// INS-07: the longest decline reason. Must match MAX_REASON_LENGTH on the server.
const MAX_REASON_LENGTH = 500

// INS-07: the Requests received tab. Pending requests on your posts (GET /api/appointments/received),
// soonest first, each with Approve and Decline. Decline opens a box for an optional reason.
// INS-12: below them, the lessons students cancelled, with their reason. Nothing to answer there.
export default function RequestsReceivedList() {
  const [requests, setRequests] = useState<ReceivedRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0) // +1 loads the list again (after a 409)
  const [busyId, setBusyId] = useState<number | null>(null) // the request being answered right now
  const [decliningId, setDecliningId] = useState<number | null>(null) // the card whose reason box is open
  const [reason, setReason] = useState('')
  const [approvedName, setApprovedName] = useState<string | null>(null) // INS-19: whose request I just approved
  const { refreshPendingCount } = usePendingRequests()

  // Loads the list when the tab opens, and again every time reloadKey changes
  useEffect(() => {
    api
      .get<ReceivedRequest[]>('/appointments/received')
      .then((data) => setRequests(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
    refreshPendingCount() // INS-13: so the navbar number matches this list
  }, [reloadKey, refreshPendingCount])

  // Approves or declines one request. action is the end of the URL; body is only sent when declining.
  async function answer(request: ReceivedRequest, action: 'approve' | 'decline', body?: { reason: string }) {
    setError(null)
    setApprovedName(null)
    setBusyId(request.id)
    try {
      await api.patch(`/appointments/${request.id}/${action}`, body)
      // Answered, so it's no longer pending: take it off the list (no need to load the list again)
      setRequests((previous) => previous.filter((r) => r.id !== request.id))
      setDecliningId(null)
      if (action === 'approve') setApprovedName(request.student.firstName)
      refreshPendingCount() // INS-13: one less in the navbar
    } catch (err) {
      // e.g. 409 "already answered or cancelled": the server's message shows above the list
      setError(err instanceof Error ? err.message : 'Answering the request failed')
      // 409 = the request changed since the list was loaded (the student cancelled, or it expired),
      // so the cards are out of date: close the reason box and load the list again
      if (err instanceof ApiError && err.status === 409) {
        setDecliningId(null)
        setReloadKey((key) => key + 1)
      }
    } finally {
      setBusyId(null)
    }
  }

  // Decline opens the reason box on that card (and closes any other)
  function openDecline(request: ReceivedRequest) {
    setError(null)
    setReason('')
    setDecliningId(request.id)
  }

  if (loading) return <Loading />

  // INS-12: the server sends both kinds in one list, so split it
  const waiting = requests.filter((request) => request.status === 'PENDING')
  const cancelled = requests.filter((request) => request.status === 'CANCELLED')

  return (
    <>
      <ErrorMessage message={error} />


      {/* INS-19: the card disappears after approving, so say where the lesson is now */}
      {approvedName && (
        <div className="alert alert-success" role="status">
          You approved {approvedName}'s request.{' '}
          <Link to="/tutoring?tab=upcoming" className="alert-link">
            See it under Upcoming
          </Link>
        </div>
      )}

      {waiting.length === 0 && !error && <EmptyState text="No requests are waiting for your answer." />}

      <div className="row g-3">
        {waiting.map((request) => {
          const isBusy = busyId === request.id
          return (
            <div className="col-12 col-lg-6" key={request.id}>
              <Tilt className="card h-100" flat={decliningId === request.id}>
                <div className="card-body d-flex flex-column">
                  {/* Who is asking */}
                  <div className="d-flex align-items-center gap-3 mb-3">
                    <Avatar user={request.student} size={48} />
                    <div>
                      <div className="fw-bold">
                        {request.student.firstName} {request.student.lastName}
                      </div>
                      <div className="small text-body-secondary">{request.student.studyProgram.name}</div>
                    </div>
                  </div>

                  {/* For which post, when, and how long */}
                  <p className="mb-1">
                    <Link to={`/tutoring/${request.post.id}`}>{request.post.title}</Link>
                  </p>
                  <p className="small mb-1">
                    <span className="text-body-secondary">When:</span>{' '}
                    {formatAppointmentTime(request.startTime, request.endTime)}
                  </p>
                  <p className="small mb-3">
                    <span className="text-body-secondary">Length:</span>{' '}
                    {formatSessions(sessionCount(request.startTime, request.endTime, request.post.sessionLength))} ×{' '}
                    {request.post.sessionLength} min
                  </p>

                  {/* The student's note, only if they wrote one */}
                  {request.studentNote && (
                    <blockquote className="small border-start border-3 ps-3 mb-3">{request.studentNote}</blockquote>
                  )}

                  {decliningId === request.id ? (
                    // The reason box: optional text, then Decline request or Back
                    <div className="mt-auto">
                      <label htmlFor={`reason-${request.id}`} className="form-label small fw-semibold">
                        Reason for {request.student.firstName} (optional)
                      </label>
                      <textarea
                        id={`reason-${request.id}`}
                        className="form-control"
                        rows={3}
                        maxLength={MAX_REASON_LENGTH}
                        placeholder="e.g. I'm away that day, please pick another time."
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                      />
                      <div className="text-end small text-body-secondary mt-1">
                        {reason.length}/{MAX_REASON_LENGTH}
                      </div>
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => answer(request, 'decline', { reason })}
                          disabled={isBusy}
                        >
                          {isBusy ? 'Declining…' : 'Decline request'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setDecliningId(null)}
                          disabled={isBusy}
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  ) : (
                    // The normal buttons
                    <div className="d-flex flex-wrap gap-2 mt-auto">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => answer(request, 'approve')}
                        disabled={isBusy}
                      >
                        {isBusy ? 'Approving…' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => openDecline(request)}
                        disabled={isBusy}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </Tilt>
            </div>
          )
        })}
      </div>

      {/* INS-12: cancelled by the student. Each one stays here until its start time */}
      {cancelled.length > 0 && (
        <>
          <h2 className="h5 mt-4 mb-3">Cancelled by students</h2>
          <div className="row g-3">
            {cancelled.map((request) => (
              <div className="col-12 col-lg-6" key={request.id}>
                <Tilt className="card h-100">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <Avatar user={request.student} size={32} />
                        <span className="fw-bold">
                          {request.student.firstName} {request.student.lastName}
                        </span>
                      </div>
                      <AppointmentStatusBadge appointment={request} />
                    </div>
                    <p className="mb-1">
                      <Link to={`/tutoring/${request.post.id}`}>{request.post.title}</Link>
                    </p>
                    <p className="small mb-0">
                      <span className="text-body-secondary">When:</span>{' '}
                      {formatAppointmentTime(request.startTime, request.endTime)}
                    </p>
                    {request.cancelReason && (
                      <blockquote className="small border-start border-3 ps-3 mt-3 mb-0">
                        {request.cancelReason}
                      </blockquote>
                    )}
                  </div>
                </Tilt>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}
