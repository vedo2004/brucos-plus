import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api'
import type { Dormitory, FacultyLocation } from '../types'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import PlacesMap from '../components/PlacesMap'


// roomTypes and amenities are plain text, one item per line
function toList(text: string): string[] {
  return text.split('\n').filter((line) => line.trim() !== '')
}

// DORM-02: one dorm with all its details; DORM-04: Apply button
export default function DormitoryDetailPage() {
  const { id } = useParams()
  const [dorm, setDorm] = useState<Dormitory | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [faculty, setFaculty] = useState<FacultyLocation | null>(null)

  useEffect(() => {
    // Both requests at the same time; the page waits for both, faster than running them one after the other. The faculty is needed for the map, so it must be fetched even if the dorm is not found.
    Promise.all([
      api.get<Dormitory>(`/dormitories/${id}`),
      api.get<FacultyLocation>('/dormitories/faculty'),
    ])
      .then(([dormData, facultyData]) => {
        setDorm(dormData)
        setFaculty(facultyData)
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="container py-5">
      <Link to="/dormitories" className="d-inline-block mb-4">
        ← Back to Dormitories
      </Link>

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {dorm && (
        <div className="row g-4">
          {/* Left: photo, description, rooms, amenities */}
          <div className="col-lg-8">
            <div className="card">
              <img src={dorm.imageUrl} className="card-img-top dorm-photo dorm-photo-lg" alt={dorm.name} />
              <div className="card-body p-4">
                <h1 className="h2 fw-bold mb-3">{dorm.name}</h1>
                <p className="pre-line">{dorm.description}</p>

                <h2 className="h5 fw-bold text-brand mt-4">Room types</h2>
                <ul>
                  {toList(dorm.roomTypes).map((room) => (
                    <li key={room}>{room}</li>
                  ))}
                </ul>

                <h2 className="h5 fw-bold text-brand mt-4">Amenities</h2>
                <ul className="mb-0">
                  {toList(dorm.amenities).map((amenity) => (
                    <li key={amenity}>{amenity}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right: price, apply, address, contact; DORM-03: map below */}
          <div className="col-lg-4">
            <div className="card p-4">
              <p className="text-body-secondary mb-1">Price</p>
              <p className="h4 fw-bold text-brand mb-3">from {dorm.pricePerMonth} KM / month</p>

              {/* DORM-04: the official application page, in a new tab */}
              <a href={dorm.applicationUrl} target="_blank" rel="noreferrer" className="btn btn-primary w-100 mb-4">
                Apply ↗
              </a>

              <p className="text-body-secondary mb-1">Address</p>
              <p className="mb-3">{dorm.address}</p>

              <p className="text-body-secondary mb-1">Distance</p>
              <p className="mb-3">{dorm.distanceKm} km from your faculty</p>

              <p className="text-body-secondary mb-1">Contact</p>
              <p className="mb-0">{dorm.contact}</p>
            </div>

            {/* DORM-03: map with the dorm and the user's faculty, and a walking route */}
            <div className="card p-4 mt-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 className="h5 fw-bold text-brand mb-0">Location</h2>
                {faculty && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${faculty.latitude},${faculty.longitude}&destination=${dorm.latitude},${dorm.longitude}&travelmode=walking`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-primary btn-sm"
                  >
                    Show route ↗
                  </a>
                )}
              </div>
              <PlacesMap
                places={[{ id: dorm.id, name: dorm.name, latitude: dorm.latitude, longitude: dorm.longitude }]}
                faculty={faculty}
              />
              <p className="small text-body-secondary mt-2 mb-0">Red pin: {dorm.name} · Dark circle: your faculty</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}