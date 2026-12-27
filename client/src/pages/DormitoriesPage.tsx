import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../api'
import type { Dormitory, FacultyLocation } from '../types'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'
import PlacesMap from '../components/PlacesMap'
import Tilt from '../components/Tilt'
import CardLink from '../components/CardLink'

// DORM-01: all dorms as cards
export default function DormitoriesPage() {
  const [dorms, setDorms] = useState<Dormitory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [faculty, setFaculty] = useState<FacultyLocation | null>(null)

  useEffect(() => {
    Promise.all([api.get<Dormitory[]>('/dormitories'), api.get<FacultyLocation>('/dormitories/faculty')])
      .then(([dormData, facultyData]) => {
        setDorms(dormData)
        setFaculty(facultyData)
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // DORM-05: search by name and max price, kept in the URL (?search=…&maxPrice=…)
  // so a refresh or "Back" from a dorm keeps the filters
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const maxPrice = searchParams.get('maxPrice') ?? ''

  // What is typed in the fields. Only "Search" copies it to the URL, which filters the dorms,
  // so the cards and the map don't change on every key press.
  const [searchInput, setSearchInput] = useState(search)
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice)

  function applyFilters(event: FormEvent) {
    event.preventDefault() // a form would otherwise reload the whole page
    const next = new URLSearchParams()
    if (searchInput.trim() !== '') {
      next.set('search', searchInput.trim())
    }
    if (maxPriceInput !== '') {
      next.set('maxPrice', maxPriceInput)
    }
    setSearchParams(next, { replace: true })
  }

  function clearFilters() {
    setSearchInput('')
    setMaxPriceInput('')
    setSearchParams({}, { replace: true })
  }

  const searchText = search.trim().toLowerCase()
  const priceLimit = Number(maxPrice)
  const hasPriceLimit = maxPrice !== '' && !Number.isNaN(priceLimit)

  // All dorms are already loaded (a handful), so filtering here is instant
  const visibleDorms = dorms.filter((dorm) => {
    const matchesName = dorm.name.toLowerCase().includes(searchText)
    const matchesPrice = !hasPriceLimit || dorm.pricePerMonth <= priceLimit
    return matchesName && matchesPrice
  })

  // DORM-07: one marker per dorm; clicking it shows name, price, distance and a link
  const mapPlaces = visibleDorms.map((dorm) => ({
    id: dorm.id,
    name: dorm.name,
    latitude: dorm.latitude,
    longitude: dorm.longitude,
    popup: (
      <div className="text-dark">
        <strong>{dorm.name}</strong>
        <div>from {dorm.pricePerMonth} KM / month</div>
        <div>{dorm.distanceKm} km from your faculty</div>
        <Link to={`/dormitories/${dorm.id}`}>Details →</Link>
      </div>
    ),
  }))

  return (
    <div className="container py-5">
      <PageHeader title="Dormitories" subtitle="Student dorms in Sarajevo: prices, rooms and how to apply." />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {!loading && !error && dorms.length === 0 && <EmptyState text="No dormitories yet." />}

      {!loading && !error && dorms.length > 0 && (
        <div className="row g-4 mb-4">

          {/* DORM-05: search and price filter (left on wide screens, on top on phones) */}
          <div className="col-lg-4">
            <form className="card p-4 h-100 d-flex flex-column" onSubmit={applyFilters}>
              <h2 className="h5 fw-bold text-brand mb-3">Find a dorm</h2>

              <label htmlFor="dorm-search" className="form-label small mb-1">Search by name</label>
              <input
                id="dorm-search"
                type="search"
                className="form-control mb-3"
                placeholder="e.g. Bjelave"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />

              <label htmlFor="dorm-max-price" className="form-label small mb-1">Max price per month</label>
              <div className="input-group mb-3">
                <input
                  id="dorm-max-price"
                  type="number"
                  min="0"
                  step="10"
                  className="form-control"
                  placeholder="any"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                />
                <span className="input-group-text">KM</span>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary flex-grow-1">
                  Search
                </button>
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  disabled={search === '' && maxPrice === '' && searchInput === '' && maxPriceInput === ''}
                  onClick={clearFilters}
                >
                  Clear
                </button>
              </div>

              <p className="small text-body-secondary mt-auto pt-3 mb-0">
                Showing {visibleDorms.length} of {dorms.length} dormitories, closest first.
              </p>
            </form>
          </div>

          {/* DORM-07: the dorms that match the filters, and the user's faculty, on one map */}
          <div className="col-lg-8">
            <div className="card p-3 h-100">
              {visibleDorms.length > 0 ? (
                <>
                  <PlacesMap key={searchParams.toString()} places={mapPlaces} faculty={faculty} />
                  <p className="small text-body-secondary mt-2 mb-0">
                    Red pins: dormitories (click one for details) · Dark circle: your faculty
                  </p>
                </>
              ) : (
                <EmptyState text="No dormitory matches your search. Try another name or a higher price." />
              )}
            </div>
          </div>
        </div>
      )}

      <div className="row g-4">
        {visibleDorms.map((dorm) => (
          <div className="col-12 col-md-6 col-lg-4" key={dorm.id}>
            <Tilt className="card h-100">
              <img src={dorm.imageUrl} className="card-img-top dorm-photo" alt={dorm.name} />
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title">{dorm.name}</h2>
                <p className="card-text text-body-secondary flex-grow-1">{dorm.shortDescription}</p>
                <p className="small text-body-secondary mb-2">📍 {dorm.address}</p>
                <p className="small fw-semibold mb-2">🎓 {dorm.distanceKm} km from your faculty</p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold text-brand">from {dorm.pricePerMonth} KM / month</span>
                  <CardLink to={`/dormitories/${dorm.id}`} className="stretched-link">
                    Details →
                  </CardLink>
                </div>
              </div>
            </Tilt>
          </div>
        ))}
      </div>
    </div>
  )
}