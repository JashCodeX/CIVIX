import { DEMO_CENTER } from '../config/constants'
import { sampleImage } from '../utils/image'

const DAY = 86400000
const [C_LAT, C_LNG] = DEMO_CENTER
const lat = (n) => +(C_LAT + n / 111320).toFixed(6)
const lng = (e) => +(C_LNG + e / (111320 * Math.cos((C_LAT * Math.PI) / 180))).toFixed(6)

export const DEMO_ACCOUNTS = {
  citizen: { uid: 'demo-citizen', name: 'Demo Citizen', email: 'citizen@civix.demo', password: 'Citizen@123', role: 'citizen' },
  admin: { uid: 'demo-admin', name: 'Demo Administrator', email: 'admin@civix.demo', password: 'Admin@123', role: 'admin' },
}

const OWNERS = {
  me: ['demo-citizen', 'Demo Citizen'],
  a: ['sample-user-a', 'Sample Citizen A'],
  b: ['sample-user-b', 'Sample Citizen B'],
  c: ['sample-user-c', 'Sample Citizen C'],
}

// [title, category, severity, safety, status, daysAgo, north_m, east_m, owner, resolvedAfterDays, address, description]
const ROWS = [
  ['Deep pothole near Sample Junction A', 'pothole', 'high', 'risk', 'in_progress', 12, 120, -80, 'me', 0, 'Sample Road A, Demo Ward 1', 'Deep pothole in the left lane, two-wheelers are swerving around it near the junction.'],
  ['Large pothole on Sample Road A', 'pothole', 'high', 'risk', 'pending', 2, 140, -60, 'a', 0, 'Sample Road A, Demo Ward 1', 'Large pothole filled with water near the junction, deep pothole risk for bikes.'],
  ['Streetlight not working on Demo Lane 4', 'streetlight', 'medium', 'minor', 'under_review', 6, -300, 200, 'me', 0, 'Demo Lane 4, Demo Ward 2', 'Streetlight pole outside the community hall has been off for a week.'],
  ['Entire lane dark since last week', 'streetlight', 'high', 'risk', 'pending', 1, -310, 215, 'b', 0, 'Demo Lane 4, Demo Ward 2', 'Streetlight lane is completely dark at night, hall pole not working, unsafe for pedestrians.'],
  ['Water pipe leaking at Sample Market Road', 'water_leakage', 'high', 'minor', 'in_progress', 9, 400, 350, 'a', 0, 'Sample Market Road, Demo Ward 3', 'Main supply pipe leaking onto the road, water is being wasted all day.'],
  ['Overflowing drain after rain', 'drainage', 'high', 'risk', 'under_review', 4, -150, -420, 'me', 0, 'Demo Avenue, Demo Ward 4', 'Storm drain overflows after every rain, water reaches shop entrances.'],
  ['Garbage pile uncollected for days', 'garbage', 'medium', 'minor', 'pending', 3, 220, -300, 'c', 0, 'Demo Park Corner, Demo Ward 1', 'Garbage pile beside the park wall has not been collected, strong smell.'],
  ['Cracked footpath with broken tiles', 'footpath', 'medium', 'risk', 'pending', 8, -60, 480, 'me', 0, 'Demo Temple Street, Demo Ward 5', 'Broken footpath tiles; an elderly pedestrian tripped yesterday.'],
  ['Road cave-in near Demo Ward 3 school', 'road_damage', 'critical', 'danger', 'under_review', 1, 520, -150, 'b', 0, 'School Road, Demo Ward 3', 'Part of the road has caved in beside the school gate, large hole growing.'],
  ['Open manhole without cover', 'other', 'critical', 'danger', 'in_progress', 9, 80, 130, 'c', 0, 'Sample Square, Demo Ward 1', 'Manhole cover missing on a busy crossing, no barricade or warning.'],
  ['Pothole repaired on Demo Avenue', 'pothole', 'medium', 'risk', 'resolved', 20, -420, -250, 'me', 6, 'Demo Avenue, Demo Ward 4', 'Pothole at the bus stop entrance. Repaired by the ward team.'],
  ['Flickering streetlight at the circle', 'streetlight', 'low', 'none', 'resolved', 30, 260, 520, 'a', 10, 'Demo Circle, Demo Ward 5', 'Streetlight flickers on and off at night.'],
  ['Water leakage near park gate', 'water_leakage', 'medium', 'minor', 'resolved', 25, -500, 100, 'b', 4, 'Demo Park Gate, Demo Ward 2', 'Small continuous leak near the park gate valve.'],
  ['Garbage near the bus stop', 'garbage', 'low', 'minor', 'resolved', 40, 60, -520, 'c', 5, 'Demo Bus Stop, Demo Ward 4', 'Waste bags piled around the bus stop bin.'],
  ['Uneven footpath near the temple', 'footpath', 'low', 'minor', 'pending', 15, 30, -600, 'a', 0, 'Demo Temple Street, Demo Ward 5', 'Footpath slabs are uneven and lifted by tree roots.'],
  ['Drain blocked with debris', 'drainage', 'medium', 'minor', 'in_progress', 11, -200, -450, 'b', 0, 'Demo Avenue, Demo Ward 4', 'Roadside drain blocked with debris and plastic, water stagnates, drain overflowing.'],
  ['Road surface broken after pipe work', 'road_damage', 'high', 'risk', 'pending', 5, 118, -70, 'c', 0, 'Sample Road A, Demo Ward 1', 'Road surface was dug for pipe work and left broken near the junction.'],
  ['Garbage dumped in open plot', 'garbage', 'medium', 'minor', 'under_review', 7, 230, -290, 'a', 0, 'Demo Park Corner, Demo Ward 1', 'Garbage dumped in the open plot next to the park wall, uncollected.'],
  ['Pothole cluster on Old Demo Road', 'pothole', 'high', 'risk', 'resolved', 52, 340, 640, 'b', 8, 'Old Demo Road, Demo Ward 6', 'Cluster of potholes damaging vehicles.'],
  ['Streetlight pole leaning dangerously', 'streetlight', 'high', 'danger', 'resolved', 47, -380, 560, 'c', 3, 'Demo Ward 6 Circle', 'Pole is leaning after a vehicle hit it.'],
  ['Sewage overflow on lane 2', 'drainage', 'critical', 'danger', 'resolved', 44, 150, 700, 'a', 7, 'Lane 2, Demo Ward 6', 'Sewage flowing into the road, health hazard.'],
  ['Footpath encroached by debris', 'footpath', 'low', 'minor', 'resolved', 36, -90, -700, 'b', 9, 'Demo Ward 5 Lane 3', 'Construction debris left on the footpath.'],
  ['Cave-in widening near the school gate', 'road_damage', 'critical', 'danger', 'under_review', 3, 524, -146, 'a', 0, 'School Road, Demo Ward 3', 'The hole beside the school gate is getting wider every day.'],
  ['Road collapsing at school entrance', 'road_damage', 'critical', 'danger', 'under_review', 2, 515, -155, 'c', 0, 'School Road, Demo Ward 3', 'Road surface collapsing at the school entrance, children walk here.'],
  ['Uncovered manhole at Sample Square', 'other', 'critical', 'danger', 'in_progress', 8, 84, 126, 'b', 0, 'Sample Square, Demo Ward 1', 'Manhole without a lid in the middle of the crossing.'],
]

