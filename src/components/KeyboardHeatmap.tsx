const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
]

// Row offsets to mimic staggered keyboard layout
const ROW_OFFSETS = [0, 16, 32]

function getKeyClass(count: number): string {
  if (count === 0) return 'bg-zinc-800 text-zinc-500'
  if (count <= 2) return 'bg-orange-950/70 text-orange-400'
  if (count <= 5) return 'bg-orange-900 text-orange-200'
  return 'bg-orange-600 text-white'
}

interface KeyboardHeatmapProps {
  keyErrors: Record<string, number>
}

export function KeyboardHeatmap({ keyErrors }: KeyboardHeatmapProps) {
  return (
    <div className="flex flex-col gap-1.5 select-none">
      {ROWS.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-1.5"
          style={{ marginLeft: ROW_OFFSETS[rowIdx] }}
        >
          {row.map((key) => {
            const count = keyErrors[key] ?? 0
            return (
              <div
                key={key}
                title={count > 0 ? `${count} error${count > 1 ? 's' : ''}` : undefined}
                className={`relative w-8 h-8 rounded flex items-center justify-center font-mono text-xs font-bold transition-colors ${getKeyClass(count)}`}
              >
                {key.toUpperCase()}
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-zinc-950 text-orange-400 font-mono text-[8px] flex items-center justify-center leading-none border border-zinc-800">
                    {count > 9 ? '9+' : count}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
