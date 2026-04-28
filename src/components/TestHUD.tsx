// src/components/TestHUD.tsx

interface LiveStatsProps {
  wpm: number
  accuracy: number
  timeDisplay: string
  mode: string
  isPaused: boolean
  visible: boolean
}

export function LiveStats({ wpm, accuracy, timeDisplay, mode, isPaused, visible }: LiveStatsProps) {
  return (
    <div className={`absolute -top-9 left-0 flex items-center gap-8 px-1 font-mono text-sm transition-opacity duration-200 ${
      visible ? (isPaused ? 'opacity-20' : 'opacity-100') : 'opacity-0 pointer-events-none'
    }`}>
      <div className="flex items-center">
        <span className="text-zinc-600 text-xs uppercase tracking-widest mr-2">wpm</span>
        <span className="text-orange-500 font-bold inline-block w-10 text-right tabular-nums">{wpm}</span>
      </div>
      <div className="flex items-center">
        <span className="text-zinc-600 text-xs uppercase tracking-widest mr-2">acc</span>
        <span className="text-zinc-300 inline-block w-10 text-right tabular-nums">{accuracy}%</span>
      </div>
      <div className="flex items-center">
        <span className="text-zinc-600 text-xs uppercase tracking-widest mr-2">
          {mode === 'time' ? 'time' : 'elapsed'}
        </span>
        <span className="text-zinc-400 inline-block w-10 text-right tabular-nums">{timeDisplay}</span>
      </div>
    </div>
  )
}
