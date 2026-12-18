import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import type { Dormitory } from '../types'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'

// DORM-01: all dorms as cards
export default function DormitoriesPage() {
  const [dorms, setDorms] = useState<Dormitory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<Dormitory[]>('/dormitories')
      .then((data) => setDorms(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container py-5">
      <PageHeader title="Dormitories" subtitle="Student dorms in Sarajevo: prices, rooms and how to apply." />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {!loading && !error && dorms.length === 0 && <EmptyState text="No dormitories yet." />}

      <div className="row g-4">
        {dorms.map((dorm) => (
          <div className="col-12 col-md-6 col-lg-4" key={dorm.id}>
            <div className="card h-100">
              <img src={dorm.imageUrl} className="card-img-top dorm-photo" alt={dorm.name} />
              <div className="card-body d-flex flex-column">
                <h2 className="h5 card-title">{dorm.name}</h2>
                <p className="card-text text-body-secondary flex-grow-1">{dorm.shortDescription}</p>
                <p className="small text-body-secondary mb-2">📍 {dorm.address}</p>
                <p className="small fw-semibold mb-2">🎓 {dorm.distanceKm} km from your faculty</p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold text-brand">from {dorm.pricePerMonth} KM / month</span>
                  <Link to={`/dormitories/${dorm.id}`} className="stretched-link">
                    Details →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}