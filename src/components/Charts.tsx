import { Component, type ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

class ChartBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }
  render() {
    if (this.state.failed) return <p className="text-sm text-muted">The chart could not be drawn.</p>
    return this.props.children
  }
}

const PIE = ['#4b2bd4', '#e8512f', '#0f9d8a', '#f2a516', '#8f5cf6', '#2f6fe0', '#d6368a', '#7b7aa3']

export function chartColors(dark: boolean) {
  return dark
    ? { grid: '#342d78', text: '#bab3e8', ink: '#f2efff', accent: '#a99bff', pop: '#ff8f70', good: '#6fe3a4', card: '#1a1646' }
    : { grid: '#ddd7f4', text: '#565080', ink: '#1b1340', accent: '#4b2bd4', pop: '#cf3a20', good: '#12a36b', card: '#ffffff' }
}

export function MoneyBars({
  data,
  dark,
  income,
  expense,
}: {
  data: { label: string; income: number; expense: number }[]
  dark: boolean
  income: string
  expense: string
}) {
  const colors = chartColors(dark)
  return (
    <ChartBoundary>
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 192 }}>
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={32} tickFormatter={compactRupee} />
          <Tooltip contentStyle={tipStyle(colors)} />
          <Bar dataKey="income" name={income} fill={colors.good} radius={[6, 6, 0, 0]} maxBarSize={18} />
          <Bar dataKey="expense" name={expense} fill={colors.accent} radius={[6, 6, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

export function SpendPie({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ChartBoundary>
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 176 }}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={2} stroke="none">
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={PIE[index % PIE.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

export function WeightLine({
  data,
  goal,
  dark,
  goalLabel,
}: {
  data: { label: string; kg: number }[]
  goal: number
  dark: boolean
  goalLabel: string
}) {
  const colors = chartColors(dark)
  return (
    <ChartBoundary>
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 192 }}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
          <Tooltip contentStyle={tipStyle(colors)} />
          <ReferenceLine y={goal} stroke={colors.pop} strokeDasharray="4 4" label={{ value: goalLabel, fill: colors.pop, fontSize: 11 }} />
          <Line type="monotone" dataKey="kg" name="kg" stroke={colors.accent} strokeWidth={2.5} dot={{ r: 3, fill: colors.accent }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

export function CalorieBars({
  data,
  goal,
  dark,
  goalLabel,
}: {
  data: { label: string; calories: number }[]
  goal: number
  dark: boolean
  goalLabel: string
}) {
  const colors = chartColors(dark)
  return (
    <ChartBoundary>
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 192 }}>
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
          <Tooltip contentStyle={tipStyle(colors)} />
          <ReferenceLine y={goal} stroke={colors.pop} strokeDasharray="4 4" label={{ value: goalLabel, fill: colors.pop, fontSize: 11 }} />
          <Bar dataKey="calories" name="kcal" fill={colors.accent} radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

export function WorkoutBars({
  data,
  dark,
  minutes,
  sessions,
}: {
  data: { label: string; minutes: number; sessions: number }[]
  dark: boolean
  minutes: string
  sessions: string
}) {
  const colors = chartColors(dark)
  return (
    <ChartBoundary>
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 192 }}>
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="min" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
          <YAxis yAxisId="ses" orientation="right" allowDecimals={false} tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={24} />
          <Tooltip contentStyle={tipStyle(colors)} />
          <Bar yAxisId="min" dataKey="minutes" name={minutes} fill={colors.accent} radius={[6, 6, 0, 0]} maxBarSize={16} />
          <Bar yAxisId="ses" dataKey="sessions" name={sessions} fill={colors.pop} radius={[6, 6, 0, 0]} maxBarSize={16} />
        </BarChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

export function EquityChart({ data, dark, label }: { data: { n: number; total: number }[]; dark: boolean; label: string }) {
  const colors = chartColors(dark)
  return (
    <ChartBoundary>
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 192 }}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="n" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={40} tickFormatter={compactRupee} />
          <Tooltip contentStyle={tipStyle(colors)} />
          <ReferenceLine y={0} stroke={colors.text} strokeDasharray="4 4" />
          <Line type="monotone" dataKey="total" name={label} stroke={colors.accent} strokeWidth={2.5} dot={{ r: 3, fill: colors.accent }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

export function SleepBars({ data, dark, goal, goalLabel }: { data: { label: string; hours: number }[]; dark: boolean; goal: number; goalLabel: string }) {
  const colors = chartColors(dark)
  return (
    <ChartBoundary>
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 192 }}>
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 12]} tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
          <Tooltip contentStyle={tipStyle(colors)} />
          <ReferenceLine y={goal} stroke={colors.pop} strokeDasharray="4 4" label={{ value: goalLabel, fill: colors.pop, fontSize: 11 }} />
          <Bar dataKey="hours" name="h" fill={colors.accent} radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

export function DailyBars({ data, dark, name }: { data: { label: string; value: number }[]; dark: boolean; name: string }) {
  const colors = chartColors(dark)
  return (
    <ChartBoundary>
    <div className="h-40">
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 160 }}>
        <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: colors.text, fontSize: 11 }} axisLine={false} tickLine={false} width={32} tickFormatter={compactRupee} />
          <Tooltip contentStyle={tipStyle(colors)} />
          <Bar dataKey="value" name={name} fill={colors.accent} radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
    </ChartBoundary>
  )
}

function compactRupee(value: number): string {
  const n = Number(value)
  if (!Number.isFinite(n)) return ''
  if (Math.abs(n) >= 100000) return `${Math.round(n / 100000)}L`
  if (Math.abs(n) >= 1000) return `${Math.round(n / 1000)}k`
  return String(Math.round(n))
}

function tipStyle(colors: { card: string; grid: string; ink: string }) {
  return {
    background: colors.card,
    border: `1px solid ${colors.grid}`,
    borderRadius: 12,
    fontSize: 12,
    color: colors.ink,
  }
}
