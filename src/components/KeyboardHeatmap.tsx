// 4 rows matching MacBook keyboard layout
// Each entry: [primary (typed key), shift-label shown small on top]
const ROWS: [string, string][][] = [
  // Number row
  [
    ['1','!'], ['2','@'], ['3','#'], ['4','$'], ['5','%'],
    ['6','^'], ['7','&'], ['8','*'], ['9','('], ['0',')'],
  ],
  // QWERTY row
  [
    ['q',''], ['w',''], ['e',''], ['r',''], ['t',''],
    ['y',''], ['u',''], ['i',''], ['o',''], ['p',''],
  ],
  // ASDF row
  [
    ['a',''], ['s',''], ['d',''], ['f',''], ['g',''],
    ['h',''], ['j',''], ['k',''], ['l',''], [';',':'],
  ],
  // ZXCV row
  [
    ['z',''], ['x',''], ['c',''], ['v',''], ['b',''],
    ['n',''], ['m',''], [',','<'], ['.','>'], ['/','?'],
  ],
]

// MacBook-style stagger offsets per row (px)
const ROW_OFFSETS = [0, 14, 21, 28]

function getHeatStyle(count: number): { bg: string; text: string; glow: string } {
  if (count === 0) return { bg: '#27272a', text: '#71717a', glow: 'none' }
  if (count <= 2)  return { bg: '#431407', text: '#fb923c', glow: 'none' }
  if (count <= 5)  return { bg: '#7c2d12', text: '#fdba74', glow: '0 0 6px rgba(234,88,12,0.4)' }
  return { bg: '#ea580c', text: '#ffffff', glow: '0 0 10px rgba(234,88,12,0.7)' }
}

interface KeyTileProps {
  primary: string
  shift: string
  count: number
}

function KeyTile({ primary, shift, count }: KeyTileProps) {
  const { bg, text, glow } = getHeatStyle(count)
  const label = primary === ';' ? ';' : primary.toUpperCase()

  return (
    <div
      title={count > 0 ? `"${primary}" — ${count} error${count !== 1 ? 's' : ''}` : primary}
      style={{
        width: 36,
        height: 36,
        background: bg,
        color: text,
        boxShadow: `inset 0 -2px 0 rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04), ${glow}`,
        transition: 'background 0.2s, box-shadow 0.2s',
      }}
      className="relative flex-shrink-0 rounded-lg flex flex-col items-center justify-center select-none cursor-default"
    >
      {/* Shift symbol — shown only if non-empty */}
      {shift && (
        <span
          className="font-mono leading-none"
          style={{ fontSize: 7, color: count > 0 ? 'rgba(255,255,255,0.5)' : '#3f3f46', marginBottom: 1 }}
        >
          {shift}
        </span>
      )}
      {/* Primary key label */}
      <span
        className="font-mono font-bold leading-none"
        style={{ fontSize: shift ? 11 : 12 }}
      >
        {label}
      </span>
      {/* Error badge */}
      {count > 0 && (
        <span
          className="absolute -top-1 -right-1 flex items-center justify-center rounded-full font-mono leading-none"
          style={{
            width: 14, height: 14, fontSize: 8,
            background: '#09090b',
            color: count >= 6 ? '#fff' : '#fb923c',
            border: '1px solid #3f3f46',
          }}
        >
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
  return (
    <div
      className="inline-flex flex-col gap-1.5 p-3 rounded-xl mx-auto"
      style={{ background: '#18181b', border: '1px solid #27272a' }}
    >
      {ROWS.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className="flex gap-1.5"
          style={{ marginLeft: ROW_OFFSETS[rowIdx] }}
        >
          {row.map(([primary, shift]) => (
            <KeyTile
              key={primary}
              primary={primary}
              shift={shift}
              count={keyErrors[primary] ?? 0}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
