import { ModeSelector } from './ModeSelector'

interface HeaderProps {
  mode: string
  duration: number
  onModeChange: (mode: string) => void
  onDurationChange: (dur: number) => void
  disabled: boolean
  phase: string
  isPaused: boolean
}

export function Header({ mode, duration, onModeChange, onDurationChange, disabled, phase, isPaused }: HeaderProps) {
  const isTyping = phase === 'running' && !isPaused
  return (
    <header
      className="flex items-center justify-between px-8 py-5 border-b border-zinc-800/50 transition-opacity duration-500"
      style={{ opacity: isTyping ? 0 : 1, pointerEvents: isTyping ? 'none' : 'auto' }}
    >
      <div className="font-mono font-bold text-orange-600 text-xl tracking-tight text-glow">
        CYBERTYPE
      </div>
      <ModeSelector
        mode={mode}
        duration={duration}
        onModeChange={onModeChange}
        onDurationChange={onDurationChange}
        disabled={disabled}
      />
    </header>
  )
}
