import { useCallback, useState } from "react";

import type { TestResult } from "./useTypingEngine";

export type CaretStyle = "line" | "underline";

export interface HistoryEntry {
  id: number;
  wpm: number;
  accuracy: number;
  errors: number;
  duration: number;
  mode: string;
  lang: string;
  timestamp: number;
}

export interface BestScore {
  wpm: number;
  accuracy: number;
  mode: string;
  lang: string;
  timestamp: number;
}

const HISTORY_KEY = "cybertype_history";
const BEST_KEY = "cybertype_best";
const CARET_KEY = "cybertype_caret";
const MAX_HISTORY = 5;

function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function loadBest(): BestScore | null {
  try {
    const raw = localStorage.getItem(BEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadCaretStyle(): CaretStyle {
  const raw = localStorage.getItem(CARET_KEY);
  if (raw === "underline") return raw;
  return "line";
}

export function useStorage() {
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [best, setBest] = useState<BestScore | null>(loadBest);
  const [caretStyle, setCaretStyleState] = useState<CaretStyle>(loadCaretStyle);

  const saveResult = useCallback((result: TestResult, lang: string) => {
    const entry: HistoryEntry = {
      id: Date.now(),
      wpm: result.wpm,
      accuracy: result.accuracy,
      errors: result.errors,
      duration: result.duration,
      mode: result.mode,
      lang,
      timestamp: Date.now(),
    };

    // Update history — keep newest 5, drop oldest if over limit
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      return next;
    });

    // Update best if this WPM is higher
    setBest((prev) => {
      if (!prev || result.wpm > prev.wpm) {
        const newBest: BestScore = {
          wpm: result.wpm,
          accuracy: result.accuracy,
          mode: result.mode,
          lang,
          timestamp: Date.now(),
        };
        localStorage.setItem(BEST_KEY, JSON.stringify(newBest));
        return newBest;
      }
      return prev;
    });
  }, []);

  const setCaretStyle = useCallback((style: CaretStyle) => {
    localStorage.setItem(CARET_KEY, style);
    setCaretStyleState(style);
  }, []);

  return { history, best, saveResult, caretStyle, setCaretStyle };
}
