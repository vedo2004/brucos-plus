import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api'
import type { AdminPost } from '../../types'
import { formatDate } from '../../utils/dates'
import { formatPrice } from '../../utils/posts'
import Avatar from '../../components/Avatar'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Tilt from '../../components/Tilt'

// ADM-07: admins see every instruction post, paused ones too, and can delete any of them.
// Shown inside AdminLayout (the Instructions tab). Works like the Users tab (ADM-06).
export default function AdminPostsPage() {
  // The search that is applied lives in the URL (?search=python), so a refresh keeps it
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
    posts: AdminPost[]
    error: string | null
  } | null>(null)

  // Load the posts when the page opens, and again every time the applied search changes
  useEffect(() => {
    let ignore = false // becomes true if a new search starts before this answer arrives

    const path = search ? `/admin/posts?search=${encodeURIComponent(search)}` : '/admin/posts'
    api
      .get<AdminPost[]>(path)
      .then((data) => {
        if (!ignore) setResult({ search, posts: data, error: null })
      })
      .catch((err: Error) => {
        if (!ignore) setResult({ search, posts: [], error: err.message })
      })

    return () => {
      ignore = true
    }
  }, [search])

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

  // A new search starts fresh: no open question, no old message
  function clearDeleteState() {
    setConfirmingId(null)
    setDeleteMessage(null)
    setDeleteError(null)
  }

  async function deletePost(post: AdminPost) {
    setDeleting(true)
    setDeleteMessage(null)
    setDeleteError(null)
    try {
      await api.delete(`/posts/${post.id}`)
      // Remove the card from the list we already have (no need to load everything again)
      setResult((previous) =>
        previous && { ...previous, posts: previous.posts.filter((p) => p.id !== post.id) },
      )
      setConfirmingId(null)
      setDeleteMessage(`"${post.title}" was deleted.`)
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
  const posts = current?.posts ?? []
  const error = current?.error ?? null

  return (
    <>
      <form className="d-flex flex-wrap gap-2 mb-4" onSubmit={handleSearch} role="search">
        <input
          type="search"
          className="form-control flex-grow-1 w-auto"
          placeholder="Title, course or name"
          aria-label="Search instruction posts"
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
          {posts.length === 0 ? (
            <EmptyState text={search ? `No posts match "${search}".` : 'No instruction posts yet.'} />
          ) : (
            <p className="text-body-secondary small">
              {posts.length} {posts.length === 1 ? 'post' : 'posts'}
              {search && ` found for "${search}"`}
            </p>
          )}

          <div className="row g-3">
            {posts.map((post) => (
              <div className="col-12 col-md-6 col-lg-4" key={post.id}>
                <Tilt className="card h-100">
                  <div className="card-body d-flex flex-column">
                    <h2 className="h5 card-title mb-1">
                      {post.title}
                      {!post.isActive && <span className="badge text-bg-secondary ms-2">Paused</span>}
                    </h2>
                    <p className="small text-body-secondary mb-3">
                      {post.course} · {post.studyProgram.name}
                    </p>

                    {/* Who wrote it, when, and the price */}
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <Avatar user={post.owner} size={36} />
                      <div className="small">
                        <div>
                          {post.owner.firstName} {post.owner.lastName}
                        </div>
                        <div className="text-body-secondary">
                          Posted {formatDate(post.createdAt)} · {formatPrice(post.pricePerSession)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto">
                      {confirmingId === post.id ? (
                        <>
                          <p className="small mb-2">
                            Delete this post? Its appointments are deleted too. This can't be undone.
                          </p>
                          {/* Shown here, in the card, so the admin sees it without scrolling up */}
                          <ErrorMessage message={deleteError} />
                          <div className="d-flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={deleting}
                              onClick={() => deletePost(post)}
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
                          <Link to={`/instructions/${post.id}`} className="btn btn-outline-primary btn-sm">
                            View
                          </Link>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            disabled={deleting}
                            onClick={() => askToDelete(post.id)}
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