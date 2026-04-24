import { WpmLineChart } from './WpmLineChart'
import type { TestResult } from '../hooks/useTypingEngine'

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

interface ResultsScreenProps {
  result: TestResult
  onRetry: () => void
  onNew: () => void
}

export function ResultsScreen({ result, onRetry, onNew }: ResultsScreenProps) {
  const { wpm, rawWpm, accuracy, errors, duration, wpmHistory, mode } = result

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="font-mono text-xs text-orange-600 uppercase tracking-widest mb-1">wpm</div>
        <div className="font-mono text-7xl font-bold text-orange-500 text-glow leading-none">{wpm}</div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard label="accuracy" value={`${accuracy}%`} />
        <StatCard label="errors" value={errors} valueClass="text-red-400" />
        <StatCard label="raw wpm" value={rawWpm} />
        <StatCard label={mode === 'time' ? 'duration' : 'time'} value={`${duration}s`} />
      </div>

      {wpmHistory.length > 1 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-8">
          <div className="font-mono text-xs text-zinc-600 uppercase tracking-widest mb-3">wpm over time</div>
          <WpmLineChart data={wpmHistory} />
        </div>
      )}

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
