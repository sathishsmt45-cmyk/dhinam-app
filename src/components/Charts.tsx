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

const PIE = ['#9a3412', '#145c48', '#2458a6', '#8a5a00', '#6b4c9a', '#3d6b4f', '#b4532a', '#1c1915']

export function chartColors(dark: boolean) {
  return dark
    ? { grid: '#3a342c', text: '#c3b9ad', ink: '#f4efe6', accent: '#f0a06a', teal: '#8fd9c8', card: '#1e1c18' }
    : { grid: '#e3dcd0', text: '#655e55', ink: '#1c1915', accent: '#9a3412', teal: '#145c48', card: '#fffcf8' }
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
          <Bar dataKey="income" name={income} fill={colors.teal} radius={[6, 6, 0, 0]} maxBarSize={18} />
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
          <ReferenceLine y={goal} stroke={colors.teal} strokeDasharray="4 4" label={{ value: goalLabel, fill: colors.teal, fontSize: 11 }} />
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
          <ReferenceLine y={goal} stroke={colors.teal} strokeDasharray="4 4" label={{ value: goalLabel, fill: colors.teal, fontSize: 11 }} />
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
          <Bar yAxisId="ses" dataKey="sessions" name={sessions} fill={colors.teal} radius={[6, 6, 0, 0]} maxBarSize={16} />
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
