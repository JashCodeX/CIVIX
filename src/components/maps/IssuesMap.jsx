import { useEffect, useMemo, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Link } from 'react-router-dom'
import { DEMO_CENTER, CATEGORY_MAP, PRIORITY_MAP } from '../../config/constants'
import { isValidCoord } from '../../utils/geo'
import { pinIcon } from './pin'
import { PriorityBadge, StatusBadge, SampleBadge } from '../common/Badges'

function Fit({ points }) {
  const map = useMap()
  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) map.setView(points[0], 16)
    else map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 16 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.map((p) => p.join()).join('|')])
  return null
}

function Focus({ issue, markers }) {
  const map = useMap()
  useEffect(() => {
    if (!issue || !isValidCoord(issue.latitude, issue.longitude)) return
    map.flyTo([+issue.latitude, +issue.longitude], Math.max(map.getZoom(), 16), { duration: 0.6 })
    const t = setTimeout(() => markers.current[issue.id]?.openPopup(), 650)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issue?.id])
  return null
}

export default function IssuesMap({ issues, selectedId, onSelect, canOpen, height = '100%', fit = true }) {
  const markers = useRef({})
  const mappable = useMemo(() => issues.filter((i) => isValidCoord(i.latitude, i.longitude)), [issues])
  const points = useMemo(() => mappable.map((i) => [+i.latitude, +i.longitude]), [mappable])
  const selected = mappable.find((i) => i.id === selectedId)

  return (
    <MapContainer center={DEMO_CENTER} zoom={14} style={{ height, width: '100%' }} scrollWheelZoom>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {fit && <Fit points={points} />}
      <Focus issue={selected} markers={markers} />
      {mappable.map((i) => (
        <Marker
          key={i.id}
          position={[+i.latitude, +i.longitude]}
          icon={pinIcon(PRIORITY_MAP[i.effectivePriority].color, { active: i.id === selectedId, ring: i.status === 'resolved' })}
          ref={(m) => { if (m) markers.current[i.id] = m }}
          eventHandlers={{ click: () => onSelect?.(i.id) }}
        >
          <Popup>
            <div className="w-56">
              <p className="font-display text-sm font-bold leading-snug">{i.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">{CATEGORY_MAP[i.category]?.label}{i.address ? ` · ${i.address}` : ''}</p>
              <div className="mt-2 flex flex-wrap gap-1.5"><PriorityBadge priority={i.effectivePriority} overridden={i.isOverridden} /><StatusBadge status={i.status} />{i.isDemo && <SampleBadge />}</div>
              <p className="mt-2 text-xs text-slate-500">Priority score {i.priorityScore}/100{i.reportCount > 1 ? ` · ${i.reportCount} linked reports` : ''}</p>
              {canOpen?.(i) && <Link to={`/reports/${i.id}`} className="mt-2 inline-block text-xs font-bold text-brand-600 hover:underline">Open full report →</Link>}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
