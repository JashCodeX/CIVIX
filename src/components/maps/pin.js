import L from 'leaflet'

export function pinIcon(color, { active = false, ring = false } = {}) {
  const s = active ? 34 : 28
  return L.divIcon({
    className: 'civix-pin',
    iconSize: [s, s],
    iconAnchor: [s / 2, s],
    popupAnchor: [0, -s + 6],
    html: `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" fill="${color}" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="10" r="2.6" fill="#fff"/>${ring ? '<circle cx="12" cy="10" r="6" fill="none" stroke="#fff" stroke-width="1"/>' : ''}</svg>`,
  })
}
