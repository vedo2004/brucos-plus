import { useEffect, useState, type ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../../api'
import type { PublicPost } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Avatar from '../../components/Avatar'
import { formatPrice } from '../../utils/posts'
import StarRating from '../../components/StarRating'
import { useAuth } from '../../context/AuthContext'
import StudyProgramSelect from '../../components/StudyProgramSelect'
import Tilt from '../../components/Tilt'


// INS-03, INS-04: the All posts tab. Other students' active posts, newest first.
// The server already leaves out your own posts and paused ones (GET /api/posts),
// so this component just shows what it gets.
export default function AllPostsList() {
  const [posts, setPosts] = useState<PublicPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  // INS-04: choosing a program writes it to the URL. "All programs" ('') is written as "all",
  // because "nothing in the URL" already means "my own program".
  function selectProgram(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        next.set('program', value === '' ? 'all' : value)
        return next
      },
      { replace: true },
    )
  }

  // INS-04: the chosen program, from the URL. '' means All programs (the dropdown's first option).
  // ?program=all → '' (All programs); ?program=5 → '5'; no program in the URL → your own program.
  const programParam = searchParams.get('program')
  const selectedProgram =
    programParam === 'all' ? '' : (programParam ?? String(user?.studyProgramId ?? ''))

  // INS-04: load the posts again whenever the chosen program changes ([selectedProgram] at the end).
  // All programs ('') sends no programId, so the server sends every program.
  useEffect(() => {
    const query = new URLSearchParams()
    if (selectedProgram !== '') {
      query.set('programId', selectedProgram)
    }
    const queryText = query.toString() // e.g. "programId=5", or "" for All programs
    const path = queryText === '' ? '/posts' : `/posts?${queryText}`

    let ignore = false // becomes true if the filter changes before this answer arrives
    setLoading(true)
    setError(null)
    api
      .get<PublicPost[]>(path)
      .then((data) => {
        if (!ignore) setPosts(data)
      })
      .catch((err: Error) => {
        if (!ignore) {
          setPosts([])
          setError(err.message)
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    // Cleanup: React runs this before loading again (a new filter) and when you leave the tab
    return () => {
      ignore = true
    }
  }, [selectedProgram])

  return (
    <>
      {/* INS-04: program filter. INS-17 will add the search box and "Free only" to this row. */}
      <div className="row mb-4">
        <div className="col-md-6 col-lg-4">
          <label htmlFor="programFilter" className="form-label">Study program</label>
          <StudyProgramSelect
            id="programFilter"
            value={selectedProgram}
            onChange={selectProgram}
            emptyLabel="All programs"
          />
        </div>
      </div>
      <ErrorMessage message={error} />

      {/* INS-04: while posts load, the filter stays and the spinner shows instead of the cards */}
      {loading && <Loading />}

      {/* INS-04: with a program chosen, say that this program is empty, not that there are no posts at all */}
      {!loading && posts.length === 0 && !error && (
        <EmptyState
          text={
            selectedProgram === ''
              ? 'No posts yet. Check back later, or click "New post" to offer tutoring.'
              : 'No posts for this study program yet. Choose "All programs" above to see every program.'
          }
        />
      )}

      <div className="row g-3">
        {!loading && posts.map((post) => (
          <div className="col-12 col-md-6 col-lg-4" key={post.id}>
            <Tilt className="card h-100">
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title mb-1">
                  {/* INS-05: stretched-link makes the whole card open the post */}
                  <Link
                    to={`/instructions/${post.id}`}
                    className="stretched-link text-reset text-decoration-none"
                  >
                    {post.title}
                  </Link>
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

                {/* INS-03, INS-11: who teaches, and their average rating. mt-auto pushes this
                    to the bottom of the card, so cards of different heights line up. */}
                <div className="d-flex align-items-center gap-2 mt-auto">
                  <Avatar user={post.owner} size={36} />
                  <div className="small">
                    <div>
                      {post.owner.firstName} {post.owner.lastName}
                    </div>
                    <div className="text-body-secondary">
                      <StarRating rating={post.rating} />
                    </div>
                  </div>
                </div>
              </div>
            </Tilt>
          </div>
        ))}
      </div>
    </>
  )
}
