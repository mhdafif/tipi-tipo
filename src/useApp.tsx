import { useCallback, useEffect, useRef, useState } from "react";

import type { VisualMode } from "./components/Header";
import { usePunctuation } from "./hooks/usePunctuation";
import { useSound } from "./hooks/useSound";
import { useStorage } from "./hooks/useStorage";
import { useSuddenDeath } from "./hooks/useSuddenDeath";
import { useTimer } from "./hooks/useTimer";
import { type TestResult, useTypingEngine } from "./hooks/useTypingEngine";
import { calcStats } from "./utils/calcStats";
import { type Language, generateWords } from "./utils/generateWords";
import { getRandomQuote, quoteToWords } from "./utils/quotes";

const TIME_WORD_BUFFER = 200;

type Mode = "time" | "words";
type View = "typing" | "results";

function visualModeToMode(vm: VisualMode): Mode {
  return vm === "words" || vm === "quotes" ? "words" : "time";
}

function generateWordsForMode(
  vm: VisualMode,
  duration: number,
  lang: Language,
  generateWithOptions: (
    count: number,
    lang: Language,
    opts?: { punct?: boolean; nums?: boolean }
  ) => string[]
): { words: string[]; quoteAuthor?: string } {
  if (vm === "quotes") {
    const quote = getRandomQuote(lang);
    return { words: quoteToWords(quote), quoteAuthor: `— ${quote.author}` };
  }
  const count = vm === "words" ? duration : TIME_WORD_BUFFER;
  const opts = { punct: vm === "punct", nums: vm === "nums" };
  return { words: generateWithOptions(count, lang, opts) };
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
    generateWords(TIME_WORD_BUFFER, "en")
  );
  const [quoteAuthor, setQuoteAuthor] = useState<string | undefined>(undefined);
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
      [playComplete]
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
    elapsed || 1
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
    [engine, words]
  );

  const handleRetry = useCallback(() => {
    setView("typing");
    handleReset(words);
  }, [words, handleReset]);

  const handleNew = useCallback(() => {
    const { words: newWords, quoteAuthor: qa } = generateWordsForMode(
      visualMode,
      duration,
      lang,
      generateWithOptions
    );
    setWords(newWords);
    setQuoteAuthor(qa);
    setView("typing");
    handleReset(newWords);
  }, [visualMode, duration, lang, generateWithOptions, handleReset]);

  const handleVisualModeChange = useCallback(
    (vm: VisualMode) => {
      setVisualMode(vm);
      const newDur = vm === "words" ? 25 : 30;
      if (vm !== "quotes") setDuration(newDur);
      const { words: newWords, quoteAuthor: qa } = generateWordsForMode(
        vm,
        vm === "words" ? newDur : duration,
        lang,
        generateWithOptions
      );
      setWords(newWords);
      setQuoteAuthor(qa);
      setView("typing");
      setIsPaused(false);
      engine.reset(newWords);
    },
    [engine, lang, duration, generateWithOptions]
  );

  const handleDurationChange = useCallback(
    (newDur: number) => {
      setDuration(newDur);
      const { words: newWords, quoteAuthor: qa } = generateWordsForMode(
        visualMode,
        newDur,
        lang,
        generateWithOptions
      );
      setWords(newWords);
      setQuoteAuthor(qa);
      setView("typing");
      setIsPaused(false);
      engine.reset(newWords);
    },
    [visualMode, lang, engine, generateWithOptions]
  );

  const handleLangChange = useCallback(
    (newLang: Language) => {
      setLang(newLang);
      const { words: newWords, quoteAuthor: qa } = generateWordsForMode(
        visualMode,
        duration,
        newLang,
        generateWithOptions
      );
      setWords(newWords);
      setQuoteAuthor(qa);
      setView("typing");
      setIsPaused(false);
      engine.reset(newWords);
    },
    [visualMode, duration, engine, generateWithOptions]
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
    quoteAuthor,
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
