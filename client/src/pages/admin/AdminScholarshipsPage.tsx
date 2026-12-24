import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api } from '../../api'
import type { Scholarship } from '../../types'
import { formatDate } from '../../utils/dates'
import DeadlineBadge from '../../components/DeadlineBadge'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Tilt from '../../components/Tilt'

// What the New/Edit form sends along when it comes back here after saving
type LocationState = {
  savedName?: string
} | null

// ADM-05: the "Scholarships" tab of the admin panel: every scholarship with View, Edit and Delete,
// and a New scholarship button. Works like the Dormitories tab (ADM-03).
export default function AdminScholarshipsPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // "… was saved": read once, then cleared from the history so a refresh doesn't show it again
  const location = useLocation()
  const navigate = useNavigate()
  const [savedName] = useState((location.state as LocationState)?.savedName)

  useEffect(() => {
    if (location.state) {
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
  }, [location.state, location.pathname, location.search, navigate])

  // ?all=true: without it the API sends only the ones for the admin's own study program (SCH-02).
  // Its order is fine here too: open ones first, nearest deadline on top, closed ones last (SCH-04).
  useEffect(() => {
    api
      .get<Scholarship[]>('/scholarships?all=true')
      .then((data) => setScholarships(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Delete: which card asks "Are you sure?", whether a delete is running, and its result
  const [confirmingId, setConfirmingId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function askToDelete(id: number | null) {
    setConfirmingId(id)
    setDeleteError(null)
  }

  async function deleteScholarship(scholarship: Scholarship) {
    setDeleting(true)
    setDeleteMessage(null)
    setDeleteError(null)
    try {
      await api.delete(`/scholarships/${scholarship.id}`)
      setScholarships((previous) => previous.filter((s) => s.id !== scholarship.id))
      setConfirmingId(null)
      setDeleteMessage(`"${scholarship.name}" was deleted.`)
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Something went wrong'
      setDeleteError(`Could not delete: ${reason}`)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <Loading />

  return (
    <>
      {deleteMessage && <div className="alert alert-success">{deleteMessage}</div>}
      {savedName && !deleteMessage && <div className="alert alert-success">"{savedName}" was saved.</div>}
      <ErrorMessage message={error} />

      {!error && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <p className="text-body-secondary small mb-0">
              {scholarships.length} {scholarships.length === 1 ? 'scholarship' : 'scholarships'}
            </p>
            <Link to="/admin/scholarships/new" className="btn btn-primary">
              New scholarship
            </Link>
          </div>

          {scholarships.length === 0 && <EmptyState text="No scholarships yet." />}

          <div className="row g-3">
            {scholarships.map((scholarship) => (
              <div className="col-12 col-md-6 col-lg-4" key={scholarship.id}>
                <Tilt className="card h-100">
                  <div className="card-body d-flex flex-column">
                    <h2 className="h5 card-title mb-1">{scholarship.name}</h2>
                    <p className="small text-body-secondary mb-3">{scholarship.provider}</p>
                    <p className="small mb-1">
                      <span className="text-body-secondary">Amount:</span> {scholarship.amount}
                    </p>
                    <p className="small mb-1">
                      <span className="text-body-secondary">Deadline:</span> {formatDate(scholarship.deadline)}
                      <DeadlineBadge deadline={scholarship.deadline} />
                    </p>
                    <p className="small mb-0">
                      <span className="text-body-secondary">For:</span>{' '}
                      {scholarship.openToAll ? 'all study programs' : 'chosen study programs'}
                    </p>

                    <div className="mt-auto pt-3">
                      {confirmingId === scholarship.id ? (
                        <>
                          <p className="small mb-2">
                            Delete this scholarship? Students won't see it anymore. This can't be undone.
                          </p>
                          <ErrorMessage message={deleteError} />
                          <div className="d-flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={deleting}
                              onClick={() => deleteScholarship(scholarship)}
                            >
                              {deleting ? 'Deleting…' : 'Yes, delete'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm"
                              disabled={deleting}
                              onClick={() => askToDelete(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="d-flex flex-wrap gap-2">
                          <Link to={`/scholarships/${scholarship.id}`} className="btn btn-outline-primary btn-sm">
                            View
                          </Link>
                          <Link
                            to={`/admin/scholarships/${scholarship.id}/edit`}
                            className="btn btn-outline-primary btn-sm"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={deleting}
                            onClick={() => askToDelete(scholarship.id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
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