import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts'
import type { WpmSnapshot } from '../hooks/useTypingEngine'

interface CustomTooltipProps {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: number
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-zinc-900 border border-orange-600/40 rounded-lg px-3 py-2 font-mono text-xs">
      <div className="text-zinc-500">second {label}</div>
      <div className="text-orange-500 font-bold text-sm">{payload[0].value} wpm</div>
    </div>
  )
}

interface WpmLineChartProps {
  data: WpmSnapshot[]
}

export function WpmLineChart({ data }: WpmLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <defs>
          <linearGradient id="wpmGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="second"
          tick={{ fill: '#52525b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: '#52525b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
          axisLine={false}
          tickLine={false}
          width={36}
        />
        <Tooltip
          content={<CustomTooltip />}
          cursor={{ stroke: '#ea580c', strokeOpacity: 0.3, strokeDasharray: '4 4' }}
        />
        <Area
          type="monotone"
          dataKey="wpm"
          stroke="#f97316"
          strokeWidth={2}
          fill="url(#wpmGrad)"
          dot={false}
          activeDot={{ r: 5, fill: '#f97316', filter: 'drop-shadow(0 0 6px #f97316)' }}
          strokeLinecap="round"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
