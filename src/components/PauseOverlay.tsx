interface PauseOverlayProps {
  onResume: () => void
}

export function PauseOverlay({ onResume }: PauseOverlayProps) {
  return (
    <div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center cursor-pointer"
      onClick={onResume}
    >
      <div className="font-mono text-orange-500 text-lg font-bold tracking-widest uppercase text-glow">
        paused
      </div>
      <div className="font-mono text-zinc-600 text-xs mt-2">
        click or press any key to resume
      </div>
    </div>
  )
}
