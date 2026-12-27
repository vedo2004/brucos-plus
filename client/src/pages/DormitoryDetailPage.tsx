import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { api } from '../api'
import type { Dormitory, FacultyLocation } from '../types'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import PlacesMap from '../components/PlacesMap'
import BackLink from '../components/BackLink'
import DetailSection from '../components/DetailSection'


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

    // DORM-04: the official application page, in a new tab
  const applyButton = (className: string) => (
    <a href={dorm?.applicationUrl} target="_blank" rel="noreferrer" className={`btn btn-primary ${className}`}>
      Apply ↗
    </a>
  )

  return (
    <div className="container py-5">
      <BackLink to="/dormitories" text="Dormitories" />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {dorm && (
        <>
          <header className="card detail-hero detail-hero-photo">
            <img src={dorm.imageUrl} className="detail-picture" alt={dorm.name} />
            <div className="detail-plate">
              <h1>{dorm.name}</h1>
              <p className="detail-subtitle">{dorm.address}</p>
            </div>
          </header>

          <div className="detail-columns">
            <div className="card detail-main">
              <DetailSection icon="building" title="About" lead>
                {toList(dorm.description).map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </DetailSection>

              <DetailSection icon="bed" title="Room types">
                <ul className="detail-checks">
                  {toList(dorm.roomTypes).map((room) => (
                    <li key={room}>{room}</li>
                  ))}
                </ul>
              </DetailSection>

              <DetailSection icon="grid" title="Amenities">
                <ul className="detail-chips">
                  {toList(dorm.amenities).map((amenity) => (
                    <li key={amenity}>{amenity}</li>
                  ))}
                </ul>
              </DetailSection>

              {/* DORM-03: map with the dorm and the user's faculty, and a walking route */}
              <DetailSection icon="place" title="Location">
                <PlacesMap
                  places={[{ id: dorm.id, name: dorm.name, latitude: dorm.latitude, longitude: dorm.longitude }]}
                  faculty={faculty}
                />
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <p className="small text-body-secondary">Red pin: the dorm · Dark circle: your faculty</p>
                  {faculty && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${faculty.latitude},${faculty.longitude}&destination=${dorm.latitude},${dorm.longitude}&travelmode=walking`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-primary"
                    >
                      Show route ↗
                    </a>
                  )}
                </div>
              </DetailSection>
            </div>

            <aside className="card detail-side">
              <div>
                <p className="detail-label">Price from</p>
                <p className="detail-key">
                  {dorm.pricePerMonth} KM <small>per month</small>
                </p>
              </div>
              {applyButton('detail-button')}
              <dl className="detail-facts">
                <div>
                  <dt>From your faculty</dt>
                  {/* A dotted line from the faculty (dot) to the dorm (pin) */}
                  <dd className="detail-trip">
                    <span className="detail-trip-faculty"></span>
                    <span className="detail-trip-line"></span>
                    {dorm.distanceKm} km
                    <span className="detail-trip-line"></span>
                    <svg viewBox="0 0 14 18" aria-hidden="true">
                      <path d="M7 18S0 11.5 0 7a7 7 0 0 1 14 0c0 4.5-7 11-7 11Z" fill="#dc2626" />
                    </svg>
                  </dd>
                </div>
                <div>
                  <dt>Contact</dt>
                  {/* "email · phone (hours)": every part on its own line, an email address as a link */}
                  {dorm.contact.split(' · ').map((part) => (
                    <dd key={part}>{/^\S+@\S+$/.test(part) ? <a href={`mailto:${part}`}>{part}</a> : part}</dd>
                  ))}
                </div>
              </dl>
            </aside>
          </div>

          {/* Phones: the button stays at the bottom of the screen */}
          <div className="glass detail-dock">
            <span className="detail-dock-text">from {dorm.pricePerMonth} KM</span>
            {applyButton('')}
          </div>
        </>
      )}
    </div>
  )
}