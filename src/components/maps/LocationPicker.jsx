import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import { DEMO_CENTER } from '../../config/constants'
import { isValidCoord } from '../../utils/geo'
import { pinIcon } from './pin'

function Clicker({ onPick }) {
  useMapEvents({ click: (e) => onPick(+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)) })
  return null
}
function Follow({ pos }) {
  const map = useMap()
  useEffect(() => { if (pos) map.flyTo(pos, Math.max(map.getZoom(), 16), { duration: 0.5 }) }, [pos?.[0], pos?.[1]]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

export default function LocationPicker({ latitude, longitude, onPick }) {
  const has = isValidCoord(latitude, longitude)
  const pos = has ? [+latitude, +longitude] : null
  return (
    <MapContainer center={pos || DEMO_CENTER} zoom={pos ? 16 : 13} style={{ height: 300, width: '100%' }} scrollWheelZoom>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Clicker onPick={onPick} />
      <Follow pos={pos} />
      {pos && (
        <Marker position={pos} icon={pinIcon('#0E9AA7', { active: true })} draggable
          eventHandlers={{ dragend: (e) => { const p = e.target.getLatLng(); onPick(+p.lat.toFixed(6), +p.lng.toFixed(6)) } }} />
      )}
    </MapContainer>
  )
}
