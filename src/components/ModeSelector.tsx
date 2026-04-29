import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'

export type VisualMode = 'time' | 'words' | 'punct' | 'nums'

interface ModeSelectorProps {
  visualMode: VisualMode
  duration: number
  onVisualModeChange: (vm: VisualMode) => void
  onDurationChange: (dur: number) => void
  disabled: boolean
  suddenDeath: boolean
  onToggleSuddenDeath: () => void
}

const TIME_OPTIONS = [15, 30, 60]
const WORD_OPTIONS = [10, 25, 50, 100]

function ToggleChip({
  label,
  active,
  onClick,
  disabled,
  danger,
}: {
  label: string
  active: boolean
  onClick: () => void
  disabled: boolean
  danger?: boolean
}) {
  const activeClass = danger
    ? 'text-red-400 border-red-800 bg-red-950/40'
    : 'text-orange-500 border-orange-800 bg-orange-950/40'
  return (
    <button
      onClick={() => !disabled && onClick()}
      className={`px-2.5 py-1 font-mono text-xs rounded border transition-colors ${
        active
          ? activeClass
          : 'text-zinc-600 border-zinc-800 hover:text-zinc-400'
      } ${disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
    >
      {label}
    </button>
  )
}

interface CustomDurationDialogProps {
  isWords: boolean
  current: number
  onConfirm: (val: number) => void
  onClose: () => void
}

function CustomDurationDialog({ isWords, current, onConfirm, onClose }: CustomDurationDialogProps) {
  const [value, setValue] = useState(String(current))
  const inputRef = useRef<HTMLInputElement>(null)
  const min = 5
  const max = isWords ? 500 : 300
  const label = isWords ? 'words' : 'seconds'

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const commit = () => {
    const val = parseInt(value, 10)
    if (!isNaN(val) && val >= min && val <= max) {
      onConfirm(val)
    }
    onClose()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === 'Enter') commit()
    if (e.key === 'Escape') onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      data-modal="true"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 w-72 shadow-2xl font-mono">
        <div className="text-xs uppercase tracking-widest text-zinc-500 mb-4">
          custom {label}
        </div>
        <div className="flex items-center gap-3 mb-1">
          <input
            ref={inputRef}
            type="number"
            value={value}
            min={min}
            max={max}
            onChange={e => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-orange-400 text-lg font-mono text-center outline-none focus:border-orange-600 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-zinc-600 text-xs">{label}</span>
        </div>
        <div className="text-zinc-700 text-[10px] mb-5">{min}–{max} {label}</div>
        <div className="flex gap-2">
          <button
            onClick={commit}
            className="flex-1 py-2 bg-orange-600 hover:bg-orange-500 text-white text-xs rounded-lg transition-colors cursor-pointer"
          >
            confirm
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-xs rounded-lg transition-colors cursor-pointer"
          >
            cancel
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

const VISUAL_MODES: VisualMode[] = ['time', 'words', 'punct', 'nums']

export function ModeSelector({
  visualMode,
  duration,
  onVisualModeChange,
  onDurationChange,
  disabled,
  suddenDeath,
  onToggleSuddenDeath,
}: ModeSelectorProps) {
  const isWords = visualMode === 'words'
  const options = isWords ? WORD_OPTIONS : TIME_OPTIONS
  const isCustom = !options.includes(duration)

  const [dialogOpen, setDialogOpen] = useState(false)

  const openCustom = () => {
    if (disabled) return
    setDialogOpen(true)
  }

  return (
    <div className="flex items-center gap-3 font-mono text-sm flex-wrap">
      {/* Mode tabs: time / words / punct / nums */}
      <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
        {VISUAL_MODES.map(vm => (
          <button
            key={vm}
            onClick={() => !disabled && onVisualModeChange(vm)}
            className={`px-4 py-1.5 transition-colors text-xs ${
              visualMode === vm ? 'bg-orange-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
            } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            {vm}
          </button>
        ))}
      </div>

      {/* Duration options */}
      <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden items-center">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => !disabled && onDurationChange(opt)}
            className={`px-3 py-1.5 transition-colors ${
              duration === opt ? 'text-orange-500' : 'text-zinc-500 hover:text-zinc-300'
            } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            {opt}
          </button>
        ))}

        {/* Custom duration … button */}
        <div className="border-l border-zinc-800">
          <button
            onClick={openCustom}
            className={`px-3 py-1.5 transition-colors ${
              isCustom ? 'text-orange-500' : 'text-zinc-600 hover:text-zinc-400'
            } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} text-xs`}
            title="custom duration"
          >
            {isCustom ? duration : '…'}
          </button>
        </div>
      </div>

      {/* Sudden death toggle */}
      <div className="flex items-center gap-1.5">
        <ToggleChip label="☠ death" active={suddenDeath} onClick={onToggleSuddenDeath} disabled={disabled} danger />
      </div>

      {/* Custom duration dialog */}
      {dialogOpen && (
        <CustomDurationDialog
          isWords={isWords}
          current={duration}
          onConfirm={val => { onDurationChange(val); setDialogOpen(false) }}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </div>
  )
}
