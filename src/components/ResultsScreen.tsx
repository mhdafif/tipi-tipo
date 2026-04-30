import { WpmLineChart } from './WpmLineChart'
import { KeyboardHeatmap } from './KeyboardHeatmap'
import type { TestResult } from '../hooks/useTypingEngine'
import type { HistoryEntry, BestScore } from '../hooks/useStorage'

interface StatCardProps {
  label: string
  value: string | number
  valueClass?: string
}

function StatCard({ label, value, valueClass = 'text-zinc-200' }: StatCardProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <div className="font-mono text-xs text-zinc-600 uppercase tracking-widest mb-1">{label}</div>
      <div className={`font-mono text-2xl font-bold ${valueClass}`}>{value}</div>
    </div>
  )
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

interface ResultsScreenProps {
  result: TestResult
  history: HistoryEntry[]
  best: BestScore | null
  onRetry: () => void
  onNew: () => void
}

export function ResultsScreen({ result, history, best, onRetry, onNew }: ResultsScreenProps) {
  const { wpm, rawWpm, accuracy, consistency, errors, duration, wpmHistory, mode, terminated, keyErrors } = result
  const isNewBest = best?.wpm === wpm && best?.timestamp >= Date.now() - 3000

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-10">
      {/* Terminated banner */}
      {terminated && (
        <div className="mb-6 px-4 py-3 rounded-lg border border-red-800 bg-red-950/30 font-mono text-sm text-red-400 uppercase tracking-widest">
          ☠ terminated — sudden death
        </div>
      )}

      {/* Primary WPM */}
      <div className="mb-8 flex items-end gap-4">
        <div>
          <div className="font-mono text-xs text-orange-600 uppercase tracking-widest mb-1">wpm</div>
          <div className="font-mono text-7xl font-bold text-orange-500 text-glow leading-none">{wpm}</div>
        </div>
        {isNewBest && (
          <div className="mb-2 font-mono text-xs text-orange-400 uppercase tracking-widest animate-pulse">
            new best!
          </div>
        )}
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
        <StatCard label="accuracy" value={`${accuracy}%`} />
        <StatCard label="consistency" value={`${consistency}%`} valueClass="text-blue-400" />
        <StatCard label="errors" value={errors} valueClass="text-red-400" />
        <StatCard label="raw wpm" value={rawWpm} />
        <StatCard label={mode === 'time' ? 'duration' : 'time'} value={`${duration}s`} />
      </div>

      {/* WPM Chart */}
      {wpmHistory.length > 1 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-8">
          <div className="font-mono text-xs text-zinc-600 uppercase tracking-widest mb-3">wpm over time</div>
          <WpmLineChart data={wpmHistory} history={history} />
        </div>
      )}

      {/* Keyboard Heatmap */}
      {Object.keys(keyErrors).length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-8 flex flex-col items-center">
          <div className="font-mono text-xs text-zinc-600 uppercase tracking-widest mb-4 self-start">key errors</div>
          <KeyboardHeatmap keyErrors={keyErrors} />
        </div>
      )}

      {/* Best + History */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        {/* Best score */}
        {best && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
            <div className="font-mono text-xs text-orange-600 uppercase tracking-widest mb-3">personal best</div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold text-orange-500">{best.wpm}</span>
              <span className="font-mono text-xs text-zinc-600">wpm</span>
              <span className="font-mono text-xs text-zinc-700 ml-auto">{best.accuracy}% acc</span>
            </div>
            <div className="font-mono text-xs text-zinc-700 mt-1">{best.mode} · {best.lang.toUpperCase()} · {formatDate(best.timestamp)}</div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
            <div className="font-mono text-xs text-zinc-600 uppercase tracking-widest mb-3">recent</div>
            <div className="flex flex-col gap-1.5">
              {history.map(h => (
                <div key={h.id} className="flex items-center font-mono text-xs">
                  <span className="text-zinc-300 w-10 tabular-nums">{h.wpm}</span>
                  <span className="text-zinc-600 mr-3">wpm</span>
                  <span className="text-zinc-700 w-10 tabular-nums">{h.accuracy}%</span>
                  <span className="text-zinc-800 ml-auto">{formatDate(h.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={onRetry}
          className="font-mono text-sm px-6 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-lg transition-colors"
        >
          retry same
        </button>
        <button
          onClick={onNew}
          className="font-mono text-sm px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors border border-zinc-700"
        >
          new test
        </button>
      </div>
    </div>
  )
}
