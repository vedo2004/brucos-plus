import { useEffect, useState } from 'react'
import { Link, useSearchParams, useLocation, useNavigate } from 'react-router'
import { api } from '../../api'
import { GUIDE_CATEGORIES, type StudentGuide } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Tilt from '../../components/Tilt'

// What the New/Edit form sends along when it comes back here after saving.
// null when the page was opened any other way (tab, link, typed URL).
type LocationState = {
  savedTitle?: string
} | null

// ADM-04: the "Student life guides" tab of the admin panel: every guide with View, Edit and Delete,
// a category filter and a New guide button. Shown inside AdminLayout, which has the container and
// the page header..
export default function AdminGuidesPage() {
  const [guides, setGuides] = useState<StudentGuide[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // The category filter lives in the URL (?category=Banking), so a refresh keeps it.
  // Missing or unknown → '' = all categories.
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const category = categoryParam && GUIDE_CATEGORIES.includes(categoryParam) ? categoryParam : ''

  // After a save, the form sends the guide's title along (navigate state).
  // useState keeps the first value, so the message stays after we clear the state below.
  const location = useLocation()
  const navigate = useNavigate()
  const [savedTitle] = useState((location.state as LocationState)?.savedTitle)

  // The browser keeps navigate state in its history, so a refresh would show "… was saved" again.
  // If we arrived with state: swap this history entry for the same address without it.
  useEffect(() => {
    if (location.state) {
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
  }, [location.state, location.pathname, location.search, navigate])

  // Load all guides once, when the tab opens (the same endpoint the Student life page uses)
  useEffect(() => {
    api
      .get<StudentGuide[]>('/guides')
      .then((data) => setGuides(data))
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

  function selectCategory(value: string) {
    askToDelete(null) // a question on a card that is about to be hidden shouldn't stay open
    setSearchParams(value ? { category: value } : {}, { replace: true })
  }

  async function deleteGuide(guide: StudentGuide) {
    setDeleting(true)
    setDeleteMessage(null)
    setDeleteError(null)
    try {
      await api.delete(`/guides/${guide.id}`)
      // Remove the card from the list we already have (a new array, without this guide)
      setGuides((previous) => previous.filter((g) => g.id !== guide.id))
      setConfirmingId(null)
      setDeleteMessage(`"${guide.title}" was deleted.`)
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Something went wrong'
      setDeleteError(`Could not delete: ${reason}`)
    } finally {
      setDeleting(false)
    }
  }

  // Same order as the Student life tabs: by category (Transport first), then by title.
  // sort() changes the array it is called on, so we sort a copy ([...guides]), never the state.
  // The API already sorts by title, and sort() keeps that order inside each category.
  const sortedGuides = [...guides].sort(
    (a, b) => GUIDE_CATEGORIES.indexOf(a.category) - GUIDE_CATEGORIES.indexOf(b.category),
  )

  // Only the chosen category ('' = show all). Calculated on each render, not stored.
  const visibleGuides = sortedGuides.filter((guide) => category === '' || guide.category === category)

  if (loading) return <Loading />

  return (
    <>
      {/* One green message at a time: a delete is newer than the save we came back from */}
      {deleteMessage && <div className="alert alert-success">{deleteMessage}</div>}
      {savedTitle && !deleteMessage && <div className="alert alert-success">"{savedTitle}" was saved.</div>}
      <ErrorMessage message={error} />

      {!error && (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <select
              className="form-select w-auto"
              aria-label="Filter by category"
              value={category}
              onChange={(event) => selectCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {GUIDE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Link to="/admin/guides/new" className="btn btn-primary">
              New guide
            </Link>
          </div>

          {visibleGuides.length === 0 ? (
            <EmptyState text={category ? `No guides in ${category} yet.` : 'No guides yet.'} />
          ) : (
            <p className="text-body-secondary small">
              {visibleGuides.length} {visibleGuides.length === 1 ? 'guide' : 'guides'}
              {category && ` in ${category}`}
            </p>
          )}

          <div className="row g-3">
            {visibleGuides.map((guide) => (
              <div className="col-12 col-md-6 col-lg-4" key={guide.id}>
                <Tilt className="card h-100">
                  <img src={guide.imageUrl} className="card-img-top guide-logo" alt="" />
                  <div className="card-body d-flex flex-column">
                    <p className="small text-body-secondary mb-1">{guide.category}</p>
                    <h2 className="h5 card-title">{guide.title}</h2>
                    <p className="card-text small text-body-secondary">{guide.summary}</p>

                    <div className="mt-auto pt-2">
                      {confirmingId === guide.id ? (
                        <>
                          <p className="small mb-2">
                            Delete this guide? Students won't see it anymore. This can't be undone.
                          </p>
                          {/* Shown here, in the card, so the admin sees it without scrolling up */}
                          <ErrorMessage message={deleteError} />
                          <div className="d-flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={deleting}
                              onClick={() => deleteGuide(guide)}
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
                          <Link to={`/student-life/${guide.id}`} className="btn btn-outline-primary btn-sm">
                            View
                          </Link>
                          <Link to={`/admin/guides/${guide.id}/edit`} className="btn btn-outline-primary btn-sm">
                            Edit
                          </Link>                          
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={deleting}
                            onClick={() => askToDelete(guide.id)}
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