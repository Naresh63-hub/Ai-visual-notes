import React, { useState, useRef, useEffect } from 'react';
import {
  Download,
  Share2,
  RefreshCw,
  Edit3,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  FileImage,
  ArrowLeft,
  BookOpen,
  FileText,
  Copy,
  Check,
  Printer,
  Type,
  PenTool,
  LayoutTemplate
} from 'lucide-react';
import { PaperStyle, FontStyle, NoteViewMode } from '../../types';

interface PageToolbarProps {
  currentPage: number;
  totalPages: number;
  topicTitle?: string;
  onPageChange: (page: number) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  viewMode: NoteViewMode;
  onViewModeChange: (mode: NoteViewMode) => void;
  paperStyle: PaperStyle;
  onPaperStyleChange: (style: PaperStyle) => void;
  fontStyle: FontStyle;
  onFontStyleChange: (style: FontStyle) => void;
  onOpenFlashcards: () => void;
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
  onOpenRegenerate: () => void;
  onOpenEditor: () => void;
  onDownloadPdf: () => void;
  onPrintPdf: () => void;
  onDownloadPng: () => void;
  onShare: () => void;
  onBack: () => void;
  isExporting: boolean;
}

export const PageToolbar: React.FC<PageToolbarProps> = ({
  currentPage,
  totalPages,
  topicTitle,
  onPageChange,
  zoom,
  onZoomChange,
  viewMode,
  onViewModeChange,
  paperStyle,
  onPaperStyleChange,
  fontStyle,
  onFontStyleChange,
  onOpenFlashcards,
  onCopyMarkdown,
  onDownloadMarkdown,
  onOpenRegenerate,
  onOpenEditor,
  onDownloadPdf,
  onPrintPdf,
  onDownloadPng,
  onShare,
  onBack,
  isExporting,
}) => {
  const [isMdMenuOpen, setIsMdMenuOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const mdMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (mdMenuRef.current && !mdMenuRef.current.contains(e.target as Node)) {
        setIsMdMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyClick = () => {
    onCopyMarkdown();
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    setIsMdMenuOpen(false);
  };

  return (
    <div className="no-print sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 py-2.5 px-4 shadow-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Back button & Document Title */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-900 hover:bg-slate-100 rounded-lg transition-colors"
            title="Back to prompt"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>

          {topicTitle && (
            <span className="text-sm font-bold text-slate-800 max-w-[180px] sm:max-w-[280px] truncate">
              {topicTitle}
            </span>
          )}

          {totalPages > 1 && (
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200 ml-1">
              <button
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed rounded"
                title="Previous Page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-2 text-xs font-bold text-slate-800">
                {currentPage} / {totalPages}
              </span>

              <button
                onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed rounded"
                title="Next Page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Center: View Mode, Paper Style & Zoom */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Handwritten Ink Sheet vs Interactive Note Toggle */}
          <div className="flex items-center bg-blue-50/90 p-0.5 rounded-lg border border-blue-200 text-xs font-medium">
            <button
              onClick={() => onViewModeChange('ink-sheet')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors ${
                viewMode === 'ink-sheet'
                  ? 'bg-[#1e3a8a] font-bold text-white shadow-2xs'
                  : 'text-[#1e3a8a] hover:bg-blue-100/70'
              }`}
              title="Realistic Pen-on-Paper Handwritten Image Sheet"
            >
              <PenTool className="w-3 h-3" />
              <span>Ink Sheet</span>
            </button>
            <button
              onClick={() => onViewModeChange('interactive')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors ${
                viewMode === 'interactive'
                  ? 'bg-[#1e3a8a] font-bold text-white shadow-2xs'
                  : 'text-[#1e3a8a] hover:bg-blue-100/70'
              }`}
              title="Interactive Editable Text & KaTeX View"
            >
              <LayoutTemplate className="w-3 h-3" />
              <span>Interactive</span>
            </button>
          </div>

          {/* Paper Style Selector */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs font-medium">
            {([
              { id: 'plain', label: 'Plain', title: 'Plain White Paper' },
              { id: 'cream', label: 'Cream', title: 'Warm Cream Notebook Sheet' },
              { id: 'ruled', label: 'Ruled', title: 'College Ruled Notebook' },
              { id: 'grid', label: 'Grid', title: 'Engineering Quad Grid' },
              { id: 'dots', label: 'Dots', title: 'Bullet Dot Grid' },
            ] as const).map((p) => (
              <button
                key={p.id}
                onClick={() => onPaperStyleChange(p.id)}
                className={`px-2 py-1 rounded transition-colors ${
                  paperStyle === p.id
                    ? 'bg-white font-bold text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title={p.title}
              >
                {p.label}
              </button>
            ))}
            <button
              onClick={() => onPaperStyleChange('chalkboard')}
              className={`px-2 py-1 rounded transition-colors ${
                paperStyle === 'chalkboard'
                  ? 'bg-slate-900 font-bold text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Dark Chalkboard Mode"
            >
              Dark
            </button>
          </div>

          {/* Font Switcher */}
          <div className="hidden xl:flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <Type className="w-3.5 h-3.5 text-slate-500 ml-1.5 mr-0.5" />
            {([
              { id: 'patrick', label: 'Neat', title: 'Neat Upright Student Print (Mali)' },
              { id: 'kalam', label: 'Pen', title: 'Natural Ballpoint (Kalam)' },
              { id: 'caveat', label: 'Script', title: 'Expressive Script (Caveat)' },
              { id: 'sans', label: 'Clean', title: 'Clean Digital (Jakarta Sans)' },
            ] as const).map((f) => (
              <button
                key={f.id}
                onClick={() => onFontStyleChange(f.id)}
                className={`px-2 py-1 rounded transition-colors ${
                  fontStyle === f.id
                    ? 'bg-white font-bold text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title={f.title}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Zoom Controls */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => onZoomChange(Math.max(50, zoom - 15))}
              className="p-1 text-slate-600 hover:text-slate-900 rounded"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-bold text-slate-700 w-10 text-center">
              {zoom}%
            </span>
            <button
              onClick={() => onZoomChange(Math.min(150, zoom + 15))}
              className="p-1 text-slate-600 hover:text-slate-900 rounded"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Flashcards Study Button */}
          <button
            onClick={onOpenFlashcards}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-all shadow-2xs active:scale-95"
            title="Study notes as interactive flashcards"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
            <span>Flashcards</span>
          </button>

          {/* Markdown Export Dropdown */}
          <div className="relative" ref={mdMenuRef}>
            <button
              onClick={() => setIsMdMenuOpen((prev) => !prev)}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
              title="Export as Markdown for Notion / Obsidian"
            >
              <FileText className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">Markdown</span>
            </button>

            {isMdMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl shadow-xl border border-slate-200 p-1.5 z-50 text-xs">
                <button
                  onClick={handleCopyClick}
                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-medium transition-colors text-left"
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  <span>{isCopied ? 'Copied to Clipboard!' : 'Copy to Notion / MD'}</span>
                </button>
                <button
                  onClick={() => {
                    onDownloadMarkdown();
                    setIsMdMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-slate-700 hover:bg-slate-100 rounded-lg font-medium transition-colors text-left"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Download .md File</span>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={onOpenRegenerate}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            title="Regenerate this specific page"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Regenerate</span>
          </button>

          <button
            onClick={onOpenEditor}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            title="Edit page text"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Edit</span>
          </button>

          <button
            onClick={onDownloadPdf}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-50 rounded-lg shadow-xs transition-all active:scale-95"
            title="Download full multi-page PDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <button
            onClick={onPrintPdf}
            disabled={isExporting}
            className="p-1.5 text-slate-600 hover:text-[#1e3a8a] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            title="Print / Save crisp selectable Vector PDF"
          >
            <Printer className="w-4 h-4" />
          </button>

          <button
            onClick={onDownloadPng}
            disabled={isExporting}
            className="p-1.5 text-slate-600 hover:text-[#1e3a8a] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            title="Download high-res PNG image"
          >
            <FileImage className="w-4 h-4" />
          </button>

          <button
            onClick={onShare}
            className="p-1.5 text-slate-600 hover:text-[#1e3a8a] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            title="Share notes"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
