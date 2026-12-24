import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../api'
import type { AdminUser } from '../../types'
import { formatDate } from '../../utils/dates'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Tilt from '../../components/Tilt'

// ADM-06: admins see every user and can search by name or email.
// Shown inside AdminLayout (the Users tab), which has the container and the page header.
export default function AdminUsersPage() {
  // The search that is applied lives in the URL (?search=ana), so a refresh keeps it
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''

  // What is typed in the box right now (applied only when the form is submitted)
  const [searchInput, setSearchInput] = useState(search)

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    clearDeleteState()
    const text = searchInput.trim()
    setSearchInput(text) // show the cleaned-up text in the box too
    setSearchParams(text ? { search: text } : {}, { replace: true })
  }

  function clearSearch() {
    clearDeleteState()
    setSearchInput('')
    setSearchParams({}, { replace: true })
  }

  // The last answer from the API, and which search it is for
  const [result, setResult] = useState<{
    search: string
    users: AdminUser[]
    error: string | null
  } | null>(null)

  // Load the users when the page opens, and again every time the applied search changes
  useEffect(() => {
    let ignore = false // becomes true if a new search starts before this answer arrives

    const path = search ? `/admin/users?search=${encodeURIComponent(search)}` : '/admin/users'
    api
      .get<AdminUser[]>(path)
      .then((data) => {
        if (!ignore) setResult({ search, users: data, error: null })
      })
      .catch((err: Error) => {
        if (!ignore) setResult({ search, users: [], error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [search])

  // ADM-06 delete: which card asks "Are you sure?", whether a delete is running, and its result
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

  // A new search starts fresh: no open question, no old message
  function clearDeleteState() {
    setConfirmingId(null)
    setDeleteMessage(null)
    setDeleteError(null)
  }

  async function deleteUser(user: AdminUser) {
    setDeleting(true)
    setDeleteMessage(null)
    setDeleteError(null)
    try {
      await api.delete(`/admin/users/${user.id}`)
      // Remove the card from the list we already have (no need to load everything again)
      setResult((previous) =>
        previous && { ...previous, users: previous.users.filter((u) => u.id !== user.id) },
      )
      setConfirmingId(null)
      setDeleteMessage(`${user.firstName} ${user.lastName} was deleted.`)
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Something went wrong'
      setDeleteError(`Could not delete: ${reason}`)
    } finally {
      setDeleting(false)
    }
  }

  // The answer only counts if it is for the search in the URL right now
  const current = result !== null && result.search === search ? result : null
  const loading = current === null
  const users = current?.users ?? []
  const error = current?.error ?? null

  return (
    <>
      <form className="d-flex flex-wrap gap-2 mb-4" onSubmit={handleSearch} role="search">
        <input
          type="search"
          className="form-control flex-grow-1 w-auto"
          placeholder="Search by name or email"
          aria-label="Search users"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {search && (
          <button type="button" className="btn btn-outline-primary" onClick={clearSearch}>
            Clear
          </button>
        )}
      </form>

      {deleteMessage && <div className="alert alert-success">{deleteMessage}</div>}

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {!loading && !error && (
        <>
          {users.length === 0 ? (
            <EmptyState text={search ? `No users match "${search}".` : 'No users yet.'} />
          ) : (
            <p className="text-body-secondary small">
              {users.length} {users.length === 1 ? 'user' : 'users'}
              {search && ` found for "${search}"`}
            </p>
          )}

          <div className="row g-3">
            {users.map((user) => (
              <div className="col-12 col-md-6 col-lg-4" key={user.id}>
                <Tilt className="card h-100">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <h2 className="h5 card-title mb-0">
                        {user.firstName} {user.lastName}
                      </h2>
                      {user.role === 'ADMIN' && <span className="badge badge-accent">Admin</span>}
                      {!user.emailVerified && <span className="badge text-bg-secondary">Not verified</span>}
                    </div>
                    <p className="small text-break mb-2">{user.email}</p>
                    <p className="small text-body-secondary mb-1">
                      {user.studyProgram.name}, {user.studyProgram.faculty.university.name}
                    </p>
                    <p className="small text-body-secondary mb-0">Joined {formatDate(user.createdAt)}</p>

                    {/* ADM-06: admins can't be deleted (the server refuses too), so no button for them */}
                    {user.role !== 'ADMIN' && (
                      <div className="mt-auto pt-3">
                        {confirmingId === user.id ? (
                          <>
                            <p className="small mb-2">
                              Delete this user? Their posts, appointments and ratings are deleted too. This
                              can't be undone.
                            </p>
                            {/* Shown here, in the card, so the admin sees it without scrolling up */}
                            <ErrorMessage message={deleteError} />
                            <div className="d-flex flex-wrap gap-2">
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                disabled={deleting}
                                onClick={() => deleteUser(user)}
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
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={deleting}
                            onClick={() => askToDelete(user.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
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