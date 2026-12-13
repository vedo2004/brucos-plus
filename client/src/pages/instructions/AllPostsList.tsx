import { useEffect, useState } from 'react'
import { api } from '../../api'
import type { PublicPost } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Avatar from '../../components/Avatar'
import { formatPrice, formatRating } from '../../utils/posts'

// INS-03: the All posts tab. Other students' active posts, newest first.
// The server already leaves out your own posts and paused ones (GET /api/posts),
// so this component just shows what it gets.
export default function AllPostsList() {
  const [posts, setPosts] = useState<PublicPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<PublicPost[]>('/posts')
      .then((data) => setPosts(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />

  return (
    <>
      <ErrorMessage message={error} />

      {posts.length === 0 && !error && (
        <EmptyState text='No posts yet. Check back later, or click "New post" to offer tutoring.' />
      )}

      <div className="row g-3">
        {posts.map((post) => (
          <div className="col-12 col-md-6 col-lg-4" key={post.id}>
            <div className="card h-100">
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title mb-1">{post.title}</h2>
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

                {/* INS-03, INS-11: who teaches, and their average rating. mt-auto pushes this
                    to the bottom of the card, so cards of different heights line up. */}
                <div className="d-flex align-items-center gap-2 mt-auto">
                  <Avatar user={post.owner} size={36} />
                  <div className="small">
                    <div>
                      {post.owner.firstName} {post.owner.lastName}
                    </div>
                    <div className="text-body-secondary">Rating: {formatRating(post.rating)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
