// DORM-06: straight-line distance between two points with the Haversine formula.
// Returns kilometres rounded to 1 decimal, e.g. 2.4
export function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth's radius in km
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const km = 2 * R * Math.asin(Math.sqrt(a))
  return Math.round(km * 10) / 10
}
