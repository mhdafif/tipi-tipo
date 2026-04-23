// src/components/LiveStats.jsx
// Props: wpm, accuracy, timeDisplay, mode, isPaused

export function LiveStats({ wpm, accuracy, timeDisplay, mode, isPaused }) {
  return (
    <div className={`flex items-center gap-8 px-2 pb-3 font-mono text-sm transition-opacity ${
      isPaused ? 'opacity-20' : 'opacity-100'
    }`}>
      <div>
        <span className="text-zinc-600 text-xs uppercase tracking-widest mr-2">wpm</span>
        <span className="text-orange-500 font-bold">{wpm}</span>
      </div>
      <div>
        <span className="text-zinc-600 text-xs uppercase tracking-widest mr-2">acc</span>
        <span className="text-zinc-300">{accuracy}%</span>
      </div>
      <div>
        <span className="text-zinc-600 text-xs uppercase tracking-widest mr-2">
          {mode === 'time' ? 'time' : 'elapsed'}
        </span>
        <span className="text-zinc-400">{timeDisplay}</span>
      </div>
    </div>
  )
}
