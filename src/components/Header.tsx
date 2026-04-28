import { ModeSelector } from './ModeSelector'
import type { Language } from '../utils/generateWords'

interface HeaderProps {
  mode: string
  duration: number
  lang: Language
  onModeChange: (mode: string) => void
  onDurationChange: (dur: number) => void
  onLangChange: (lang: Language) => void
  disabled: boolean
  phase: string
  isPaused: boolean
  onToggleDrawer: () => void
}

export function Header({ mode, duration, lang, onModeChange, onDurationChange, onLangChange, disabled, phase, isPaused, onToggleDrawer }: HeaderProps) {
  const isTyping = phase === 'running' && !isPaused
  return (
    <header
      className="flex items-center justify-between px-8 py-5 border-b border-zinc-800/50 transition-opacity duration-500"
      style={{ opacity: isTyping ? 0 : 1, pointerEvents: isTyping ? 'none' : 'auto' }}
    >
      <div className="font-mono font-bold text-orange-600 text-xl tracking-tight text-glow">
        CYBERTYPE
      </div>
      <div className="flex items-center gap-4">
        <div className="flex bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden font-mono text-sm">
          {(['en', 'id'] as Language[]).map(l => (
            <button
              key={l}
              onClick={() => !disabled && onLangChange(l)}
              className={`px-3 py-1.5 transition-colors uppercase tracking-widest text-xs ${
                lang === l ? 'text-orange-500' : 'text-zinc-500 hover:text-zinc-300'
              } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <ModeSelector
          mode={mode}
          duration={duration}
          onModeChange={onModeChange}
          onDurationChange={onDurationChange}
          disabled={disabled}
        />
        <button
          onClick={onToggleDrawer}
          className="font-mono text-zinc-500 hover:text-orange-500 transition-colors text-xs uppercase tracking-widest cursor-pointer px-2 py-1"
          aria-label="Toggle stats drawer"
        >
          stats
        </button>
      </div>
    </header>
  )
}
