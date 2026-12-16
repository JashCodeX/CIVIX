import { PRIORITIES, PRIORITY_WEIGHTS, SEVERITY_MAP, SAFETY_MAP } from '../config/constants'

const DAY = 86400000
const AGE_FULL_DAYS = 30 // an open report reaches full age score after 30 days
const FREQ_STEP = 25 // each additional linked report adds 25 points (5 reports = 100)

export function priorityFromScore(score) {
  return PRIORITIES.find((p) => score >= p.min)?.id || 'low'
}

/**
 * Transparent rule-based priority engine (no AI / ML).
 * Score = Severity×0.35 + Safety×0.35 + Frequency×0.20 + Age×0.10, each normalised to 0–100.
 */
export function evaluatePriority(report, now = Date.now()) {
  const sev = SEVERITY_MAP[report.severity]?.score ?? 50
  const safe = SAFETY_MAP[report.safetyImpact]?.score ?? 0
  const count = Math.max(1, report.reportCount || 1)
  const freq = Math.min(100, (count - 1) * FREQ_STEP)
  const end = report.status === 'resolved' ? report.resolvedAt || report.updatedAt || now : now
  const ageDays = Math.max(0, ((end || now) - (report.createdAt || now)) / DAY)
  const age = Math.min(100, (ageDays / AGE_FULL_DAYS) * 100)

  const W = PRIORITY_WEIGHTS
  const components = [
    { key: 'severity', label: 'Severity', value: sev, weight: W.severity, detail: `Reported as “${SEVERITY_MAP[report.severity]?.label || 'Moderate'}”` },
    { key: 'safety', label: 'Public safety impact', value: safe, weight: W.safety, detail: SAFETY_MAP[report.safetyImpact]?.label || 'No safety risk' },
    { key: 'frequency', label: 'Report frequency', value: freq, weight: W.frequency, detail: count > 1 ? `${count} linked reports of this issue` : 'Single report so far' },
    { key: 'age', label: 'Age of report', value: Math.round(age), weight: W.age, detail: `${ageDays < 1 ? 'Less than a day' : Math.floor(ageDays) + ' day(s)'} ${report.status === 'resolved' ? 'to resolve' : 'open'}` },
  ].map((c) => ({ ...c, contribution: +(c.value * c.weight).toFixed(1) }))

  const score = Math.round(components.reduce((s, c) => s + c.value * c.weight, 0))
  const calculatedPriority = priorityFromScore(score)
  const top = [...components].sort((a, b) => b.contribution - a.contribution)[0]
  const explanation = `Score ${score}/100 → ${calculatedPriority.toUpperCase()}. Largest contributor: ${top.label} (${top.detail.toLowerCase()}).`
  return { score, calculatedPriority, components, explanation }
}

/** Adds computed + effective priority fields to a report/issue. */
export function withPriority(report, now = Date.now()) {
  const ev = evaluatePriority(report, now)
  const override = report.priorityOverride || null
  return {
    ...report,
    priorityScore: ev.score,
    calculatedPriority: ev.calculatedPriority,
    effectivePriority: override || ev.calculatedPriority,
    isOverridden: !!override && override !== ev.calculatedPriority,
    priorityEval: ev,
  }
}
