import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api'
import type { LecturePost, MyPost } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import { formatPrice } from '../../utils/posts'
import Tilt from '../../components/Tilt'

// INS-02: the My posts tab. Your own posts, including paused ones (INS-16),
// each with Edit, Pause / Resume and Delete. The server sends only your posts (GET /api/posts/mine).
export default function MyPostsList() {
  const [posts, setPosts] = useState<MyPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null) // the post being deleted right now
  const [savingId, setSavingId] = useState<number | null>(null) // INS-16: the post being paused or resumed

  useEffect(() => {
    api
      .get<MyPost[]>('/posts/mine')
      .then((data) => setPosts(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function deletePost(post: MyPost) {
    // Deleting can't be undone, and the server also deletes the post's appointments
    const sure = window.confirm(
      `Delete "${post.title}"? Its appointments will be deleted too. This can't be undone.`,
    )
    if (!sure) return

    setError(null)
    setDeletingId(post.id)
    try {
      await api.delete(`/posts/${post.id}`)
      // The server deleted it, so take it out of the list too (no need to load the list again)
      setPosts((previous) => previous.filter((p) => p.id !== post.id))
    } catch (err) {
      // e.g. 403 or 404: the server's message shows above the list
      setError(err instanceof Error ? err.message : 'Deleting the post failed')
    } finally {
      setDeletingId(null)
    }
  }


  // INS-16: pauses an active post, resumes a paused one. No question first: one more click undoes it
  async function togglePause(post: MyPost) {
    setError(null)
    setSavingId(post.id)
    try {
      const updated = await api.patch<LecturePost>(`/posts/${post.id}/active`, { isActive: !post.isActive })
      // Change only this card: the label and the button text follow isActive
      setPosts((previous) => previous.map((p) => (p.id === post.id ? { ...p, isActive: updated.isActive } : p)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Changing the post failed')
    } finally {
      setSavingId(null)
    }
  }

    if (loading) return <Loading />

  return (
    <>
      <ErrorMessage message={error} />

      {posts.length === 0 && !error && (
        <EmptyState text='You have no posts yet. Click "New post" to offer tutoring.' />
      )}

      <div className="row g-3">
        {posts.map((post) => (
          <div className="col-12 col-md-6 col-lg-4" key={post.id}>
            <Tilt className="card h-100">
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title mb-1">
                  {post.title}
                  {/* INS-16: a paused post stays here, with a label */}
                  {!post.isActive && <span className="badge text-bg-secondary ms-2">Paused</span>}
                </h2>
                <p className="small text-body-secondary mb-3">
                  {post.course} · {post.studyProgram.name}
                </p>

                <p className="small mb-1">
                  <span className="text-body-secondary">Session:</span> {post.sessionLength} min
                </p>
                <p className="small mb-3">
                  <span className="text-body-secondary">Price:</span>{' '}
                  {formatPrice(post.pricePerSession)}
                </p>

                <div className="d-flex flex-wrap gap-2 mt-auto">
                  {/* INS-05: see the post the way other students see it (Book is hidden on your own) */}
                  <Link to={`/instructions/${post.id}`} className="btn btn-outline-secondary">
                    View
                  </Link>
                  <Link to={`/instructions/${post.id}/edit`} className="btn btn-outline-primary">
                    Edit
                  </Link>
                  {/* INS-16: one button, its text depends on whether the post is paused now */}
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => togglePause(post)}
                    disabled={savingId === post.id}
                  >
                    {post.isActive ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => deletePost(post)}
                    disabled={deletingId === post.id}
                  >
                    {deletingId === post.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            </Tilt>
          </div>
        ))}
      </div>
    </>
  )
}
