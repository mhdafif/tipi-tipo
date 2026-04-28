import { Header } from './components/Header'
import { TypingArena } from './components/TypingArena'
import { ResultsScreen } from './components/ResultsScreen'
import { StatsDrawer } from './components/StatsDrawer'
import { Footer } from './components/Footer'
import useApp from './useApp'

export default function App() {
  const {
    view,
    mode,
    duration,
    lang,
    isPaused,
    setIsPaused,
    testResult,
    words,
    engine,
    wpm,
    accuracy,
    timeDisplay,
    history,
    best,
    handleRetry,
    handleNew,
    handleModeChange,
    handleDurationChange,
    handleLangChange,
    isDrawerOpen,
    setIsDrawerOpen,
  } = useApp()

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 hud-grid flex flex-col">
      <Header
        mode={mode}
        duration={duration}
        lang={lang}
        onModeChange={handleModeChange}
        onDurationChange={handleDurationChange}
        onLangChange={handleLangChange}
        disabled={engine.phase === 'running'}
        phase={engine.phase}
        isPaused={isPaused}
        onToggleDrawer={() => setIsDrawerOpen(o => !o)}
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
              history={history}
              best={best}
              onRetry={handleRetry}
              onNew={handleNew}
            />
          )
        )}
      </main>
      <Footer />
      <StatsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        history={history}
        best={best}
      />
    </div>
  )
}
