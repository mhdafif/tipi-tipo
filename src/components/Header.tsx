import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import type { Language } from "../utils/generateWords";
import type { CaretStyle } from "../hooks/useStorage";

export type VisualMode = "time" | "words" | "punct" | "nums";

// ─── Icons ────────────────────────────────────────────────────────────────────

function IconLang() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function IconCaret() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="8 6 2 12 8 18" />
      <line x1="22" y1="12" x2="2" y2="12" strokeOpacity="0.3" />
    </svg>
  );
}

function IconSound({ muted }: { muted: boolean }) {
  return muted ? (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  ) : (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  );
}

function IconConfig() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function IconInfo() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

// ─── Custom Duration Dialog ────────────────────────────────────────────────────

interface CustomDurationDialogProps {
  isWords: boolean;
  current: number;
  onConfirm: (val: number) => void;
  onClose: () => void;
}

function CustomDurationDialog({
  isWords,
  current,
  onConfirm,
  onClose,
}: CustomDurationDialogProps) {
  const [value, setValue] = useState(String(current));
  const inputRef = useRef<HTMLInputElement>(null);
  const min = 5;
  const max = isWords ? 500 : 300;
  const label = isWords ? "words" : "seconds";

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const commit = () => {
    const val = parseInt(value, 10);
    if (!isNaN(val) && val >= min && val <= max) onConfirm(val);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === "Enter") commit();
    if (e.key === "Escape") onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      data-modal="true"
      style={{ background: "rgba(0,0,0,0.7)" }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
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
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-orange-400 text-lg font-mono text-center outline-none focus:border-orange-600 transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-zinc-600 text-xs">{label}</span>
        </div>
        <div className="text-zinc-700 text-[10px] mb-5">
          {min}–{max} {label}
        </div>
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
  );
}

// ─── Config Drawer (slides down from top) ─────────────────────────────────────

const LANG_NAMES: Record<Language, string> = {
  en: "English",
  id: "Indonesian",
};
const VISUAL_MODES: VisualMode[] = ["time", "words", "punct", "nums"];
const MODE_DESC: Record<VisualMode, string> = {
  time: "Type as many words as possible within the time limit",
  words: "Type a fixed number of words as fast as possible",
  punct: "Time mode with punctuation mixed in",
  nums: "Time mode with numbers mixed in",
};
const TIME_OPTIONS = [15, 30, 60];
const WORD_OPTIONS = [10, 25, 50, 100];

interface ConfigDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  visualMode: VisualMode;
  duration: number;
  lang: Language;
  caretStyle: CaretStyle;
  suddenDeath: boolean;
  onVisualModeChange: (vm: VisualMode) => void;
  onDurationChange: (dur: number) => void;
  onLangChange: (lang: Language) => void;
  onCaretStyleChange: (s: CaretStyle) => void;
  onToggleSuddenDeath: () => void;
  disabled: boolean;
}

