import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { ResultsScreen } from "./components/ResultsScreen";
import { StatsDrawer } from "./components/StatsDrawer";
import { TypingArena } from "./components/TypingArena";
import useApp from "./useApp";

export default function App() {
  const {
    view,
    visualMode,
    mode,
    duration,
    lang,
    isPaused,
    setIsPaused,
    testResult,
    words,
    quoteAuthor,
    engine,
    wpm,
    accuracy,
    timeDisplay,
    history,
    best,
    suddenDeath,
    handleRetry,
    handleNew,
    handleVisualModeChange,
    handleDurationChange,
    handleLangChange,
    toggleSuddenDeath,
    isDrawerOpen,
    setIsDrawerOpen,
    caretStyle,
    setCaretStyle,
    muted,
    toggleMute,
  } = useApp();

  return (
    <div className="hud-grid flex min-h-screen flex-col bg-zinc-950 text-zinc-300">
      <Header
        visualMode={visualMode}
        duration={duration}
        lang={lang}
        caretStyle={caretStyle}
        onVisualModeChange={handleVisualModeChange}
        onDurationChange={handleDurationChange}
        onLangChange={handleLangChange}
        onCaretStyleChange={setCaretStyle}
        disabled={engine.phase === "running"}
        phase={engine.phase}
        isPaused={isPaused}
        onToggleStatsDrawer={() => setIsDrawerOpen((o) => !o)}
        suddenDeath={suddenDeath}
        onToggleSuddenDeath={toggleSuddenDeath}
        muted={muted}
        onToggleMute={toggleMute}
      />
      <main className="flex flex-1 flex-col justify-center">
        {view === "typing" ? (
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
            caretStyle={caretStyle}
            quoteAuthor={quoteAuthor}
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
        muted={muted}
        onToggleMute={toggleMute}
      />
    </div>
  );
}
