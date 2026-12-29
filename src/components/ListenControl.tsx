import React, { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { richTextToSpeechLines, speakSequence, stopSpeaking } from '../utils/speech';

interface ListenBarProps {
  text: string;
  label: string;
  stopLabel?: string;
  overrideSpeech?: string;
  onActiveLineChange?: (index: number | null) => void;
  className?: string;
}

const RATES = [0.8, 1, 1.2];

/**
 * English-only audio reading bar with rate control (0.8x / 1x / 1.2x),
 * line-by-line progress indicator, and automatic LaTeX-to-speech conversion.
 */
export const ListenBar: React.FC<ListenBarProps> = ({
  text,
  label,
  stopLabel = 'Stop',
  overrideSpeech,
  onActiveLineChange,
  className = '',
}) => {
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [lineIdx, setLineIdx] = useState<number | null>(null);
  const [totalLines, setTotalLines] = useState(0);
  const handleRef = useRef<{ cancel: () => void } | null>(null);

  useEffect(() => {
    return () => {
      handleRef.current?.cancel();
    };
  }, []);

  const handleToggle = () => {
    if (playing) {
      handleRef.current?.cancel();
      stopSpeaking();
      setPlaying(false);
      setLineIdx(null);
      onActiveLineChange?.(null);
      return;
    }

    const lines = overrideSpeech ? [overrideSpeech] : richTextToSpeechLines(text);
    if (lines.length === 0) return;
    setTotalLines(lines.length);
    setPlaying(true);

    handleRef.current = speakSequence(lines, {
      rate,
      onLineChange: (idx) => {
        setLineIdx(idx);
        onActiveLineChange?.(idx);
      },
      onEnd: () => {
        setPlaying(false);
        setLineIdx(null);
        onActiveLineChange?.(null);
      },
    });
  };

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
          playing
            ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
        }`}
        aria-label={playing ? stopLabel : label}
      >
        {playing ? <Square className="h-3.5 w-3.5 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
        <span>{playing ? stopLabel : label}</span>
      </button>

      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
        {RATES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRate(r)}
            className={`rounded-md px-2 py-1 text-[11px] font-medium tabular-nums transition-colors ${
              rate === r
                ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-900 dark:text-sky-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
            aria-label={`Speed ${r}x`}
          >
            {r}×
          </button>
        ))}
      </div>

      {playing && lineIdx !== null && totalLines > 1 && (
        <span className="text-xs font-medium tabular-nums text-sky-700 dark:text-sky-400">
          {lineIdx + 1}/{totalLines}
        </span>
      )}
    </div>
  );
};
