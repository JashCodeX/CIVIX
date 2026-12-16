export function isValidCoord(lat, lng) {
  return (
    lat !== null && lat !== undefined && lng !== null && lng !== undefined &&
    lat !== '' && lng !== '' &&
    Number.isFinite(+lat) && Number.isFinite(+lng) &&
    Math.abs(+lat) <= 90 && Math.abs(+lng) <= 180
  )
}

export function haversineMeters(aLat, aLng, bLat, bLng) {
  const R = 6371000
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s))
}
