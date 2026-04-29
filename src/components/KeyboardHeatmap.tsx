// Standard QWERTY letter rows
const LETTER_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
]
const LETTER_ROW_OFFSETS = [0, 16, 32]

// Number row (top row of keyboard)
const NUMBER_ROW = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

// Punct chars used in the app's punct mode
const PUNCT_KEYS = [',', '.', '!', '?', ';', ':']

// Display label for punct keys
const PUNCT_LABEL: Record<string, string> = {
  ',': ',', '.': '.', '!': '!', '?': '?', ';': ';', ':': ':',
}

function getKeyClass(count: number): string {
  if (count === 0) return 'bg-zinc-800 text-zinc-500'
  if (count <= 2) return 'bg-orange-950/70 text-orange-400'
  if (count <= 5) return 'bg-orange-900 text-orange-200'
  return 'bg-orange-600 text-white'
}

interface KeyTileProps {
  label: string
  count: number
  wide?: boolean
}

function KeyTile({ label, count, wide }: KeyTileProps) {
  return (
    <div
      title={count > 0 ? `${count} error${count > 1 ? 's' : ''}` : undefined}
      className={`relative flex items-center justify-center font-mono text-xs font-bold rounded transition-colors ${wide ? 'w-10 h-8' : 'w-8 h-8'} ${getKeyClass(count)}`}
    >
      {label}
      {count > 0 && (
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-zinc-950 text-orange-400 font-mono text-[8px] flex items-center justify-center leading-none border border-zinc-800">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </div>
  )
}

interface KeyboardHeatmapProps {
  keyErrors: Record<string, number>
}

export function KeyboardHeatmap({ keyErrors }: KeyboardHeatmapProps) {
  const hasNumberErrors = NUMBER_ROW.some(k => (keyErrors[k] ?? 0) > 0)
  const hasPunctErrors = PUNCT_KEYS.some(k => (keyErrors[k] ?? 0) > 0)

  // Also show number/punct rows if there are errors on those keys even without
  // explicit mode — user could always mistype them in quotes
  const showNumbers = hasNumberErrors
  const showPunct = hasPunctErrors

  return (
    <div className="flex flex-col gap-1.5 select-none">
      {/* Number row — only shown if any digit was mistyped */}
      {showNumbers && (
        <div className="flex gap-1.5">
          {NUMBER_ROW.map(k => (
            <KeyTile key={k} label={k} count={keyErrors[k] ?? 0} />
          ))}
        </div>
      )}

      {/* Letter rows */}
      {LETTER_ROWS.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-1.5"
          style={{ marginLeft: LETTER_ROW_OFFSETS[rowIdx] }}
        >
          {row.map(k => (
            <KeyTile key={k} label={k.toUpperCase()} count={keyErrors[k] ?? 0} />
          ))}
        </div>
      ))}

      {/* Punct row — only shown if any punct key was mistyped */}
      {showPunct && (
        <div className="flex gap-1.5 mt-0.5" style={{ marginLeft: 48 }}>
          {PUNCT_KEYS.map(k => (
            <KeyTile key={k} label={PUNCT_LABEL[k]} count={keyErrors[k] ?? 0} wide />
          ))}
        </div>
      )}
    </div>
  )
}
