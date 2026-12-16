export default function Logo({ light = false, size = 32 }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill={light ? '#fff' : '#0B1F3A'} />
        <path d="M44 22a14 14 0 1 0 0 20" fill="none" stroke="#0E9AA7" strokeWidth="7" strokeLinecap="round" />
        <circle cx="46" cy="32" r="4" fill={light ? '#0B1F3A' : '#fff'} />
      </svg>
      <span className={`font-display text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>CIVIX</span>
    </span>
  )
}
