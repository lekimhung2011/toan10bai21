import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  History,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { SGK_ITEMS, UI_STRINGS, type SgkItem } from '../../data/lessonData';
import { RichText } from '../RichText';
import { CopyButton } from '../CopyButton';
import { plainMathToLatex } from '../../utils/latex';

interface TutorMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: number;
}

interface TutorConversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  contextItemId?: string;
  messages: TutorMessage[];
}

interface TutorTabProps {
  lang: 'vi' | 'en';
  initialContextItem: SgkItem | null;
  onConsumeContext: () => void;
}

const STORAGE_KEY = 'toan10-b21-tutor-history-v1';

const SUGGESTION_CHIPS = {
  vi: [
    'Đọc tâm và bán kính thế nào?',
    'Khi nào phương trình là đường tròn?',
    'Cách viết đường tròn qua ba điểm',
    'Cách viết tiếp tuyến',
    'Giúp mình làm bài 7.18',
  ],
  en: [
    'How do I read the center and radius?',
    'When is an equation a circle?',
    'How to write a circle through three points',
    'How to write a tangent line',
    'Help me with Exercise 7.18',
  ],
};

const FORMULA_TOKENS = [
  { label: 'xⁿ', insert: '^{}' },
  { label: 'xₙ', insert: '_{}' },
  { label: 'a/b', insert: '\\dfrac{}{}' },
  { label: '√', insert: '\\sqrt{}' },
  { label: '→', insert: '\\overrightarrow{}' },
  { label: 'Δ', insert: '\\Delta' },
  { label: '∈', insert: '\\in ' },
  { label: '⊥', insert: '\\perp ' },
  { label: '±', insert: '\\pm ' },
  { label: '⇔', insert: '\\iff ' },
  { label: '⇒', insert: '\\Rightarrow ' },
  { label: 'π', insert: '\\pi' },
  { label: 'sin', insert: '\\sin ' },
  { label: 'cos', insert: '\\cos ' },
  { label: '| |', insert: '| |' },
  { label: '( )', insert: '()' },
];

