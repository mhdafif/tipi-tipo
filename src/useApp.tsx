import { useState, useCallback, useEffect, useRef } from "react";
import { useTypingEngine, type TestResult } from "./hooks/useTypingEngine";
import { useTimer } from "./hooks/useTimer";
import { useStorage } from "./hooks/useStorage";
import { usePunctuation } from "./hooks/usePunctuation";
import { useSuddenDeath } from "./hooks/useSuddenDeath";
import { useSound } from "./hooks/useSound";
import { generateWords, type Language } from "./utils/generateWords";
import { calcStats } from "./utils/calcStats";
import type { VisualMode } from "./components/Header";

const TIME_WORD_BUFFER = 200;

type Mode = "time" | "words";
type View = "typing" | "results";

function visualModeToMode(vm: VisualMode): Mode {
  return vm === "words" ? "words" : "time";
}

const useApp = () => {
  /*======================== UseState ======================== */

  const [view, setView] = useState<View>("typing");
  const [visualMode, setVisualMode] = useState<VisualMode>("time");
  const mode: Mode = visualModeToMode(visualMode);
  const [duration, setDuration] = useState(30);
  const [isPaused, setIsPaused] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [lang, setLang] = useState<Language>("en");
  const [words, setWords] = useState<string[]>(() =>
    generateWords(TIME_WORD_BUFFER, "en"),
  );
  const [resetKey, setResetKey] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  /*======================== Sub-hooks ======================== */

  const { punct, nums, generateWithOptions } = usePunctuation();
  const { suddenDeath, toggleSuddenDeath } = useSuddenDeath();
  const { playClick, playError, playComplete, muted, toggleMute } = useSound();

  /*======================== Others ======================== */

  const elapsedRef = useRef(0);
  const getElapsed = useCallback(() => elapsedRef.current, []);

  /*======================== Queries ======================== */

  const { history, best, saveResult, caretStyle, setCaretStyle } = useStorage();

  const engine = useTypingEngine({
    words,
    mode,
    isPaused,
    getElapsed,
    duration,
    suddenDeath,
    onTestEnd: useCallback(
      (result: TestResult) => {
        setTestResult(result);
        setView("results");
        playComplete();
      },
      [playComplete],
    ),
    onCorrectChar: playClick,
    onWordError: playError,
  });

  const { elapsed, remaining } = useTimer({
    mode,
    duration,
    isRunning: engine.phase === "running",
    isPaused,
    onEnd: engine.endTest,
    resetKey,
  });

  const { wpm, accuracy } = calcStats(
    engine.correctChars,
    engine.totalTypedChars,
    elapsed || 1,
  );
  const timeDisplay = mode === "time" ? `${remaining}s` : `${elapsed}s`;

  /*======================== UseEffect ======================== */

  // Sync elapsed to ref
  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  // Record WPM snapshot each second
  useEffect(() => {
    if (engine.phase === "running" && !isPaused) {
      engine.recordWpmSnapshot();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed]);

  // Close stats drawer when test starts
  useEffect(() => {
    if (engine.phase === "running") setIsDrawerOpen(false);
  }, [engine.phase]);

  // Pause on window blur
  useEffect(() => {
    const handleBlur = () => {
      if (engine.phase === "running") setIsPaused(true);
    };
    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
  }, [engine.phase]);

  // Pause on mouse movement while running
  useEffect(() => {
    const handleMouseMove = () => {
      if (engine.phase === "running" && !isPaused) setIsPaused(true);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [engine.phase, isPaused]);

  // Save to storage when result arrives
  useEffect(() => {
    if (testResult) saveResult(testResult, lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testResult]);

  /*======================== Handler ======================== */

  const handleReset = useCallback(
    (newWords?: string[]) => {
      setIsPaused(false);
      setResetKey((k) => k + 1);
      engine.reset(newWords ?? words);
    },
    [engine, words],
  );

  const handleRetry = useCallback(() => {
    setView("typing");
    handleReset(words);
  }, [words, handleReset]);

  const handleNew = useCallback(() => {
    const count = mode === "time" ? TIME_WORD_BUFFER : duration;
    const newWords = generateWithOptions(count, lang);
    setWords(newWords);
    setView("typing");
    handleReset(newWords);
  }, [mode, duration, lang, generateWithOptions, handleReset]);

  const handleVisualModeChange = useCallback(
    (vm: VisualMode) => {
      setVisualMode(vm);
      const newMode = visualModeToMode(vm);
      const newDur = newMode === "time" ? 30 : 25;
      setDuration(newDur);
      const count = newMode === "time" ? TIME_WORD_BUFFER : newDur;
      // Map visual mode to punct/nums
      const opts = { punct: vm === "punct", nums: vm === "nums" };
      const newWords = generateWithOptions(count, lang, opts);
      setWords(newWords);
      setView("typing");
      setIsPaused(false);
      engine.reset(newWords);
    },
    [engine, lang, generateWithOptions],
  );

  const handleDurationChange = useCallback(
    (newDur: number) => {
      setDuration(newDur);
      const count = mode === "time" ? TIME_WORD_BUFFER : newDur;
      const newWords = generateWithOptions(count, lang);
      setWords(newWords);
      setView("typing");
      setIsPaused(false);
      engine.reset(newWords);
    },
    [mode, lang, engine, generateWithOptions],
  );

  const handleLangChange = useCallback(
    (newLang: Language) => {
      setLang(newLang);
      const count = mode === "time" ? TIME_WORD_BUFFER : duration;
      const newWords = generateWithOptions(count, newLang);
      setWords(newWords);
      setView("typing");
      setIsPaused(false);
      engine.reset(newWords);
    },
    [mode, duration, engine, generateWithOptions],
  );

  /*======================== Return ======================== */

  return {
    view,
    visualMode,
    mode,
    duration,
    lang,
    isPaused,
    testResult,
    words,
    engine,
    wpm,
    accuracy,
    timeDisplay,
    history,
    best,
    punct,
    nums,
    suddenDeath,
    muted,
    isDrawerOpen,
    caretStyle,
    setIsPaused,
    handleRetry,
    handleNew,
    handleVisualModeChange,
    handleDurationChange,
    handleLangChange,
    toggleSuddenDeath,
    setIsDrawerOpen,
    setCaretStyle,
    toggleMute,
  };
};

export default useApp;
