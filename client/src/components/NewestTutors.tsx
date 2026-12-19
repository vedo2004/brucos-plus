import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'
import type { PublicPost } from '../types'
import { formatPrice, formatRating } from '../utils/posts'
import Avatar from './Avatar'
import Loading from './Loading'
import ErrorMessage from './ErrorMessage'
import EmptyState from './EmptyState'

// UI-01: the 3 newest tutoring posts for the student's own study program, for the home page.
// GET /api/posts?programId= already leaves out their own and paused posts and sends the newest first,
// with the owner and the owner's rating (INS-03, INS-04, INS-11), so we take the first 3.
export default function NewestTutors() {
  const { user } = useAuth()
  const programId = user?.studyProgramId

  const [posts, setPosts] = useState<PublicPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (programId === undefined) return
    api
      .get<PublicPost[]>(`/posts?programId=${programId}`)
      .then((data) => setPosts(data.slice(0, 3)))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [programId])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} />
  if (posts.length === 0) return <EmptyState text="No tutors for your study program yet." />

  return (
    <>
      <p className="eyebrow mb-1">Newest tutors for your program</p>
      {posts.map((post) => (
        <Link
          to={`/instructions/${post.id}`}
          key={post.id}
          className="d-flex align-items-center gap-3 py-3 border-bottom text-reset text-decoration-none"
        >
          <Avatar user={post.owner} size={44} />
          <div className="flex-grow-1">
            <div className="fw-bold">{post.title}</div>
            <div className="small text-body-secondary">
              {post.owner.firstName} {post.owner.lastName} · {post.course}
            </div>
          </div>
          <div className="text-end flex-shrink-0 small">
            <div className="fw-bold text-brand">{formatPrice(post.pricePerSession)}</div>
            <div className="text-body-secondary">
              {post.sessionLength} min · {formatRating(post.rating)}
            </div>
          </div>
        </Link>
      ))}
    </>
  )
}