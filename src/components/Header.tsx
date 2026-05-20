import { useCallback, useEffect, useRef, useState } from "react";

import { createPortal } from "react-dom";

import { Drawer } from "vaul";

import type { CaretStyle } from "../hooks/useStorage";
import type { Language } from "../utils/generateWords";

export type VisualMode = "time" | "words" | "punct" | "nums" | "quotes";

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
      <div className="w-72 rounded-xl border border-zinc-700 bg-zinc-900 p-6 font-mono shadow-2xl">
        <div className="mb-4 text-xs tracking-widest text-zinc-500 uppercase">
          custom {label}
        </div>
        <div className="mb-1 flex items-center gap-3">
          <input
            ref={inputRef}
            type="number"
            value={value}
            min={min}
            max={max}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 [appearance:textfield] rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-center font-mono text-lg text-orange-400 transition-colors outline-none focus:border-orange-600 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="text-xs text-zinc-600">{label}</span>
        </div>
        <div className="mb-5 text-[10px] text-zinc-700">
          {min}–{max} {label}
        </div>
        <div className="flex gap-2">
          <button
            onClick={commit}
            className="flex-1 cursor-pointer rounded-lg bg-orange-600 py-2 text-xs text-white transition-colors hover:bg-orange-500"
          >
            confirm
          </button>
          <button
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-lg bg-zinc-800 py-2 text-xs text-zinc-400 transition-colors hover:bg-zinc-700"
          >
            cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─── Config Drawer (slides down from top) ─────────────────────────────────────

