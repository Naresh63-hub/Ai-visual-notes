import React, { useState, useMemo } from 'react';
import { Sparkles, ArrowRight, FileText, Layers, Plus, Trash2, Zap } from 'lucide-react';

type InputMode = 'quick' | 'syllabus' | 'pages';

interface PageBuilderRow {
  topics: string;
  note: string;
}

interface HeroPromptInputProps {
  onGenerate: (prompt: string, pageCount: number) => void;
  isLoading: boolean;
}

const QUICK_TOPICS = [
  'Binary Search Algorithm',
  'DBMS Architecture & Types',
  'OSI 7-Layer Model',
  'SQL Joins',
  'TCP 3-Way Handshake',
  "Newton's Laws of Motion",
];

export const HeroPromptInput: React.FC<HeroPromptInputProps> = ({
  onGenerate,
  isLoading,
}) => {
  const [mode, setMode] = useState<InputMode>('quick');

  // Mode 1: Quick Topic
  const [prompt, setPrompt] = useState('');
  const [selectedPageOption, setSelectedPageOption] = useState<'1' | '2' | '3' | '4' | 'custom'>('2');
  const [customPageCount, setCustomPageCount] = useState<number>(5);

  // Mode 2: Paste Syllabus
  const [syllabusSubject, setSyllabusSubject] = useState('');
  const [syllabusText, setSyllabusText] = useState('');

  // Mode 3: Page-by-Page Builder
  const [builderSubject, setBuilderSubject] = useState('');
  const [pageRows, setPageRows] = useState<PageBuilderRow[]>([
    { topics: '', note: '' },
    { topics: '', note: '' },
  ]);

  const parsedSyllabusItems = useMemo(() => {
    if (!syllabusText.trim()) return [];
    return syllabusText
      .split(/[\n,;•]+/)
      .map((item) => item.replace(/^[\d.)\-\s*]+/, '').trim())
      .filter((item) => item.length > 1);
  }, [syllabusText]);

  const getEffectivePageCount = (): number => {
    if (mode === 'pages') {
      return Math.max(1, Math.min(10, pageRows.length));
    }
    if (selectedPageOption === 'custom') {
      return Math.max(1, Math.min(10, customPageCount || 1));
    }
    return parseInt(selectedPageOption, 10);
  };

  const canSubmit = useMemo(() => {
    if (isLoading) return false;
    if (mode === 'quick') return prompt.trim().length > 0;
    if (mode === 'syllabus') return syllabusText.trim().length > 0;
    return pageRows.some((r) => r.topics.trim().length > 0);
  }, [isLoading, mode, prompt, syllabusText, pageRows]);

  const buildFinalPrompt = (): string => {
    if (mode === 'quick') {
      return prompt.trim();
    }

    if (mode === 'syllabus') {
      const subjectPrefix = syllabusSubject.trim()
        ? `Subject: ${syllabusSubject.trim()}. `
        : '';
      const topicsList =
        parsedSyllabusItems.length > 0
          ? parsedSyllabusItems.map((t, i) => `${i + 1}) ${t}`).join('; ')
          : syllabusText.trim();
      return `${subjectPrefix}Syllabus topics to cover thoroughly across ${getEffectivePageCount()} page(s): ${topicsList}`;
    }

    // Mode 3: Page-by-Page
    const subjectPrefix = builderSubject.trim()
      ? `Subject: ${builderSubject.trim()}. `
      : '';
    const pageSpec = pageRows
      .map((row, idx) => {
        const topics = row.topics.trim() || `Continuation / Summary Part ${idx + 1}`;
        const note = row.note.trim() ? ` (Focus: ${row.note.trim()})` : '';
        return `Page ${idx + 1}: ${topics}${note}`;
      })
      .join(' | ');
    return `${subjectPrefix}Organize cleanly across ${pageRows.length} page(s): ${pageSpec}`;
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!canSubmit) return;
    onGenerate(buildFinalPrompt(), getEffectivePageCount());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleAddPageRow = () => {
    if (pageRows.length >= 10) return;
    setPageRows((prev) => [...prev, { topics: '', note: '' }]);
  };

  const handleRemovePageRow = (idx: number) => {
    if (pageRows.length <= 1) return;
    setPageRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpdatePageRow = (idx: number, field: keyof PageBuilderRow, val: string) => {
    setPageRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );
  };

  const applyRecommendedSyllabusPages = () => {
    const count = parsedSyllabusItems.length;
    if (count === 0) return;
    const rec = Math.max(1, Math.min(10, Math.ceil(count / 3)));
    if (rec <= 4) {
      setSelectedPageOption(String(rec) as '1' | '2' | '3' | '4');
    } else {
      setSelectedPageOption('custom');
      setCustomPageCount(rec);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Hero Headline & Subtitle */}
      <div className="text-center mb-7">
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Turn Any Topic Into <span className="text-[#1e3a8a]">Clear Notes</span>
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 font-medium">
          Multi-ink handwritten notes, dynamic diagrams, KaTeX math &amp; active recall flashcards.
        </p>
      </div>

      {/* Main Clean Input Card */}
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 p-5 sm:p-7 transition-all focus-within:border-[#1e3a8a] focus-within:ring-4 focus-within:ring-blue-900/10">
        {/* Input Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pb-4 mb-4 border-b border-slate-100">
          <button
            type="button"
            onClick={() => setMode('quick')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              mode === 'quick'
                ? 'bg-[#1e3a8a] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Quick Topic</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('syllabus')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              mode === 'syllabus'
                ? 'bg-[#1e3a8a] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Paste Syllabus</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('pages')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              mode === 'pages'
                ? 'bg-[#1e3a8a] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Page-by-Page</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* MODE 1: QUICK TOPIC */}
          {mode === 'quick' && (
            <div className="space-y-3">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="What do you want to study? (e.g. Binary Search, DBMS Three-Level Architecture, OSI Model...)"
                rows={4}
                className="w-full text-base sm:text-lg text-slate-800 placeholder-slate-400 bg-transparent border-0 focus:ring-0 resize-y min-h-[110px] leading-relaxed font-sans"
                autoFocus
              />

              {/* Quick Topic Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                  Try:
                </span>
                {QUICK_TOPICS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setPrompt(sample)}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1e3a8a] border border-slate-200/80 transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MODE 2: PASTE SYLLABUS */}
          {mode === 'syllabus' && (
            <div className="space-y-3">
              <input
                type="text"
                value={syllabusSubject}
                onChange={(e) => setSyllabusSubject(e.target.value)}
                placeholder="Course / Unit Title (optional, e.g. Operating Systems Unit 2)"
                className="w-full px-3.5 py-2.5 text-sm font-semibold text-slate-800 placeholder-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-[#1e3a8a]"
              />

              <textarea
                value={syllabusText}
                onChange={(e) => setSyllabusText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Paste your syllabus topics (one per line or comma-separated):&#10;e.g.&#10;CPU Scheduling Algorithms (FCFS, SJF, Round Robin)&#10;Deadlock Characterization & Banker's Algorithm&#10;Paging, Segmentation & Virtual Memory"
                rows={5}
                className="w-full p-3.5 text-sm sm:text-base text-slate-800 placeholder-slate-400 bg-slate-50/70 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-[#1e3a8a] resize-y leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 font-medium">
                  Detected{' '}
                  <strong className="text-[#1e3a8a]">{parsedSyllabusItems.length}</strong>{' '}
                  syllabus topic{parsedSyllabusItems.length === 1 ? '' : 's'}
                </span>
                {parsedSyllabusItems.length > 0 && (
                  <button
                    type="button"
                    onClick={applyRecommendedSyllabusPages}
                    className="text-xs font-bold text-[#1e3a8a] hover:underline"
                  >
                    Auto-pick {Math.max(1, Math.min(10, Math.ceil(parsedSyllabusItems.length / 3)))} pages →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* MODE 3: PAGE-BY-PAGE BUILDER */}
          {mode === 'pages' && (
            <div className="space-y-3">
              <input
                type="text"
                value={builderSubject}
                onChange={(e) => setBuilderSubject(e.target.value)}
                placeholder="Document Title / Subject (optional, e.g. DBMS Exam Prep)"
                className="w-full px-3.5 py-2.5 text-sm font-semibold text-slate-800 placeholder-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-[#1e3a8a]"
              />

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {pageRows.map((row, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                        Page {idx + 1}
                      </span>
                      {pageRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePageRow(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                          title="Remove page"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={row.topics}
                      onChange={(e) => handleUpdatePageRow(idx, 'topics', e.target.value)}
                      placeholder={`Topics for Page ${idx + 1} (e.g. ER Model, Keys & Schema)`}
                      className="w-full px-3 py-2 text-sm text-slate-800 placeholder-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1e3a8a]"
                    />
                    <input
                      type="text"
                      value={row.note}
                      onChange={(e) => handleUpdatePageRow(idx, 'note', e.target.value)}
                      placeholder="Optional focus (e.g. include comparison table or worked example)"
                      className="w-full px-3 py-1.5 text-xs text-slate-700 placeholder-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#1e3a8a]"
                    />
                  </div>
                ))}
              </div>

              {pageRows.length < 10 && (
                <button
                  type="button"
                  onClick={handleAddPageRow}
                  className="w-full py-2 border border-dashed border-slate-300 hover:border-[#1e3a8a] rounded-xl text-xs font-bold text-slate-600 hover:text-[#1e3a8a] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Page ({pageRows.length}/10)</span>
                </button>
              )}
            </div>
          )}

          {/* Number of Pages Control (shown in Quick & Syllabus modes) */}
          {mode !== 'pages' && (
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-700">
                  Number of Pages:
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['1', '2', '3', '4'] as const).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setSelectedPageOption(count)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                      selectedPageOption === count
                        ? 'bg-[#1e3a8a] text-white shadow-sm scale-105'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/60'
                    }`}
                  >
                    {count} {count === '1' ? 'Page' : 'Pages'}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setSelectedPageOption('custom')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    selectedPageOption === 'custom'
                      ? 'bg-[#1e3a8a] text-white shadow-sm scale-105'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/60'
                  }`}
                >
                  Custom
                </button>

                {selectedPageOption === 'custom' && (
                  <div className="flex items-center gap-1.5 ml-1 animate-in fade-in zoom-in-95 duration-150">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={customPageCount}
                      onChange={(e) => setCustomPageCount(Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)))}
                      className="w-16 px-2.5 py-1 text-sm font-bold text-slate-900 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-900 focus:border-blue-900"
                    />
                    <span className="text-xs text-slate-500 font-semibold">pages</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Generate Notes Button */}
          <div className="pt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              Output: {getEffectivePageCount()} A4 Page{getEffectivePageCount() === 1 ? '' : 's'} · Tip: Ctrl+Enter to generate
            </span>
            <button
              type="submit"
              disabled={!canSubmit}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm text-white shadow-md transition-all active:scale-95 ${
                !canSubmit
                  ? 'bg-slate-300 cursor-not-allowed shadow-none'
                  : 'bg-[#1e3a8a] hover:bg-[#172554] shadow-blue-900/20'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Creating your notes...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Notes</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
