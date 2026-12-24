import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import type { Dormitory } from '../types'
import Loading from './Loading'
import ErrorMessage from './ErrorMessage'
import EmptyState from './EmptyState'
import Tilt from './Tilt'

// UI-01: the 3 dormitories closest to the student's faculty, for the home page.
// GET /api/dormitories already sends them closest first (DORM-08), so the first 3 are the closest.
export default function ClosestDorms() {
  const [dorms, setDorms] = useState<Dormitory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Dormitory[]>('/dormitories')
      .then((data) => setDorms(data.slice(0, 3)))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} />
  if (dorms.length === 0) return <EmptyState text="No dormitories yet." />

  return (
    <>
      <p className="eyebrow mb-3">Closest to your faculty</p>
      <div className="row row-cols-1 row-cols-sm-3 g-4 reveal-list">
        {dorms.map((dorm) => (
          <div className="col" key={dorm.id}>
            <Tilt className="h-100">
            <Link to={`/dormitories/${dorm.id}`} className="d-block text-reset text-decoration-none">
              <img src={dorm.imageUrl} className="dorm-photo w-100 rounded-4 mb-2" alt={dorm.name} />
              <div className="fw-bold">{dorm.name}</div>
              <div className="small text-body-secondary">{dorm.distanceKm} km from your faculty</div>
              <div className="small fw-bold text-brand">from {dorm.pricePerMonth} KM / month</div>
            </Link>
            </Tilt>
          </div>
        ))}
      </div>
    </>
  )
}