const LANG_NAMES: Record<Language, string> = {
  en: "English",
  id: "Indonesian",
};
const VISUAL_MODES: VisualMode[] = ["time", "words", "punct", "nums", "quotes"];
const MODE_DESC: Record<VisualMode, string> = {
  time: "Type as many words as possible within the time limit",
  words: "Type a fixed number of words as fast as possible",
  punct: "Time mode with punctuation mixed in",
  nums: "Time mode with numbers mixed in",
  quotes: "Type a real quote — no timer, ends when complete",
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
  const isQuotes = visualMode === "quotes";
  const options = isWords ? WORD_OPTIONS : TIME_OPTIONS;
  const isCustom = !options.includes(duration);
  const [customOpen, setCustomOpen] = useState(false);
  const [sdInfoOpen, setSdInfoOpen] = useState(false);

  const handleDurationChange = useCallback(
    (val: number) => {
      onDurationChange(val);
    },
    [onDurationChange]
  );

  const handleModeChange = useCallback(
    (vm: VisualMode) => {
      onVisualModeChange(vm);
    },
    [onVisualModeChange]
  );

  return (
    <>
      <Drawer.Root
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        direction="top"
      >
        <Drawer.Portal>
          <Drawer.Overlay
            className="fixed inset-0 z-40"
            style={{ background: "rgba(0,0,0,0.4)" }}
          />
          <Drawer.Content
            className="fixed top-0 right-0 left-0 z-50 flex justify-center outline-none"
            aria-label="Config drawer"
          >
            <div className="w-full max-w-2xl rounded-b-2xl border-x border-b border-zinc-800 bg-zinc-950 px-6 pt-4 pb-6 font-mono shadow-2xl">
              {/* Mode tabs */}
              <div className="mb-5">
                <div className="mb-2 text-[10px] tracking-widest text-zinc-600 uppercase">
                  Mode
                </div>
                <div className="flex flex-wrap gap-2">
                  {VISUAL_MODES.map((vm) => (
                    <button
                      key={vm}
                      onClick={() => handleModeChange(vm)}
                      disabled={disabled}
                      title={MODE_DESC[vm]}
                      className={`cursor-pointer rounded-lg border px-4 py-1.5 text-xs transition-colors ${
                        visualMode === vm
                          ? "border-orange-600 bg-orange-600 text-white"
                          : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      {vm}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration — hidden in quotes mode */}
              {!isQuotes && (
                <div className="mb-5">
                  <div className="mb-2 text-[10px] tracking-widest text-zinc-600 uppercase">
                    {isWords ? "Words" : "Duration"}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleDurationChange(opt)}
                        disabled={disabled}
                        className={`cursor-pointer rounded-lg border px-4 py-1.5 text-xs transition-colors ${
                          duration === opt
                            ? "border-orange-800 bg-orange-950/40 text-orange-500"
                            : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                        } disabled:cursor-not-allowed disabled:opacity-40`}
                      >
                        {opt}
                      </button>
                    ))}
                    <button
                      onClick={() => setCustomOpen(true)}
                      disabled={disabled}
                      className={`cursor-pointer rounded-lg border px-4 py-1.5 text-xs transition-colors ${
                        isCustom
                          ? "border-orange-800 bg-orange-950/40 text-orange-500"
                          : "border-zinc-800 text-zinc-600 hover:border-zinc-700 hover:text-zinc-400"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      {isCustom ? `${duration} ✎` : "…"}
                    </button>
                  </div>
                </div>
              )}

              {/* Language */}
              <div className="mb-5">
                <div className="mb-2 text-[10px] tracking-widest text-zinc-600 uppercase">
                  Language
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["en", "id"] as Language[]).map((l) => (
                    <button
                      key={l}
                      onClick={() => onLangChange(l)}
                      disabled={disabled}
                      className={`cursor-pointer rounded-lg border px-4 py-1.5 text-xs transition-colors ${
                        lang === l
                          ? "border-orange-800 bg-orange-950/40 text-orange-500"
                          : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      {LANG_NAMES[l]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Caret style */}
              <div className="mb-5">
                <div className="mb-2 text-[10px] tracking-widest text-zinc-600 uppercase">
                  Caret
                </div>
                <div className="flex gap-2">
                  {(["line", "underline"] as CaretStyle[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => onCaretStyleChange(s)}
                      className={`cursor-pointer rounded-lg border px-4 py-1.5 text-xs transition-colors ${
                        caretStyle === s
                          ? "border-orange-800 bg-orange-950/40 text-orange-500"
                          : "border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sudden death */}
              <div className="flex items-center gap-3">
                <div className="text-[10px] tracking-widest text-zinc-600 uppercase">
                  Sudden Death
                </div>
                <button
                  onClick={onToggleSuddenDeath}
                  disabled={disabled}
                  className={`cursor-pointer rounded-lg border px-3 py-1 text-xs transition-colors ${
                    suddenDeath
                      ? "border-red-800 bg-red-950/40 text-red-400"
                      : "border-zinc-800 text-zinc-600 hover:text-zinc-400"
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {suddenDeath ? "on" : "off"}
                </button>
                {/* Info tooltip */}
                <div className="relative">
                  <button
                    onClick={() => setSdInfoOpen((o) => !o)}
                    className="cursor-pointer text-zinc-700 transition-colors hover:text-zinc-400"
                  >
                    <IconInfo />
                  </button>
                  {sdInfoOpen && (
                    <div
                      className="absolute bottom-full left-0 z-10 mb-2 w-56 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-[11px] text-zinc-400 shadow-xl"
                      onMouseLeave={() => setSdInfoOpen(false)}
                    >
                      One mistake ends the test immediately. ☠
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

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
      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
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
  const label =
    visualMode === "quotes" ? "quotes" : `${visualMode} · ${duration}${unit}`;
  return (
    <button
      onClick={onClick}
      className="cursor-pointer rounded-lg border border-zinc-800 px-3 py-1 font-mono text-xs text-zinc-500 transition-colors hover:border-zinc-700 hover:text-zinc-300"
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
        className="pointer-events-none fixed top-4 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-3 px-8 py-4 transition-opacity duration-500"
        style={{
          opacity: isTyping ? 0 : 1,
          pointerEvents: isTyping ? "none" : "auto",
        }}
      >
        {/* Centered pill nav */}
        <div className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 shadow-lg">
          <span className="text-glow mr-3 px-1 font-mono text-sm font-bold tracking-tight text-orange-600">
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
