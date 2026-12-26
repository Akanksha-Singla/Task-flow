import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface BarDatum {
  label: string
  value: number
  /** Optional per-bar colour (used by the priority chart's light-to-dark scale). */
  color?: string
}

type BarChartCardProps = {
  title: string
  /** What one unit means, used in the tooltip and the screen reader table, for example "tasks". */
  unit: string
  data: BarDatum[]
  /** "horizontal" draws bars left to right (good for long names such as people). */
  direction?: 'vertical' | 'horizontal'
}

/** Axis label that wraps on spaces ("In progress" becomes two lines), so all five labels fit on a phone. */
function WrappedTick({ x = 0, y = 0, payload }: { x?: number; y?: number; payload?: { value: string } }) {
  const words = (payload?.value ?? '').split(' ')
  return (
    <text x={x} y={y} textAnchor="middle" fill="#64748b" fontSize={12}>
      {words.map((word, index) => (
        <tspan key={word} x={x} dy={index === 0 ? 14 : 14}>
          {word}
        </tspan>
      ))}
    </text>
  )
}

const BAR_COLOR = '#4f46e5' // brand-600, one hue for one series
const GRID = '#e6e8ef'
const TICK = '#64748b'

/**
 * One reusable bar chart for every dashboard chart. Single series, so no legend; the exact values are in the
 * tooltip and in a visually hidden table, so the chart is never the only way to read the numbers.
 */
export default function BarChartCard({ title, unit, data, direction = 'vertical' }: BarChartCardProps) {
  const horizontal = direction === 'horizontal'
  const height = horizontal ? Math.max(200, data.length * 44 + 30) : 240

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm" aria-label={title}>
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid stroke={GRID} vertical={horizontal} horizontal={!horizontal} />
            {horizontal ? (
              <>
                <XAxis type="number" allowDecimals={false} tick={{ fill: TICK, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="label" width={96} tick={{ fill: TICK, fontSize: 13 }} axisLine={false} tickLine={false} />
              </>
            ) : (
              <>
                <XAxis dataKey="label" tick={<WrappedTick />} interval={0} height={44} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: TICK, fontSize: 12 }} axisLine={false} tickLine={false} width={28} />
              </>
            )}
            <Tooltip
              cursor={{ fill: '#f1f5f9' }}
              formatter={(value) => [`${value} ${unit}`, '']}
              separator=""
              contentStyle={{ borderRadius: 8, border: '1px solid #e6e8ef', boxShadow: 'none' }}
            />
            <Bar dataKey="value" maxBarSize={36} radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}>
              {data.map((datum) => (
                <Cell key={datum.label} fill={datum.color ?? BAR_COLOR} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th>Category</th>
            <th>Number of {unit}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((datum) => (
            <tr key={datum.label}>
              <td>{datum.label}</td>
              <td>{datum.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
