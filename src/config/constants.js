export const CATEGORIES = [
  { id: 'road_damage', label: 'Road damage', icon: 'Construction', defaultSafety: 'risk' },
  { id: 'pothole', label: 'Pothole', icon: 'CircleDot', defaultSafety: 'risk' },
  { id: 'streetlight', label: 'Streetlight failure', icon: 'Lightbulb', defaultSafety: 'minor' },
  { id: 'water_leakage', label: 'Water leakage', icon: 'Droplets', defaultSafety: 'minor' },
  { id: 'drainage', label: 'Drainage', icon: 'Waves', defaultSafety: 'minor' },
  { id: 'garbage', label: 'Garbage and sanitation', icon: 'Trash2', defaultSafety: 'minor' },
  { id: 'footpath', label: 'Footpath damage', icon: 'Footprints', defaultSafety: 'minor' },
  { id: 'other', label: 'Other', icon: 'CircleHelp', defaultSafety: 'none' },
]
export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

// Categories that are physically related, used by duplicate detection
export const RELATED_CATEGORIES = [['road_damage', 'pothole', 'footpath'], ['water_leakage', 'drainage']]

export const SEVERITIES = [
  { id: 'low', label: 'Minor', score: 25, help: 'Cosmetic or small nuisance' },
  { id: 'medium', label: 'Moderate', score: 50, help: 'Noticeable problem affecting daily use' },
  { id: 'high', label: 'Serious', score: 75, help: 'Major disruption or deterioration' },
  { id: 'critical', label: 'Severe', score: 100, help: 'Complete failure or large-scale impact' },
]
export const SEVERITY_MAP = Object.fromEntries(SEVERITIES.map((s) => [s.id, s]))

export const SAFETY_LEVELS = [
  { id: 'none', label: 'No safety risk', score: 0 },
  { id: 'minor', label: 'Minor inconvenience', score: 30 },
  { id: 'risk', label: 'Possible injury or accident risk', score: 70 },
  { id: 'danger', label: 'Immediate danger to people', score: 100 },
]
export const SAFETY_MAP = Object.fromEntries(SAFETY_LEVELS.map((s) => [s.id, s]))

export const STATUSES = [
  { id: 'pending', label: 'Pending', stepLabel: 'Submitted' },
  { id: 'under_review', label: 'Under Review', stepLabel: 'Under Review' },
  { id: 'in_progress', label: 'In Progress', stepLabel: 'In Progress' },
  { id: 'resolved', label: 'Resolved', stepLabel: 'Resolved' },
]
export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]))

export const PRIORITIES = [
  { id: 'critical', label: 'Critical', color: '#DC2626', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-200', min: 75 },
  { id: 'high', label: 'High', color: '#EA580C', bg: 'bg-orange-50', text: 'text-orange-700', ring: 'ring-orange-200', min: 50 },
  { id: 'medium', label: 'Medium', color: '#EAB308', bg: 'bg-yellow-50', text: 'text-yellow-800', ring: 'ring-yellow-200', min: 25 },
  { id: 'low', label: 'Low', color: '#16A34A', bg: 'bg-green-50', text: 'text-green-700', ring: 'ring-green-200', min: 0 },
]
export const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map((p) => [p.id, p]))
export const PRIORITY_ORDER = { critical: 4, high: 3, medium: 2, low: 1 }

export const PRIORITY_WEIGHTS = { severity: 0.35, safety: 0.35, frequency: 0.2, age: 0.1 }

export const IMAGE_RULES = { maxBytes: 5 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/webp'] }

// Demonstration area (sample data only) — centre of the demo map
export const DEMO_CENTER = [12.9716, 77.5946]
export const DEMO_AREA_LABEL = 'Demonstration area — sample data, not real reports'
