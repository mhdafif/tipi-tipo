// src/components/ModeSelector.jsx
// Props: mode, duration, onModeChange, onDurationChange, disabled (during active test)

const TIME_OPTIONS = [15, 30, 60]
const WORD_OPTIONS = [10, 25, 50, 100]

export function ModeSelector({ mode, duration, onModeChange, onDurationChange, disabled }) {
  const options = mode === 'time' ? TIME_OPTIONS : WORD_OPTIONS
  return (
    <div className="flex items-center gap-3 font-mono text-sm">
      {/* Mode toggle */}
      <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        {['time', 'words'].map(m => (
          <button
            key={m}
            onClick={() => !disabled && onModeChange(m)}
            className={`px-4 py-1.5 transition-colors ${
              mode === m
                ? 'bg-orange-600 text-white'
                : 'text-zinc-500 hover:text-zinc-300'
            } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            {m}
          </button>
        ))}
      </div>
      {/* Duration picker */}
      <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => !disabled && onDurationChange(opt)}
            className={`px-3 py-1.5 transition-colors ${
              duration === opt
                ? 'text-orange-500'
                : 'text-zinc-500 hover:text-zinc-300'
            } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  )
}