function loadConversations(): TutorConversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveConversations(list: TutorConversation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function formatDateGroup(ts: number, lang: 'vi' | 'en'): string {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return lang === 'vi' ? 'Hôm nay' : 'Today';
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return lang === 'vi' ? 'Hôm qua' : 'Yesterday';
  return d.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US');
}

export const TutorTab: React.FC<TutorTabProps> = ({
  lang,
  initialContextItem,
  onConsumeContext,
}) => {
  const [conversations, setConversations] = useState<TutorConversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(() => loadConversations()[0]?.id ?? null);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPayload, setLastPayload] = useState<{ text: string; fullSol: boolean } | null>(null);
  const [showSidebarMobile, setShowSidebarMobile] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [showToolbar, setShowToolbar] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  // Jump in from TextbookTab "Hỏi gia sư"
  useEffect(() => {
    if (!initialContextItem) return;
    setSelectedItemId(initialContextItem.id);
    const id = `conv-${Date.now()}`;
    const newConv: TutorConversation = {
      id,
      title: initialContextItem.name[lang],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      contextItemId: initialContextItem.id,
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(id);
    setInput(
      lang === 'vi'
        ? `Giúp mình làm ${initialContextItem.name.vi} với!`
        : `Please help me solve ${initialContextItem.name.en}!`,
    );
    onConsumeContext();
  }, [initialContextItem, lang, onConsumeContext]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  const createNewChat = () => {
    setActiveId(null);
    setSelectedItemId('');
    setInput('');
    setErrorMsg(null);
    setShowSidebarMobile(false);
  };

  const insertToken = (token: string) => {
    const el = inputRef.current;
    if (!el) {
      setInput((prev) => prev + token);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = input.slice(0, start) + token + input.slice(end);
    setInput(next);
    setTimeout(() => {
      el.focus();
      const cursor = token.includes('{}') ? start + token.indexOf('{}') + 1 : start + token.length;
      el.setSelectionRange(cursor, cursor);
    }, 10);
  };

  const previewText = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return '';
    // Highlight conversion if user typed plain math like x^2 or sqrt(5) or >=
    const hasMath = /[\^_\\=<>]|sqrt\(/i.test(trimmed);
    if (!hasMath) return '';
    if (trimmed.includes('$')) return plainMathToLatex(trimmed);
    return `$${plainMathToLatex(trimmed)}$`;
  }, [input]);

  const sendMessage = async (rawText: string, requestFullSolution = false) => {
    const text = rawText.trim();
    if (!text || loading) return;

    setErrorMsg(null);
    setLastPayload({ text, fullSol: requestFullSolution });

    const now = Date.now();
    const userMsg: TutorMessage = {
      id: `m-${now}-u`,
      role: 'user',
      text,
      createdAt: now,
    };

    let targetId = activeId;
    let updatedHistory: TutorMessage[] = [];

    if (!targetId || !conversations.some((c) => c.id === targetId)) {
      targetId = `conv-${now}`;
      const newConv: TutorConversation = {
        id: targetId,
        title: text.slice(0, 46),
        createdAt: now,
        updatedAt: now,
        contextItemId: selectedItemId || undefined,
        messages: [userMsg],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(targetId);
      updatedHistory = [userMsg];
    } else {
      const existing = conversations.find((c) => c.id === targetId)!;
      updatedHistory = [...existing.messages, userMsg];
      setConversations((prev) =>
        prev
          .map((c) => (c.id === targetId ? { ...c, messages: updatedHistory, updatedAt: now } : c))
          .sort((a, b) => b.updatedAt - a.updatedAt),
      );
    }

    setInput('');
    setLoading(true);

    const ctxObj = SGK_ITEMS.find((it) => it.id === (activeConv?.contextItemId || selectedItemId));

    try {
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          requestFullSolution,
          messages: updatedHistory.map((m) => ({ role: m.role, text: m.text })),
          contextItem: ctxObj
            ? { name: ctxObj.name[lang], problem: ctxObj.problem[lang] }
            : undefined,
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.reply) {
        const msg =
          data?.code === 'QUOTA'
            ? lang === 'vi'
              ? 'Đã vượt hạn mức gọi AI. Vui lòng thử lại sau giây lát. Các tab bài học khác vẫn dùng bình thường.'
              : 'AI quota exceeded. Please try again in a moment. All other study tabs still work normally.'
            : data?.code === 'MISSING_KEY'
              ? lang === 'vi'
                ? 'Gia sư AI chưa được cấu hình khoá API trên máy chủ.'
                : 'AI Tutor API key is not configured on the server.'
              : lang === 'vi'
                ? 'Không kết nối được với Gia sư AI. Vui lòng thử lại.'
                : 'Could not reach the AI Tutor. Please try again.';
        setErrorMsg(msg);
        return;
      }

      const replyMsg: TutorMessage = {
        id: `m-${Date.now()}-a`,
        role: 'model',
        text: data.reply,
        createdAt: Date.now(),
      };
      const finalId = targetId;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === finalId
            ? { ...c, messages: [...c.messages, replyMsg], updatedAt: Date.now() }
            : c,
        ),
      );
    } catch {
      setErrorMsg(
        lang === 'vi'
          ? 'Mất kết nối mạng. Vui lòng kiểm tra và thử lại.'
          : 'Network error. Please check your connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportTxt = (conv: TutorConversation) => {
    const lines = [
      `${conv.title}`,
      `Date: ${new Date(conv.createdAt).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}`,
      '----------------------------------------',
      '',
      ...conv.messages.map((m) =>
        `[${m.role === 'user' ? (lang === 'vi' ? 'Học sinh' : 'Student') : 'AI Tutor'}]\n${m.text}\n`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${conv.title.replace(/[^\w\s-]/g, '').trim() || 'tutor-chat'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteConv = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const handleSaveRename = (id: string) => {
    const t = renameDraft.trim();
    if (t) {
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: t } : c)));
    }
    setRenamingId(null);
  };

  const groupedConvs = useMemo(() => {
    const groups: Array<{ label: string; items: TutorConversation[] }> = [];
    for (const c of conversations) {
      const label = formatDateGroup(c.updatedAt, lang);
      const found = groups.find((g) => g.label === label);
      if (found) found.items.push(c);
      else groups.push({ label, items: [c] });
    }
    return groups;
  }, [conversations, lang]);

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3.5 py-3 dark:border-slate-800">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {lang === 'vi' ? 'Lịch sử hội thoại' : 'Conversations'}
        </span>
        <button
          type="button"
          onClick={createNewChat}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-sky-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-sky-800 dark:bg-sky-600"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{lang === 'vi' ? 'Mới' : 'New'}</span>
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        {groupedConvs.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">
            {lang === 'vi' ? 'Chưa có cuộc trò chuyện nào.' : 'No saved conversations yet.'}
          </p>
        ) : (
          groupedConvs.map((grp) => (
            <div key={grp.label} className="space-y-1.5">
              <div className="px-2 text-[11px] font-medium text-slate-400">{grp.label}</div>
              {grp.items.map((c) => {
                const isAct = c.id === activeId;
                return (
                  <div
                    key={c.id}
                    className={`group rounded-lg border px-2.5 py-2 transition-colors ${
                      isAct
                        ? 'border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/50'
                        : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {renamingId === c.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename(c.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2 py-0.5 text-xs dark:border-slate-600 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRename(c.id)}
                          aria-label="Save name"
                          className="p-1 text-emerald-600"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveId(c.id);
                            setSelectedItemId(c.contextItemId || '');
                            setShowSidebarMobile(false);
                          }}
                          className="min-w-0 flex-1 truncate text-left text-xs font-medium text-slate-800 dark:text-slate-200"
                        >
                          {c.title}
                        </button>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(c.id);
                              setRenameDraft(c.title);
                            }}
                            aria-label="Rename"
                            className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteConv(c.id)}
                            aria-label="Delete"
                            className="rounded p-1 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {conversations.length > 0 && (
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          {confirmClearAll ? (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-rose-700 dark:text-rose-400">
                {lang === 'vi' ? 'Xoá tất cả?' : 'Clear all?'}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConversations([]);
                    setActiveId(null);
                    setConfirmClearAll(false);
                  }}
                  className="rounded bg-rose-600 px-2 py-1 font-medium text-white"
                >
                  {lang === 'vi' ? 'Xoá' : 'Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded border border-slate-300 px-2 py-1 text-slate-600 dark:border-slate-600 dark:text-slate-300"
                >
                  {lang === 'vi' ? 'Huỷ' : 'Cancel'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="w-full rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {lang === 'vi' ? 'Xoá tất cả lịch sử' : 'Delete all history'}
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden h-[calc(100vh-12rem)] min-h-[540px] overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile History Drawer */}
      {showSidebarMobile && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setShowSidebarMobile(false)} />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex justify-end px-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSidebarMobile(false)}
                aria-label="Close history"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{SidebarContent}</div>
          </aside>
        </div>
      )}

      {/* Main Chat Panel */}
      <section className="flex h-[calc(100vh-12rem)] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSidebarMobile(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
            >
              <History className="h-4 w-4" />
              <span>{lang === 'vi' ? 'Lịch sử' : 'History'}</span>
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-700 dark:text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                {UI_STRINGS.tab5[lang]}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              aria-label={lang === 'vi' ? 'Chọn bài SGK' : 'Attach SGK problem'}
              className="max-w-[180px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">{lang === 'vi' ? 'Gắn bài SGK...' : 'Attach SGK item...'}</option>
              {SGK_ITEMS.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.name[lang]} (tr.{it.page})
                </option>
              ))}
            </select>

            {activeConv && activeConv.messages.length > 0 && (
              <button
                type="button"
                onClick={() => handleExportTxt(activeConv)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                title={lang === 'vi' ? 'Xuất ra file .txt' : 'Export .txt'}
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">.txt</span>
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {!activeConv || activeConv.messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="space-y-1.5 max-w-md">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                  {lang === 'vi'
                    ? 'Hỏi gì về Bài 21: Đường tròn?'
                    : 'Ask anything about Lesson 21: Circles'}
                </h3>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {lang === 'vi'
                    ? 'Gia sư sẽ gợi mở từng bước theo phương pháp SGK Toán 10 KNTT, chỉ đưa lời giải đầy đủ khi em yêu cầu.'
                    : 'The tutor guides you step by step aligned with the Grade 10 textbook, giving full solutions when you ask.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTION_CHIPS[lang].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-700 dark:hover:bg-sky-950/60"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeConv.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm sm:max-w-[82%] ${
                      m.role === 'user'
                        ? 'bg-sky-700 text-white dark:bg-sky-600'
                        : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100'
                    }`}
                  >
                    <RichText text={m.text} />
                  </div>
                  <div className="mt-1 px-1">
                    <CopyButton
                      text={m.text}
                      label={lang === 'vi' ? 'Chép' : 'Copy'}
                      copiedLabel={lang === 'vi' ? 'Đã chép' : 'Copied'}
                      className="border-transparent bg-transparent px-1.5 py-0.5 text-[11px] text-slate-400 hover:bg-slate-100 dark:bg-transparent dark:hover:bg-slate-800"
                    />
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800">
                    {lang === 'vi' ? 'Gia sư đang soạn gợi ý...' : 'Tutor is typing...'}
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                  <span>{errorMsg}</span>
                  {lastPayload && (
                    <button
                      type="button"
                      onClick={() => sendMessage(lastPayload.text, lastPayload.fullSol)}
                      className="rounded-md bg-rose-700 px-2.5 py-1 font-medium text-white hover:bg-rose-800"
                    >
                      {UI_STRINGS.retry[lang]}
                    </button>
                  )}
                </div>
              )}

              <div ref={endRef} />
            </>
          )}
        </div>

        {/* Formula Composer & Input */}
        <div className="space-y-2 border-t border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/80">
          {activeConv && activeConv.messages.length > 0 && !loading && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  sendMessage(
                    lang === 'vi' ? 'Cho mình xem lời giải đầy đủ nhé.' : 'Please show me the full solution.',
                    true,
                  )
                }
                className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-300"
              >
                {lang === 'vi' ? 'Cho mình xem lời giải' : 'Show full solution'}
              </button>
              <button
                type="button"
                onClick={() => setShowToolbar((v) => !v)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {showToolbar ? (lang === 'vi' ? 'Ẩn ký hiệu' : 'Hide math keys') : '∑ LaTeX'}
              </button>
            </div>
          )}

          {(!activeConv || activeConv.messages.length === 0) && (
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setShowToolbar((v) => !v)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {showToolbar ? (lang === 'vi' ? 'Ẩn ký hiệu' : 'Hide math keys') : '∑ LaTeX'}
              </button>
            </div>
          )}

          {showToolbar && (
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
              {FORMULA_TOKENS.map((tk) => (
                <button
                  key={tk.label}
                  type="button"
                  onClick={() => insertToken(tk.insert)}
                  className="min-h-[34px] rounded-md border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {tk.label}
                </button>
              ))}
            </div>
          )}

          {previewText && (
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
              <RichText text={previewText} />
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-end gap-2"
          >
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={
                lang === 'vi'
                  ? 'Nhập câu hỏi (vd: tìm tâm của x^2+y^2-4x+2y=0)...'
                  : 'Type your question (e.g. find center of x^2+y^2-4x+2y=0)...'
              }
              className="min-h-[46px] flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={lang === 'vi' ? 'Gửi câu hỏi' : 'Send message'}
              className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white transition-colors hover:bg-sky-800 disabled:opacity-45 dark:bg-sky-600"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
