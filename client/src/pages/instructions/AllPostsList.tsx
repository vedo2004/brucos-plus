import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { api } from '../../api'
import type { PublicPost } from '../../types'
import Loading from '../../components/Loading'
import ErrorMessage from '../../components/ErrorMessage'
import EmptyState from '../../components/EmptyState'
import Avatar from '../../components/Avatar'
import { formatPlace, formatPrice } from '../../utils/posts'
import StarRating from '../../components/StarRating'
import { useAuth } from '../../context/AuthContext'
import StudyProgramSelect from '../../components/StudyProgramSelect'
import Tilt from '../../components/Tilt'
import CardLink from '../../components/CardLink'


// INS-03, INS-04, INS-17: the All posts tab. Other students' active posts, newest first,
// with a program filter, a search box and "Free only".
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
  function selectProgram(value: string) {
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

  // INS-17: the applied search text and "Free only", also from the URL (?q=python&free=true)
  const search = searchParams.get('q') ?? ''
  const freeOnly = searchParams.get('free') === 'true'

  // INS-17: what is typed in the box right now. It is applied only on Search or Enter.
  const [searchInput, setSearchInput] = useState(search)

  // INS-17: when the applied text changes (Search, Clear, or a click on Instructions in the navbar),
  // the box shows the same text
  useEffect(() => {
    setSearchInput(search)
  }, [search])

  // INS-17: writes one filter to the URL and keeps the others. An empty value takes it out.
  function setFilter(name: string, value: string) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value === '') {
          next.delete(name)
        } else {
          next.set(name, value)
        }
        return next
      },
      { replace: true },
    )
  }

  // INS-17: Search or Enter
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // a form would otherwise reload the whole page
    const text = searchInput.trim()
    setSearchInput(text) // show the text without extra spaces in the box too
    setFilter('q', text)
  }

  // INS-04, INS-17: load the posts again whenever a filter changes (the list at the end of useEffect).
  // All programs ('') sends no programId, so the server sends every program.
  useEffect(() => {
    const query = new URLSearchParams()
    if (selectedProgram !== '') {
      query.set('programId', selectedProgram)
    }
    if (search !== '') {
      query.set('q', search) // INS-17
    }
    if (freeOnly) {
      query.set('free', 'true') // INS-17
    }
    const queryText = query.toString() // e.g. "programId=5&q=python&free=true", or "" for no filters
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
  }, [selectedProgram, search, freeOnly])

  // INS-17: the text for an empty list depends on which filters are on
  let emptyText = 'No tutors yet. Check back later, or click "Offer tutoring" to be the first.'
  if (search !== '' || freeOnly) {
    emptyText =
      selectedProgram === ''
        ? 'No offers match these filters. Change or clear them to see more.'
        : 'No offers in this study program match these filters. Choose "All programs" to look in every program.'
  } else if (selectedProgram !== '') {
    emptyText = 'No tutors for this study program yet. Choose "All programs" above to see every program.'
  }

  return (
    <>
      {/* INS-04, INS-17: the filters. The program and "Free only" work at once; the text on Search or Enter */}
      <form className="row g-3 align-items-end mb-4" onSubmit={handleSearch} role="search">
        <div className="col-md-6 col-lg-4">
          <label htmlFor="programFilter" className="form-label">Study program</label>
          <StudyProgramSelect
            id="programFilter"
            value={selectedProgram}
            onChange={selectProgram}
            emptyLabel="All programs"
          />
        </div>
        <div className="col-md-6 col-lg-5">
          <label htmlFor="postSearch" className="form-label">Title or course</label>
          <div className="d-flex gap-2">
            <input
              id="postSearch"
              type="search"
              className="form-control"
              placeholder="e.g. Programming"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            {search !== '' && (
              <button type="button" className="btn btn-outline-primary" onClick={() => setFilter('q', '')}>
                Clear
              </button>
            )}
          </div>
        </div>
        <div className="col-lg-3">
          <div className="form-check mb-lg-2">
            <input
              id="freeOnly"
              type="checkbox"
              className="form-check-input"
              checked={freeOnly}
              onChange={(event) => setFilter('free', event.target.checked ? 'true' : '')}
            />
            <label htmlFor="freeOnly" className="form-check-label">Free only</label>
          </div>
        </div>
      </form>
      <ErrorMessage message={error} />

      {/* INS-04: while posts load, the filter stays and the spinner shows instead of the cards */}
      {loading && <Loading />}

      {/* INS-04, INS-17: say why the list is empty, and what to change to see more */}
      {!loading && posts.length === 0 && !error && <EmptyState text={emptyText} />}

      <div className="row g-3">
        {!loading && posts.map((post) => (
          <div className="col-12 col-md-6 col-lg-4" key={post.id}>
            <Tilt className="card h-100">
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title mb-1">
                  {/* INS-05: stretched-link makes the whole card open the post */}
                  <CardLink
                    to={`/tutoring/${post.id}`}
                    className="stretched-link text-reset text-decoration-none"
                  >
                    {post.title}
                  </CardLink>
                </h2>
                <p className="small text-body-secondary mb-3">
                  {post.course} · {post.studyProgram.name}
                </p>

                <p className="small mb-1">
                  <span className="text-body-secondary">Lesson:</span> {post.sessionLength} min
                </p>
                <p className="small mb-1">
                  <span className="text-body-secondary">Price:</span>{' '}
                  {formatPrice(post.pricePerSession)}
                </p>
                <p className="small mb-3">
                  <span className="text-body-secondary">Where:</span> {formatPlace(post)}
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