// Admin-confirmed duplicate groups in the sample data: [groupId, [report numbers]]
const SAMPLE_GROUPS = [['GRP-DEMO01', [9, 23, 24]], ['GRP-DEMO02', [10, 25]]]

const LABELS = { pothole: 'Pothole', streetlight: 'Streetlight', water_leakage: 'Water leakage', drainage: 'Drainage', garbage: 'Garbage', footpath: 'Footpath', road_damage: 'Road damage', other: 'Infrastructure' }

export function buildSeed(now = Date.now()) {
  const reports = [], history = []
  ROWS.forEach((r, i) => {
    const [title, category, severity, safetyImpact, status, daysAgo, n, e, owner, resolveDays, address, description] = r
    const id = `CVX-DEMO${String(i + 1).padStart(2, '0')}`
    const createdAt = now - daysAgo * DAY - (i % 5) * 3600000
    const resolvedAt = status === 'resolved' ? createdAt + resolveDays * DAY : null
    const updatedAt = resolvedAt || (status === 'pending' ? createdAt : createdAt + Math.min(daysAgo, 2) * DAY / 2)
    const [uid, name] = OWNERS[owner]
    reports.push({
      id, userId: uid, userName: name, title, description, category, severity, safetyImpact,
      additionalInfo: '', imageUrl: sampleImage(LABELS[category]), latitude: lat(n), longitude: lng(e), address,
      status, priorityOverride: null, reportCount: 1, duplicateGroupId: null,
      createdAt, updatedAt, resolvedAt, isDemo: true,
    })
    history.push({ id: `${id}-h0`, reportId: id, ownerId: uid, status: 'pending', type: 'status', changedBy: uid, changedByName: name, timestamp: createdAt, note: 'Report submitted' })
    const steps = ['under_review', 'in_progress', 'resolved']
    const target = steps.indexOf(status)
    for (let s = 0; s <= target; s++) {
      const ts = status === 'resolved' ? createdAt + ((s + 1) / (target + 1)) * (resolvedAt - createdAt) : createdAt + (s + 1) * 0.4 * DAY
      history.push({ id: `${id}-h${s + 1}`, reportId: id, ownerId: uid, status: steps[s], type: 'status', changedBy: 'demo-admin', changedByName: 'Demo Administrator', timestamp: Math.round(ts), note: s === 0 ? 'Report verified by the ward office' : s === 1 ? 'Work order assigned to field crew' : 'Issue resolved and verified' })
    }
  })
  const idOf = (n) => `CVX-DEMO${String(n).padStart(2, '0')}`
  const groups = SAMPLE_GROUPS.map(([groupId, nums]) => {
    const reportIds = nums.map(idOf)
    reports.forEach((r) => { if (reportIds.includes(r.id)) { r.duplicateGroupId = groupId; r.reportCount = reportIds.length } })
    return { groupId, reportIds, confirmedBy: 'demo-admin', createdAt: now - 1 * DAY }
  })
  return { reports, history, groups, rejections: [] }
}
