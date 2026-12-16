import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts'

const TICK = { fontSize: 12, fill: '#64748B' }
const STATUS_COLORS = { pending: '#94A3B8', under_review: '#3B82F6', in_progress: '#F59E0B', resolved: '#16A34A' }

export function ChartCard({ title, subtitle, children, empty }) {
  return (
    <section className="card p-5">
      <h3 className="text-lg font-bold">{title}</h3>
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      <div className="mt-4 h-64">{empty ? <div className="grid h-full place-items-center text-sm text-slate-400">No data yet</div> : children}</div>
    </section>
  )
}

export function CategoryBar({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid horizontal={false} stroke="#E3EAF4" />
        <XAxis type="number" allowDecimals={false} tick={TICK} />
        <YAxis type="category" dataKey="name" width={130} tick={TICK} />
        <Tooltip cursor={{ fill: '#F0F4FA' }} />
        <Bar dataKey="value" name="Issues" fill="#0E9AA7" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function DonutChart({ data, colorFor }) {
  const shown = data.filter((d) => d.value > 0)
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={shown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
          {shown.map((d) => <Cell key={d.name} fill={colorFor(d)} />)}
        </Pie>
        <Tooltip />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
export const priorityColor = (d) => d.color
export const statusColor = (d) => STATUS_COLORS[d.id]

export function TrendChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ left: -16, right: 8 }}>
        <defs>
          <linearGradient id="gRep" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0E9AA7" stopOpacity={0.35} /><stop offset="95%" stopColor="#0E9AA7" stopOpacity={0} /></linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#E3EAF4" />
        <XAxis dataKey="name" tick={TICK} />
        <YAxis allowDecimals={false} tick={TICK} />
        <Tooltip />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Area type="monotone" dataKey="reported" name="Reported" stroke="#0E9AA7" strokeWidth={2.5} fill="url(#gRep)" />
        <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#16A34A" strokeWidth={2.5} fill="none" />
      </AreaChart>
    </ResponsiveContainer>
  )
}