export function ConfigDrawer({
  isOpen,
  onClose,
  visualMode,
  duration,
  lang,
  caretStyle,
  suddenDeath,
  onVisualModeChange,
  onDurationChange,
  onLangChange,
  onCaretStyleChange,
  onToggleSuddenDeath,
  disabled,
}: ConfigDrawerProps) {
  const isWords = visualMode === "words";
  const options = isWords ? WORD_OPTIONS : TIME_OPTIONS;
  const isCustom = !options.includes(duration);
  const [customOpen, setCustomOpen] = useState(false);
  const [sdInfoOpen, setSdInfoOpen] = useState(false);

  // Close on Esc
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  const handleDurationChange = useCallback(
    (val: number) => {
      onDurationChange(val);
    },
    [onDurationChange],
  );

  const handleModeChange = useCallback(
    (vm: VisualMode) => {
      onVisualModeChange(vm);
    },
    [onVisualModeChange],
  );

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 transition-opacity duration-200"
        style={{
          background: "rgba(0,0,0,0.4)",
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
        }}
      />

      {/* Panel — slides down from top */}
      <div
        className="fixed left-0 right-0 top-0 z-50 flex justify-center"
        style={{
          transform: isOpen ? "translateY(0)" : "translateY(-100%)",
          transition: "transform 0.25s cubic-bezier(0.4,0,0.2,1)",
          pointerEvents: isOpen ? "auto" : "none",
        }}
      >
        <div className="w-full max-w-2xl bg-zinc-950 border-b border-x border-zinc-800 rounded-b-2xl shadow-2xl px-6 pt-4 pb-6 font-mono">
          {/* Mode tabs */}
          <div className="mb-5">
            <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-2">
              Mode
            </div>
            <div className="flex gap-2 flex-wrap">
              {VISUAL_MODES.map((vm) => (
                <button
                  key={vm}
                  onClick={() => handleModeChange(vm)}
                  disabled={disabled}
                  title={MODE_DESC[vm]}
                  className={`px-4 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                    visualMode === vm
                      ? "bg-orange-600 border-orange-600 text-white"
                      : "text-zinc-500 border-zinc-800 hover:text-zinc-300 hover:border-zinc-700"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {vm}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div className="mb-5">
            <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-2">
              {isWords ? "Words" : "Duration"}
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              {options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => handleDurationChange(opt)}
                  disabled={disabled}
                  className={`px-4 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                    duration === opt
                      ? "text-orange-500 border-orange-800 bg-orange-950/40"
                      : "text-zinc-500 border-zinc-800 hover:text-zinc-300 hover:border-zinc-700"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {opt}
                </button>
              ))}
              <button
                onClick={() => setCustomOpen(true)}
                disabled={disabled}
                className={`px-4 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                  isCustom
                    ? "text-orange-500 border-orange-800 bg-orange-950/40"
                    : "text-zinc-600 border-zinc-800 hover:text-zinc-400 hover:border-zinc-700"
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {isCustom ? `${duration} ✎` : "…"}
              </button>
            </div>
          </div>

          {/* Language */}
          <div className="mb-5">
            <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-2">
              Language
            </div>
            <div className="flex gap-2 flex-wrap">
              {(["en", "id"] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => onLangChange(l)}
                  disabled={disabled}
                  className={`px-4 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                    lang === l
                      ? "text-orange-500 border-orange-800 bg-orange-950/40"
                      : "text-zinc-500 border-zinc-800 hover:text-zinc-300 hover:border-zinc-700"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {LANG_NAMES[l]}
                </button>
              ))}
            </div>
          </div>

          {/* Caret style */}
          <div className="mb-5">
            <div className="text-[10px] uppercase tracking-widest text-zinc-600 mb-2">
              Caret
            </div>
            <div className="flex gap-2">
              {(["line", "underline"] as CaretStyle[]).map((s) => (
                <button
                  key={s}
                  onClick={() => onCaretStyleChange(s)}
                  className={`px-4 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                    caretStyle === s
                      ? "text-orange-500 border-orange-800 bg-orange-950/40"
                      : "text-zinc-500 border-zinc-800 hover:text-zinc-300 hover:border-zinc-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Sudden death */}
          <div className="flex items-center gap-3">
            <div className="text-[10px] uppercase tracking-widest text-zinc-600">
              Sudden Death
            </div>
            <button
              onClick={onToggleSuddenDeath}
              disabled={disabled}
              className={`px-3 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                suddenDeath
                  ? "text-red-400 border-red-800 bg-red-950/40"
                  : "text-zinc-600 border-zinc-800 hover:text-zinc-400"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {suddenDeath ? "on" : "off"}
            </button>
            {/* Info tooltip */}
            <div className="relative">
              <button
                onClick={() => setSdInfoOpen((o) => !o)}
                className="text-zinc-700 hover:text-zinc-400 transition-colors cursor-pointer"
              >
                <IconInfo />
              </button>
              {sdInfoOpen && (
                <div
                  className="absolute left-0 bottom-full mb-2 w-56 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-[11px] text-zinc-400 shadow-xl z-10"
                  onMouseLeave={() => setSdInfoOpen(false)}
                >
                  One mistake ends the test immediately. ☠
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {customOpen && (
        <CustomDurationDialog
          isWords={isWords}
          current={duration}
          onConfirm={(val) => {
            onDurationChange(val);
            setCustomOpen(false);
          }}
          onClose={() => setCustomOpen(false)}
        />
      )}
    </>
  );
}

// ─── Icon button ───────────────────────────────────────────────────────────────

function NavBtn({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
        active ? "text-orange-500" : "text-zinc-500 hover:text-zinc-200"
      }`}
    >
      {children}
    </button>
  );
}

// ─── Mode summary pill ─────────────────────────────────────────────────────────

function ModeSummary({
  visualMode,
  duration,
  onClick,
}: {
  visualMode: VisualMode;
  duration: number;
  onClick: () => void;
}) {
  const unit = visualMode === "words" ? "w" : "s";
  const label = `${visualMode} · ${duration}${unit}`;
  return (
    <button
      onClick={onClick}
      className="font-mono text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer px-3 py-1 rounded-lg border border-zinc-800 hover:border-zinc-700"
    >
      {label}
    </button>
  );
}

// ─── Header ────────────────────────────────────────────────────────────────────

interface HeaderProps {
  visualMode: VisualMode;
  duration: number;
  lang: Language;
  caretStyle: CaretStyle;
  suddenDeath: boolean;
  muted: boolean;
  phase: string;
  isPaused: boolean;
  disabled: boolean;
  onVisualModeChange: (vm: VisualMode) => void;
  onDurationChange: (dur: number) => void;
  onLangChange: (lang: Language) => void;
  onCaretStyleChange: (s: CaretStyle) => void;
  onToggleSuddenDeath: () => void;
  onToggleMute: () => void;
  onToggleStatsDrawer: () => void;
}

export function Header({
  visualMode,
  duration,
  lang,
  caretStyle,
  suddenDeath,
  muted,
  phase,
  isPaused,
  disabled,
  onVisualModeChange,
  onDurationChange,
  onLangChange,
  onCaretStyleChange,
  onToggleSuddenDeath,
  onToggleMute,
  onToggleStatsDrawer,
}: HeaderProps) {
  const [configOpen, setConfigOpen] = useState(false);
  const isTyping = phase === "running" && !isPaused;

  return (
    <>
      <header
        className="flex flex-col items-center px-8 py-4 gap-3 transition-opacity duration-500 fixed -translate-x-1/2 left-1/2 top-4 z-50 pointer-events-none"
        style={{
          opacity: isTyping ? 0 : 1,
          pointerEvents: isTyping ? "none" : "auto",
        }}
      >
        {/* Centered pill nav */}
        <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 shadow-lg">
          <span className="font-mono font-bold text-orange-600 text-sm tracking-tight text-glow mr-3 px-1">
            CYBERTYPE
          </span>

          <NavBtn
            onClick={() => setConfigOpen((o) => !o)}
            active={configOpen}
            title="Language"
          >
            <IconLang />
          </NavBtn>

          <NavBtn
            onClick={() =>
              onCaretStyleChange(caretStyle === "line" ? "underline" : "line")
            }
            title={`Caret: ${caretStyle}`}
          >
            <IconCaret />
          </NavBtn>

          <NavBtn
            onClick={onToggleMute}
            active={!muted}
            title={muted ? "Sound off" : "Sound on"}
          >
            <IconSound muted={muted} />
          </NavBtn>

          <NavBtn onClick={onToggleStatsDrawer} title="Stats">
            <IconConfig />
          </NavBtn>
        </div>

        {/* Mode summary — clickable to open config */}
        {phase !== "running" && (
          <ModeSummary
            visualMode={visualMode}
            duration={duration}
            onClick={() => setConfigOpen(true)}
          />
        )}
      </header>

      <ConfigDrawer
        isOpen={configOpen}
        onClose={() => setConfigOpen(false)}
        visualMode={visualMode}
        duration={duration}
        lang={lang}
        caretStyle={caretStyle}
        suddenDeath={suddenDeath}
        onVisualModeChange={onVisualModeChange}
        onDurationChange={onDurationChange}
        onLangChange={onLangChange}
        onCaretStyleChange={onCaretStyleChange}
        onToggleSuddenDeath={onToggleSuddenDeath}
        disabled={disabled}
      />
    </>
  );
}
