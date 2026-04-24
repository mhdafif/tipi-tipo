import { Header } from './components/Header'
import { TypingArena } from './components/TypingArena'
import { ResultsScreen } from './components/ResultsScreen'
import { Footer } from './components/Footer'
import useApp from './useApp'

export default function App() {
  const {
    view,
    mode,
    duration,
    isPaused,
    setIsPaused,
    testResult,
    words,
    engine,
    wpm,
    accuracy,
    timeDisplay,
    handleRetry,
    handleNew,
    handleModeChange,
    handleDurationChange,
  } = useApp()

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 hud-grid flex flex-col">
      <Header
        mode={mode}
        duration={duration}
        onModeChange={handleModeChange}
        onDurationChange={handleDurationChange}
        disabled={engine.phase === 'running'}
        phase={engine.phase}
        isPaused={isPaused}
      />
      <main className="flex-1 flex flex-col justify-center py-8">
        {view === 'typing' ? (
          <TypingArena
            words={words}
            wordStates={engine.wordStates}
            currentInput={engine.currentInput}
            currentIndex={engine.currentIndex}
            lockedInputs={engine.lockedInputs}
            isPaused={isPaused}
            setIsPaused={setIsPaused}
            handleKeyDown={engine.handleKeyDown}
            onTabReset={handleRetry}
            onNew={handleNew}
            phase={engine.phase}
            wpm={wpm}
            accuracy={accuracy}
            timeDisplay={timeDisplay}
            mode={mode}
          />
        ) : (
          testResult && (
            <ResultsScreen
              result={testResult}
              onRetry={handleRetry}
              onNew={handleNew}
            />
          )
        )}
      </main>
      <Footer />
    </div>
  )
}
