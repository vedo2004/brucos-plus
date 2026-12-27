import { useState, type ReactNode } from 'react'
import { APIProvider, InfoWindow, Map as GoogleMap, Marker } from '@vis.gl/react-google-maps'
import {DARK_MAP_STYLE, FACULTY_MARKER, MAP_STYLE} from '../mapStyle'
import type {FacultyLocation} from '../types'
import { useTheme } from '../hooks/useTheme'

// One place on the map. "popup" is what the info window shows when the marker is clicked.

export type MapPlace ={
    id: number
    name: string
    latitude: number
    longitude: number
    popup?: ReactNode
}

type Props = {
    places: MapPlace[]
    faculty?: FacultyLocation | null
}

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined

// The smallest rectangle around all points, with a little extra space,
// so that the map can zoom to show all of them at once.
function boundsAround(points: { lat: number; lng: number }[]) {
  const lats = points.map((p) => p.lat)
  const lngs = points.map((p) => p.lng)
  const margin = 0.005 // about 500 m, so one single point doesn't zoom in to the maximum
  return {
    north: Math.max(...lats) + margin,
    south: Math.min(...lats) - margin,
    east: Math.max(...lngs) + margin,
    west: Math.min(...lngs) - margin,
  }
}

// DORM-03, DORM-07 (later LIFE-06): a styled Google map with a marker per place,
// a different marker for the user's faculty, zoomed to fit all of them.
export default function PlacesMap({ places, faculty }: Props) {
  const [openId, setOpenId] = useState<number | null>(null)
  const theme = useTheme() // UI-11: the map follows light and dark mode

  if (!API_KEY) {
    return <div className="alert alert-warning">The map is not available: VITE_GOOGLE_MAPS_KEY is missing in client/.env.</div>
  }

  const points = places.map((p) => ({ lat: p.latitude, lng: p.longitude }))
  if (faculty) {
    points.push({ lat: faculty.latitude, lng: faculty.longitude })
  }
  if (points.length === 0) {
    return null
  }

  const openPlace = places.find((p) => p.id === openId)

  return (
    <APIProvider apiKey={API_KEY}>
      <GoogleMap
        className="places-map"
        defaultBounds={{ ...boundsAround(points), padding: 40 }}
        styles={theme === 'dark' ? DARK_MAP_STYLE : MAP_STYLE}
        gestureHandling="cooperative"
        streetViewControl={false}
        mapTypeControl={false}
      >
        {places.map((place) => (
          <Marker
            key={place.id}
            position={{ lat: place.latitude, lng: place.longitude }}
            title={place.name}
            onClick={() => setOpenId(place.id)}
          />
        ))}

        {faculty && (
          <Marker
            position={{ lat: faculty.latitude, lng: faculty.longitude }}
            title={`Your faculty: ${faculty.name}`}
            icon={FACULTY_MARKER}
            zIndex={1000}
          />
        )}

        {openPlace?.popup && (
          <InfoWindow
            position={{ lat: openPlace.latitude, lng: openPlace.longitude }}
            pixelOffset={[0, -35]}
            onCloseClick={() => setOpenId(null)}
          >
            {openPlace.popup}
          </InfoWindow>
        )}
      </GoogleMap>
    </APIProvider>
  )
}
