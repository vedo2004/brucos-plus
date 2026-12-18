import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import type { Dormitory, FacultyLocation } from '../types'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import EmptyState from '../components/EmptyState'
import PlacesMap from '../components/PlacesMap'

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

  // DORM-07: one marker per dorm; clicking it shows name, price, distance and a link
  const mapPlaces = dorms.map((dorm) => ({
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

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {!loading && !error && dorms.length === 0 && <EmptyState text="No dormitories yet." />}

      {/* DORM-07: all dorms and the user's faculty on one map */}
      {!loading && !error && dorms.length > 0 && (
        <div className="card p-3 mb-4">
          <PlacesMap places={mapPlaces} faculty={faculty} />
          <p className="small text-body-secondary mt-2 mb-0">
            Red pins: dormitories (click one for details) · Dark circle: your faculty
          </p>
        </div>
      )}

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