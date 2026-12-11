import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../api'
import type { AdminUser } from '../../types'
import { formatDate } from '../../utils/dates'
import PageHeader from '../../components/PageHeader'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'

// ADM-06: admins see every user and can search by name or email
export default function AdminUsersPage() {
  // The search that is applied lives in the URL (?search=ana), so a refresh keeps it
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''

  // What is typed in the box right now (applied only when the form is submitted)
  const [searchInput, setSearchInput] = useState(search)

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = searchInput.trim()
    setSearchInput(text) // show the cleaned-up text in the box too
    setSearchParams(text ? { search: text } : {}, { replace: true })
  }

  function clearSearch() {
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

  // The answer only counts if it is for the search in the URL right now
  const current = result !== null && result.search === search ? result : null
  const loading = current === null
  const users = current?.users ?? []
  const error = current?.error ?? null

  return (
    <div className="container py-5">
      <PageHeader title="Manage users" subtitle="Every registered user. Search by name or email." />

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
                <div className="card h-100">
                  <div className="card-body">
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
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}