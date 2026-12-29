import React, { useEffect, useState } from 'react';
import { BookMarked, Languages, Moon, Sun } from 'lucide-react';
import { LESSON_META, UI_STRINGS, type SgkItem } from './data/lessonData';
import { FormulaDrawer } from './components/FormulaDrawer';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { TheoryTab } from './components/tabs/TheoryTab';
import { LabTab } from './components/tabs/LabTab';
import { TextbookTab } from './components/tabs/TextbookTab';
import { PracticeTab } from './components/tabs/PracticeTab';
import { TutorTab } from './components/tabs/TutorTab';
import type { CanvasPreset } from './components/TheoryCanvases';

type TabId = 'tab1' | 'tab2' | 'tab3' | 'tab4' | 'tab5';

const LANG_KEY = 'toan10-b21-lang';
const THEME_KEY = 'toan10-b21-theme';
const FONT_KEY = 'toan10-b21-font';
const UNDERSTOOD_KEY = 'toan10-b21-understood';

const TABS: TabId[] = ['tab1', 'tab2', 'tab3', 'tab4', 'tab5'];

export default function App() {
  const [lang, setLang] = useState<'vi' | 'en'>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [fontScale, setFontScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(FONT_KEY));
      return saved >= 14 && saved <= 20 ? saved : 16;
    } catch {
      return 16;
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('tab1');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [canvasPreset, setCanvasPreset] = useState<CanvasPreset | null>(null);
  const [tutorContextItem, setTutorContextItem] = useState<SgkItem | null>(null);

  const [understoodIds, setUnderstoodIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(UNDERSTOOD_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
    if (lang === 'vi') setGlossaryOpen(false);
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_KEY, String(fontScale));
    } catch {
      // ignore
    }
    document.documentElement.style.fontSize = `${fontScale}px`;
  }, [fontScale]);

  useEffect(() => {
    try {
      localStorage.setItem(UNDERSTOOD_KEY, JSON.stringify(understoodIds));
    } catch {
      // ignore
    }
  }, [understoodIds]);

  const handleToggleUnderstood = (id: string) => {
    setUnderstoodIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleTryCanvas = (sectionId: string, itemId: string) => {
    setCanvasPreset({ sectionId, itemId, stamp: Date.now() });
    setActiveTab('tab1');
  };

  const handleAskTutor = (item: SgkItem) => {
    setTutorContextItem(item);
    setActiveTab('tab5');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6">
          {/* Brand Title */}
          <h1 className="min-w-0 truncate text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-base">
            {LESSON_META.title[lang]}
          </h1>

          {/* Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* VI | EN Toggle */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 whitespace-nowrap"
              aria-label="Toggle language Vietnamese / English"
            >
              <span className={lang === 'vi' ? 'text-sky-700 dark:text-sky-400' : 'text-slate-400'}>VI</span>
              <span className="text-slate-300 dark:text-slate-600">|</span>
              <span className={lang === 'en' ? 'text-sky-700 dark:text-sky-400' : 'text-slate-400'}>EN</span>
            </button>

            {/* Formula Sheet Drawer Trigger */}
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap"
              aria-label={UI_STRINGS.formulaSheet[lang]}
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{UI_STRINGS.formulaSheet[lang]}</span>
            </button>

            {/* Glossary Trigger (English mode ONLY) */}
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 text-xs font-medium text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300 whitespace-nowrap"
                aria-label={UI_STRINGS.glossary.en}
              >
                <Languages className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{UI_STRINGS.glossary.en}</span>
              </button>
            )}

            {/* Font size A- / A+ */}
            <div className="hidden items-center rounded-lg border border-slate-200 bg-white p-0.5 sm:inline-flex dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(14, s - 1))}
                aria-label={lang === 'vi' ? 'Giảm cỡ chữ' : 'Decrease font size'}
                className="rounded px-1.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(20, s + 1))}
                aria-label={lang === 'vi' ? 'Tăng cỡ chữ' : 'Increase font size'}
                className="rounded px-1.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                A+
              </button>
            </div>

            {/* Dark / Light Toggle */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Light mode' : 'Dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* 5 Main Navigation Tabs */}
        <nav
          aria-label="Lesson sections"
          className="border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="no-scrollbar mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 py-1.5 sm:px-6">
            {TABS.map((tabId) => {
              const isActive = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    isActive
                      ? 'bg-sky-700 text-white dark:bg-sky-600'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50'
                  }`}
                >
                  {UI_STRINGS[tabId][lang]}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-7">
        {activeTab === 'tab1' && (
          <TheoryTab
            lang={lang}
            canvasPreset={canvasPreset}
            onOpenFormulas={() => setFormulaOpen(true)}
          />
        )}
        {activeTab === 'tab2' && <LabTab lang={lang} />}
        {activeTab === 'tab3' && (
          <TextbookTab
            lang={lang}
            understoodIds={understoodIds}
            onToggleUnderstood={handleToggleUnderstood}
            onTryCanvas={handleTryCanvas}
            onAskTutor={handleAskTutor}
          />
        )}
        {activeTab === 'tab4' && <PracticeTab lang={lang} />}
        {activeTab === 'tab5' && (
          <TutorTab
            lang={lang}
            initialContextItem={tutorContextItem}
            onConsumeContext={() => setTutorContextItem(null)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="no-print border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        {LESSON_META.book[lang]}
      </footer>

      {/* Formula Sheet Slide-over Drawer */}
      <FormulaDrawer open={formulaOpen} onClose={() => setFormulaOpen(false)} lang={lang} />

      {/* Glossary Drawer (EN mode only) */}
      {lang === 'en' && (
        <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      )}
    </div>
  );
}
