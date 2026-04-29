import { useEffect, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import type { HistoryEntry, BestScore } from '../hooks/useStorage'

interface StatsDrawerProps {
  isOpen: boolean
  onClose: () => void
  history: HistoryEntry[]
  best: BestScore | null
  muted: boolean
  onToggleMute: () => void
}

export function StatsDrawer({ isOpen, onClose, history, best, muted, onToggleMute }: StatsDrawerProps) {
  const [showHistory, setShowHistory] = useState(true)

  // Lock body scroll when open to prevent scrollbar-induced layout shift
  useEffect(() => {
    if (isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
      document.body.style.overflow = 'hidden'
      document.body.style.paddingRight = scrollbarWidth > 0 ? `${scrollbarWidth}px` : ''
    } else {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }
    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }
  }, [isOpen])

  // Close on Esc
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  // Chart data: last 5 results in chronological order
  const chartData = [...history].reverse().map((h, i) => ({
    name: `#${i + 1}`,
    wpm: h.wpm,
    acc: h.accuracy,
  }))

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 transition-opacity duration-300"
        style={{
          background: 'rgba(0,0,0,0.45)',
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
      />

      {/* Drawer panel */}
      <aside
        className="fixed top-0 right-0 h-full z-50 flex flex-col border-l border-zinc-800 bg-zinc-950"
        style={{
          width: 300,
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-orange-500">
            Stats
          </span>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 transition-colors font-mono text-lg leading-none cursor-pointer"
            aria-label="Close stats"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">

          {/* Personal Best */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">
              Personal Best
            </div>
            {best ? (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-bold text-orange-500 text-glow">
                    {best.wpm}
                  </span>
                  <span className="font-mono text-xs text-zinc-500">wpm</span>
                  <span className="font-mono text-sm text-zinc-400 ml-1">
                    {best.accuracy}%
                  </span>
                </div>
                <div className="font-mono text-[10px] text-zinc-600 mt-1 uppercase tracking-wider">
                  {best.mode} · {best.lang}
                </div>
              </div>
            ) : (
              <div className="font-mono text-xs text-zinc-600 italic">
                No tests completed yet.
              </div>
            )}
          </div>

          {/* Trend Chart */}
          {chartData.length >= 2 && (
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">
                Trend
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-3">
                <ResponsiveContainer width="100%" height={90}>
                  <LineChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 9, fill: '#52525b', fontFamily: 'monospace' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 9, fill: '#52525b', fontFamily: 'monospace' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#18181b',
                        border: '1px solid #27272a',
                        borderRadius: 6,
                        fontSize: 11,
                        fontFamily: 'monospace',
                        color: '#d4d4d8',
                      }}
                      itemStyle={{ color: '#d4d4d8' }}
                      labelStyle={{ color: '#71717a' }}
                    />
                    <Legend
                      iconType="plainline"
                      wrapperStyle={{ fontSize: 9, fontFamily: 'monospace', paddingTop: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="wpm"
                      stroke="#ea580c"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#ea580c', strokeWidth: 0 }}
                      activeDot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="acc"
                      stroke="#52525b"
                      strokeWidth={1.5}
                      strokeDasharray="4 2"
                      dot={{ r: 2, fill: '#52525b', strokeWidth: 0 }}
                      activeDot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* History section with toggle */}
          <div>
            <button
              onClick={() => setShowHistory(h => !h)}
              className="flex items-center justify-between w-full group cursor-pointer mb-3"
            >
              <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 group-hover:text-zinc-400 transition-colors">
                Recent Tests
              </div>
              <span className="font-mono text-[10px] text-zinc-700 group-hover:text-zinc-500 transition-colors">
                {showHistory ? '▲ hide' : '▼ show'}
              </span>
            </button>

            {showHistory && (
              <>
                {history.length === 0 ? (
                  <div className="font-mono text-xs text-zinc-600 italic">
                    No history yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {history.map((entry, i) => (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 bg-zinc-900 border border-zinc-800/60 rounded-lg px-3 py-2.5"
                      >
                        <span className="font-mono text-[10px] text-zinc-600 w-4 shrink-0">
                          {i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-mono text-sm font-bold text-zinc-200">
                              {entry.wpm}
                            </span>
                            <span className="font-mono text-[10px] text-zinc-500">wpm</span>
                            <span className="font-mono text-xs text-zinc-400">
                              {entry.accuracy}%
                            </span>
                          </div>
                          <div className="font-mono text-[10px] text-zinc-600 uppercase tracking-wider mt-0.5">
                            {entry.mode} · {entry.lang}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

        </div>
      </aside>
    </>
  )
}
