import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Mic, Search, Square, Volume2, X } from 'lucide-react';
import { FORMULA_READING, GLOSSARY, UI_STRINGS, type GlossaryEntry } from '../data/lessonData';
import { normalizeIpa } from '../utils/ipa';
import { stripAccents } from '../utils/math';
import { MathFormula } from './RichText';
import {
  isSpeechRecognitionSupported,
  speakText,
  startSpeechCheck,
  stopSpeaking,
  type SpeechCheckResult,
} from '../utils/speech';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: 'all' | GlossaryEntry['cat']; label: string }> = [
  { id: 'all', label: 'All (23)' },
  { id: 'circle', label: 'Circle' },
  { id: 'line', label: 'Line' },
  { id: 'models', label: 'Models' },
  { id: 'tasks', label: 'Tasks' },
];

const QUICK_PHRASES = [
  'Find the center and radius.',
  'Write the equation of the circle.',
  'This is not the equation of a circle.',
  'Find the tangent line at this point.',
  'The tangent is perpendicular to the radius.',
];

interface PracticeRowProps {
  id: string;
  targetText: string;
  rate: number;
  activeSpeakId: string | null;
  setActiveSpeakId: (id: string | null) => void;
  activeMicId: string | null;
  setActiveMicId: (id: string | null) => void;
  speechSupported: boolean;
  micRef: React.MutableRefObject<{ stop: () => void } | null>;
}

