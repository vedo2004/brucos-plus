import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { api } from '../../api'
import type { Dormitory } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Tilt from '../../components/Tilt'

// What the New/Edit form sends along when it comes back here after saving.
// null when the page was opened any other way (tab, link, typed URL).
type LocationState = {
  savedName?: string
} | null

// ADM-03: the "Dormitories" tab of the admin panel: every dorm with View, Edit and Delete, and a
// New dormitory button. Shown inside AdminLayout, which has the container and the page header.
export default function AdminDormitoriesPage() {
  const [dorms, setDorms] = useState<Dormitory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // After a save, the form sends the dorm's name along (navigate state).
  // useState keeps the first value, so the message stays after we clear the state below.
  const location = useLocation()
  const navigate = useNavigate()
  const [savedName] = useState((location.state as LocationState)?.savedName)

  // The browser keeps navigate state in its history, so a refresh would show "… was saved" again.
  // If we arrived with state: swap this history entry for the same address without it.
  useEffect(() => {
    if (location.state) {
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
  }, [location.state, location.pathname, location.search, navigate])

  // Load all dorms once, when the tab opens. It's the same endpoint the Dormitories page uses,
  // so the API sends them closest first to the admin's own faculty (DORM-08); we sort by name below.
  useEffect(() => {
    api
      .get<Dormitory[]>('/dormitories')
      .then((data) => setDorms(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Delete: which card asks "Are you sure?", whether a delete is running, and its result
  const [confirmingId, setConfirmingId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Open the "Are you sure?" question on one card (or close it with null).
  // An error from an earlier try belongs to the old question, so it goes too.
  function askToDelete(id: number | null) {
    setConfirmingId(id)
    setDeleteError(null)
  }

  async function deleteDorm(dorm: Dormitory) {
    setDeleting(true)
    setDeleteMessage(null)
    setDeleteError(null)
    try {
      await api.delete(`/dormitories/${dorm.id}`)
      // Remove the card from the list we already have (a new array, without this dorm)
      setDorms((previous) => previous.filter((d) => d.id !== dorm.id))
      setConfirmingId(null)
      setDeleteMessage(`"${dorm.name}" was deleted.`)
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Something went wrong'
      setDeleteError(`Could not delete: ${reason}`)
    } finally {
      setDeleting(false)
    }
  }

  // ADM-03: the admin finds a dorm by its name, so A to Z (the distance order means nothing here).
  // sort() changes the array it is called on, so we sort a copy ([...dorms]), never the state.
  // localeCompare compares like a dictionary: "Č" next to "C", not after "Z".
  const sortedDorms = [...dorms].sort((a, b) => a.name.localeCompare(b.name))

  if (loading) return <Loading />

  return (
    <>
      {/* One green message at a time: a delete is newer than the save we came back from */}
      {deleteMessage && <div className="alert alert-success">{deleteMessage}</div>}
      {savedName && !deleteMessage && <div className="alert alert-success">"{savedName}" was saved.</div>}
      <ErrorMessage message={error} />

      {!error && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <p className="text-body-secondary small mb-0">
              {dorms.length} {dorms.length === 1 ? 'dormitory' : 'dormitories'}
            </p>
            <Link to="/admin/dormitories/new" className="btn btn-primary">
              New dormitory
            </Link>
          </div>

          {dorms.length === 0 && <EmptyState text="No dormitories yet." />}

          <div className="row g-3">
            {sortedDorms.map((dorm) => (
              <div className="col-12 col-md-6 col-lg-4" key={dorm.id}>
                <Tilt className="card h-100">
                  <img src={dorm.imageUrl} className="card-img-top dorm-photo" alt="" />
                  <div className="card-body d-flex flex-column">
                    <h2 className="h5 card-title">{dorm.name}</h2>
                    <p className="small text-body-secondary mb-1">📍 {dorm.address}</p>
                    <p className="small fw-bold text-brand mb-0">from {dorm.pricePerMonth} KM / month</p>

                    <div className="mt-auto pt-3">
                      {confirmingId === dorm.id ? (
                        <>
                          <p className="small mb-2">
                            Delete this dormitory? Students won't see it anymore. This can't be undone.
                          </p>
                          {/* Shown here, in the card, so the admin sees it without scrolling up */}
                          <ErrorMessage message={deleteError} />
                          <div className="d-flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={deleting}
                              onClick={() => deleteDorm(dorm)}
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
                          <Link to={`/dormitories/${dorm.id}`} className="btn btn-outline-primary btn-sm">
                            View
                          </Link>
                          <Link to={`/admin/dormitories/${dorm.id}/edit`} className="btn btn-outline-primary btn-sm">
                            Edit
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={deleting}
                            onClick={() => askToDelete(dorm.id)}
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