import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { api } from '../api'
import type { StudentGuide } from '../types'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/Loading'
import ErrorMessage from '../components/ErrorMessage'
import PlacesMap from '../components/PlacesMap'
import BackLink from '../components/BackLink'
import DetailSection, { type DetailIcon } from '../components/DetailSection'

// LIFE-02: guide content is plain text. Blocks are separated by an empty line;
// the first line of a block is its heading, the rest are its lines.
type Section = {
  heading: string
  paragraphs: string[]
  items: string[] // the lines that start with "- "
}

function toSections(content: string): Section[] {
  return content.split('\n\n').map((block) => {
    const [heading, ...lines] = block.split('\n')
    return {
      heading,
      paragraphs: lines.filter((line) => !line.startsWith('- ')),
      items: lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2)),
    }
  })
}

// UI-12: the headings that look different. Any other heading an admin writes gets the "info" drawing.
const COST = 'Cost' // goes to the box on the right
const DOCUMENTS = 'Documents you need' // its list can be ticked off
const WHERE = 'Where to go' // the map goes here
const IMPORTANT = 'Important' // gold
const ICONS: Record<string, DetailIcon> = {
  'Who can get it': 'person',
  [DOCUMENTS]: 'document',
  [WHERE]: 'place',
  [IMPORTANT]: 'warning',
}

// UI-12: "The card is free. Rides are then free…" → the first sentence is shown big, the rest small
function splitFirstSentence(text: string): [string, string] {
  const match = text.match(/^(.+?[.!?])\s+(.+)$/)
  return match ? [match[1], match[2]] : [text, '']
}

// UI-12: the ticked documents, saved in this browser (localStorage only holds text)
function readTicks(key: string): string[] {
  const saved = localStorage.getItem(key)
  return saved ? JSON.parse(saved) : []
}

// LIFE-02: one guide, with all its sections and the official link
export default function StudentGuideDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const readyKey = `brucos_documents_${user?.id}_${id}` // one list per student and guide
  const [guide, setGuide] = useState<StudentGuide | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState<string[]>([]) // UI-12: the documents that are ticked off

  // Load the guide whose id is in the URL
  useEffect(() => {
    api
      .get<StudentGuide>(`/guides/${id}`)
      .then((data) => {
        setGuide(data)
        setReady(readTicks(readyKey))
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id, readyKey])

  function toggleDocument(name: string) {
    const next = ready.includes(name) ? ready.filter((other) => other !== name) : [...ready, name]
    setReady(next)
    localStorage.setItem(readyKey, JSON.stringify(next))
  }

  const sections = guide ? toSections(guide.content) : []
  const cost = sections.find((section) => section.heading === COST)
  const [costBig, costRest] = splitFirstSentence(cost?.paragraphs[0] ?? '')
  const documents = sections.find((section) => section.heading === DOCUMENTS)?.items ?? []
  const readyCount = documents.filter((name) => ready.includes(name)).length // only documents still in the guide

  // LIFE-06: the guide's places as map markers; clicking one shows its name, address and directions
  const places = guide?.locations ?? []
  const directionsLink = (place: { latitude: number; longitude: number }) =>
    `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`
  const mapPlaces = places.map((place) => ({
    id: place.id,
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    popup: (
      <div className="text-dark">
        <strong>{place.name}</strong>
        <div>{place.address}</div>
        <a href={directionsLink(place)} target="_blank" rel="noreferrer">
          Directions ↗
        </a>
      </div>
    ),
  }))
  const map = places.length > 0 && (
    <>
      <PlacesMap places={mapPlaces} />
      <ul className="detail-places">
        {places.map((place) => (
          <li key={place.id}>
            <div>
              <div className="fw-semibold">{place.name}</div>
              <div className="small text-body-secondary">{place.address}</div>
            </div>
            <a href={directionsLink(place)} target="_blank" rel="noreferrer">
              Directions ↗
            </a>
          </li>
        ))}
      </ul>
    </>
  )
  const hasWhere = sections.some((section) => section.heading === WHERE)

  return (
    <div className="container py-5">
      <BackLink
        to={guide ? `/student-life?tab=${encodeURIComponent(guide.category)}` : '/student-life'}
        text="Student life"
      />

      {loading && <Loading />}
      <ErrorMessage message={error} />

      {guide && (
        <>
          <header className="card detail-hero">
            <img src={guide.imageUrl} className="detail-picture detail-logo" alt="" />
            <div>
              <span className="badge badge-accent mb-2">{guide.category}</span>
              <h1>{guide.title}</h1>
              <p className="detail-subtitle">{guide.summary}</p>
            </div>
          </header>

          <div className="detail-columns">
            <div className="card detail-main">
              {sections
                .filter((section) => section !== cost)
                .map((section, index) => (
                  <DetailSection
                    key={index}
                    icon={ICONS[section.heading] ?? 'info'}
                    title={section.heading}
                    lead={index === 0}
                    important={section.heading === IMPORTANT}
                  >
                    {section.paragraphs.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                    {section.items.length > 0 &&
                      (section.heading === DOCUMENTS ? (
                        <div>
                          {section.items.map((item) => (
                            <label key={item} className="detail-tick">
                              <input
                                type="checkbox"
                                className="form-check-input"
                                checked={ready.includes(item)}
                                onChange={() => toggleDocument(item)}
                              />
                              <span>{item}</span>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <ul>
                          {section.items.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      ))}
                    {section.heading === WHERE && map}
                  </DetailSection>
                ))}
              {!hasWhere && map && (
                <DetailSection icon="place" title="On the map">
                  {map}
                </DetailSection>
              )}
            </div>

            <aside className="card detail-side">
              {cost && (
                <div>
                  <p className="detail-label">Cost</p>
                  <p className={costBig.length > 20 ? 'detail-key detail-key-long' : 'detail-key'}>{costBig}</p>
                  {costRest && <p className="mt-2">{costRest}</p>}
                  {cost.paragraphs.slice(1).map((line, i) => (
                    <p key={i} className="mt-2">{line}</p>
                  ))}
                  {cost.items.length > 0 && (
                    <ul className="mt-2">
                      {cost.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              {documents.length > 0 && (
                <div>
                  <p className="detail-label mb-2" aria-live="polite">
                    {readyCount === documents.length
                      ? 'You have all your documents'
                      : `${readyCount} of ${documents.length} documents ready`}
                  </p>
                  <div className="detail-progress">
                    <div style={{ width: `${(readyCount / documents.length) * 100}%` }}></div>
                  </div>
                </div>
              )}
              <a href={guide.officialUrl} target="_blank" rel="noreferrer" className="btn btn-primary detail-button">
                Official website ↗
              </a>
            </aside>
          </div>

          {/* Phones: the button stays at the bottom of the screen */}
          <div className="glass detail-dock">
            <span className="detail-dock-text">{costBig}</span>
            <a href={guide.officialUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
              Official website ↗
            </a>
          </div>
        </>
      )}
    </div>
  )
}