const SpeechPracticeButtons: React.FC<PracticeRowProps> = ({
  id,
  targetText,
  rate,
  activeSpeakId,
  setActiveSpeakId,
  activeMicId,
  setActiveMicId,
  speechSupported,
  micRef,
}) => {
  const [result, setResult] = useState<SpeechCheckResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isSpeaking = activeSpeakId === id;
  const isListening = activeMicId === id;

  const handleListen = () => {
    if (isSpeaking) {
      stopSpeaking();
      setActiveSpeakId(null);
      return;
    }
    micRef.current?.stop();
    setActiveMicId(null);
    setActiveSpeakId(id);
    speakText(targetText, {
      rate,
      onEnd: () => setActiveSpeakId(null),
      onError: () => setActiveSpeakId(null),
    });
  };

  const handleCheck = () => {
    if (!speechSupported) return;
    if (isListening) {
      micRef.current?.stop();
      setActiveMicId(null);
      return;
    }
    setErrorMsg(null);
    stopSpeaking();
    setActiveSpeakId(null);
    setActiveMicId(id);
    const ctrl = startSpeechCheck(targetText, {
      onResult: (res) => {
        setResult(res);
      },
      onError: (code) => {
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setErrorMsg('Microphone permission was denied. Please allow mic access in your browser.');
        } else if (code === 'no-speech') {
          setErrorMsg('No speech detected. Please speak clearly and try again.');
        } else if (code === 'unsupported') {
          setErrorMsg(UI_STRINGS.speechUnsupported.en);
        } else {
          setErrorMsg('Could not capture speech. Please try again.');
        }
        setActiveMicId(null);
      },
      onEnd: () => {
        setActiveMicId(null);
      },
    });
    micRef.current = ctrl;
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleListen}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
            isSpeaking
              ? 'border-sky-400 bg-sky-50 text-sky-800 dark:border-sky-600 dark:bg-sky-950/60 dark:text-sky-200'
              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          {isSpeaking ? <Square className="h-4 w-4 fill-current" /> : <Volume2 className="h-4 w-4" />}
          <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
        </button>

        {speechSupported && (
          <button
            type="button"
            onClick={handleCheck}
            className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              isListening
                ? 'border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200'
                : 'border-sky-200 bg-sky-50/70 text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-900/60'
            }`}
          >
            {isListening ? <Square className="h-4 w-4 fill-current" /> : <Mic className="h-4 w-4" />}
            <span>{isListening ? 'Listening...' : 'Read to check'}</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          {errorMsg}
        </p>
      )}

      {result && (
        <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
              Match: {result.score}% {result.score >= 80 ? '· Great!' : ''}
            </span>
            <span
              className={`font-medium ${
                result.score >= 80
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {result.score >= 80 ? '✓ Great!' : 'Try again'}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 leading-relaxed">
            {result.words.map((w, idx) => (
              <span
                key={idx}
                className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-medium ${
                  w.matched
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                }`}
              >
                <span aria-hidden="true">{w.matched ? '✓' : '✗'}</span>
                <span>{w.word}</span>
              </span>
            ))}
          </div>
          <p className="text-slate-500 dark:text-slate-400 break-words" style={{ overflowWrap: 'anywhere' }}>
            You said: “{result.transcript || '...'}”
          </p>
        </div>
      )}
    </div>
  );
};

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | GlossaryEntry['cat']>('all');
  const [rate, setRate] = useState(1.0);
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);
  const [activeSpeakId, setActiveSpeakId] = useState<string | null>(null);
  const [activeMicId, setActiveMicId] = useState<string | null>(null);
  const micRef = useRef<{ stop: () => void } | null>(null);

  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    if (!open) {
      stopSpeaking();
      micRef.current?.stop();
      setActiveSpeakId(null);
      setActiveMicId(null);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = stripAccents(query.trim());
    return GLOSSARY.filter((entry) => {
      if (category !== 'all' && entry.cat !== category) return false;
      if (!q) return true;
      return (
        stripAccents(entry.term).includes(q) ||
        stripAccents(entry.vi).includes(q) ||
        stripAccents(entry.viRead).includes(q)
      );
    });
  }, [query, category]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Glossary"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-slate-50 shadow-2xl dark:bg-slate-950">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-slate-900 sm:px-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.glossary.en}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {GLOSSARY.length} key terms · IPA & speech practice
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              {[
                { label: '0.8×', val: 0.8 },
                { label: '1.0×', val: 1.0 },
              ].map((s) => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setRate(s.val)}
                  className={`rounded-md px-2 py-1 text-xs font-medium tabular-nums ${
                    rate === s.val
                      ? 'bg-white text-sky-700 shadow-xs dark:bg-slate-900 dark:text-sky-300'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close glossary"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body — single column vertical cards, zero horizontal scroll */}
        <div className="flex-1 space-y-6 overflow-y-auto overflow-x-hidden p-4 sm:p-5">
          {!speechSupported && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              {UI_STRINGS.speechUnsupported.en}
            </div>
          )}

          {/* Search & Category Filter */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search English or Vietnamese..."
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    category === c.id
                      ? 'bg-sky-700 text-white dark:bg-sky-600'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Term Cards (single column, strictly NO <table>) */}
          <section className="space-y-3">
            {filtered.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                No matching terms found.
              </p>
            ) : (
              filtered.map((entry) => {
                const isExpanded = expandedTerm === entry.term;
                return (
                  <article
                    key={entry.term}
                    className="w-full space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                    style={{ overflowWrap: 'anywhere' }}
                  >
                    {/* Line 1: English term (click to expand example) */}
                    <div>
                      <button
                        type="button"
                        onClick={() => setExpandedTerm(isExpanded ? null : entry.term)}
                        className="flex w-full items-center justify-between gap-2 text-left"
                      >
                        <div>
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            English term
                          </div>
                          <div className="text-lg font-bold text-slate-900 dark:text-slate-50">
                            {entry.term}
                          </div>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </span>
                      </button>
                    </div>

                    {/* Line 2: IPA */}
                    <div className="text-sm text-slate-800 dark:text-slate-200">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">IPA: </span>
                      <span className="ipa" lang="en-fonipa">
                        {normalizeIpa(entry.ipa)}
                      </span>
                    </div>

                    {/* Line 3: Vietnamese reading guide */}
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Cách đọc bồi: </span>
                      <span>{entry.viRead}</span>
                    </div>

                    {/* Line 4: Vietnamese meaning */}
                    <div className="text-sm text-slate-800 dark:text-slate-200">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Tiếng Việt: </span>
                      <span className="font-medium">{entry.vi}</span>
                    </div>

                    {/* Lines 5 & 6: Large Listen + Read to check buttons (>= 44px) */}
                    <SpeechPracticeButtons
                      id={`g-${entry.term}`}
                      targetText={entry.term}
                      rate={rate}
                      activeSpeakId={activeSpeakId}
                      setActiveSpeakId={setActiveSpeakId}
                      activeMicId={activeMicId}
                      setActiveMicId={setActiveMicId}
                      speechSupported={speechSupported}
                      micRef={micRef}
                    />

                    {/* Expandable Example */}
                    {isExpanded && (
                      <div className="space-y-2 rounded-lg border border-sky-200 bg-sky-50/60 p-3 dark:border-sky-900 dark:bg-sky-950/30">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {entry.example}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {entry.exampleVi}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const exId = `ex-${entry.term}`;
                            if (activeSpeakId === exId) {
                              stopSpeaking();
                              setActiveSpeakId(null);
                            } else {
                              setActiveSpeakId(exId);
                              speakText(entry.example, {
                                rate,
                                onEnd: () => setActiveSpeakId(null),
                                onError: () => setActiveSpeakId(null),
                              });
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-medium text-sky-800 hover:bg-sky-50 dark:border-sky-800 dark:bg-slate-900 dark:text-sky-300"
                        >
                          {activeSpeakId === `ex-${entry.term}` ? (
                            <Square className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                          <span>Listen to example</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>

          {/* Reading formulas aloud */}
          <section className="space-y-3 pt-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Reading formulas aloud
            </h3>
            {FORMULA_READING.map((item, idx) => (
              <article
                key={idx}
                className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                style={{ overflowWrap: 'anywhere' }}
              >
                <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                  <MathFormula tex={item.tex} display />
                </div>
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.say}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {item.vi}
                </div>
                <SpeechPracticeButtons
                  id={`fr-${idx}`}
                  targetText={item.say}
                  rate={rate}
                  activeSpeakId={activeSpeakId}
                  setActiveSpeakId={setActiveSpeakId}
                  activeMicId={activeMicId}
                  setActiveMicId={setActiveMicId}
                  speechSupported={speechSupported}
                  micRef={micRef}
                />
              </article>
            ))}
          </section>

          {/* Quick phrases */}
          <section className="space-y-3 pb-4 pt-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Quick phrases
            </h3>
            {QUICK_PHRASES.map((phrase, idx) => (
              <article
                key={idx}
                className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                style={{ overflowWrap: 'anywhere' }}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {phrase}
                </div>
                <SpeechPracticeButtons
                  id={`qp-${idx}`}
                  targetText={phrase}
                  rate={rate}
                  activeSpeakId={activeSpeakId}
                  setActiveSpeakId={setActiveSpeakId}
                  activeMicId={activeMicId}
                  setActiveMicId={setActiveMicId}
                  speechSupported={speechSupported}
                  micRef={micRef}
                />
              </article>
            ))}
          </section>
        </div>

        <div className="flex items-center justify-end border-t border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Done</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
