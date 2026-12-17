// DORM-06: straight-line distance between two points on Earth, in km (Haversine formula).
// Inputs are latitude/longitude in degrees, like in Google Maps.

const EARTH_RADIUS_KM = 6371

// Math.sin/cos work in radians, map coordinates are in degrees
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2

  const distance = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))

  // one decimal is enough for "2.4 km"
  return Math.round(distance * 10) / 10
}