import { useEffect } from 'react'
import type { HistoryEntry, BestScore } from '../hooks/useStorage'

interface StatsDrawerProps {
  isOpen: boolean
  onClose: () => void
  history: HistoryEntry[]
  best: BestScore | null
}

export function StatsDrawer({ isOpen, onClose, history, best }: StatsDrawerProps) {
  // Close on Esc
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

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
          width: 280,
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

          {/* History */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-600 mb-3">
              Recent Tests
            </div>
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
          </div>
        </div>
      </aside>
    </>
  )
}
