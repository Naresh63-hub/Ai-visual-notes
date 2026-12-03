import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  Navbar,
  Footer,
  ToastContainer,
  ToastMessage,
} from './components/common';
import { HeroPromptInput } from './components/home/HeroPromptInput';
import { RecentNotesList } from './components/home/RecentNotesList';
import { VisualNotePage } from './components/viewer/VisualNotePage';
import { HandwrittenSheetCanvas } from './components/viewer/HandwrittenSheetCanvas';
import { PageToolbar } from './components/viewer/PageToolbar';
import { RegeneratePageModal } from './components/viewer/RegeneratePageModal';
import { PageEditorModal } from './components/viewer/PageEditorModal';
import { HistoryDrawer } from './components/history/HistoryDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { FlashcardsModal } from './components/study/FlashcardsModal';
import { copyMarkdownToClipboard, downloadMarkdownFile } from './utils/markdownExport';

import {
  NoteDocument,
  NotePage,
  NoteStyle,
  PaperStyle,
  FontStyle,
  NoteViewMode,
  PageContent,
  User,
} from './types';
import { noteService } from './services/noteService';
import { authService } from './services/authService';

export function App() {
  // User & Auth state
  const [user, setUser] = useState<User | null>(() => authService.getStoredUser());
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Document & Viewer state
  const [currentDocument, setCurrentDocument] = useState<NoteDocument | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(100);

  // Loading & Progress states
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('Understanding your topic...');

  // Modals & Drawers
  const [isRegenerateOpen, setIsRegenerateOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false);
  const [paperStyle, setPaperStyle] = useState<PaperStyle>(() => {
    return (localStorage.getItem('preferred_paper_style') as PaperStyle) || 'cream';
  });
  const [fontStyle, setFontStyle] = useState<FontStyle>(() => {
    return (localStorage.getItem('preferred_font_style') as FontStyle) || 'kalam';
  });
  const [viewMode, setViewMode] = useState<NoteViewMode>(() => {
    return (localStorage.getItem('preferred_view_mode') as NoteViewMode) || 'ink-sheet';
  });
  const [recentDocuments, setRecentDocuments] = useState<NoteDocument[]>([]);

  const handlePaperStyleChange = (style: PaperStyle) => {
    setPaperStyle(style);
    localStorage.setItem('preferred_paper_style', style);
  };

  const handleFontStyleChange = (font: FontStyle) => {
    setFontStyle(font);
    localStorage.setItem('preferred_font_style', font);
  };

  const handleViewModeChange = (mode: NoteViewMode) => {
    setViewMode(mode);
    localStorage.setItem('preferred_view_mode', mode);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleCopyMarkdown = async () => {
    if (!currentDocument) return;
    const ok = await copyMarkdownToClipboard(currentDocument);
    if (ok) {
      addToast('success', '✓ Copied notes to clipboard as Markdown!');
    } else {
      addToast('error', 'Failed to copy Markdown');
    }
  };

  const handleDownloadMarkdown = () => {
    if (!currentDocument) return;
    downloadMarkdownFile(currentDocument);
    addToast('success', '✓ Downloaded notes as .md file!');
  };

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch initial history
  useEffect(() => {
    loadRecentNotes();
  }, [user]);

  const loadRecentNotes = async (searchQuery?: string) => {
    try {
      const docs = await noteService.getRecentDocuments(searchQuery);
      setRecentDocuments(docs);
    } catch {
      // Ignore background fetch error
    }
  };

  // Seamless Generation: User enters topic & selects pageCount -> AI handles everything
  const handleStartPrompt = async (prompt: string, pageCount: number = 2) => {
    setIsGenerating(true);
    setGenerationStep('Understanding topic & scope...');

    const timer1 = setTimeout(() => {
      setGenerationStep('Synthesizing educational content...');
    }, 1500);

    const timer2 = setTimeout(() => {
      setGenerationStep('Reviewing quality & verifying...');
    }, 4000);

    const timer3 = setTimeout(() => {
      setGenerationStep('Formatting handwritten pages...');
    }, 7000);

    const clearAllTimers = () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };

    try {
      const doc = await noteService.generateNotes({
        prompt: prompt,
        pageCount: pageCount,
        style: 'Handwritten',
        audience: 'B.Tech / College',
        detailLevel: 'Detailed',
      });

      clearAllTimers();
      setCurrentDocument(doc);
      setCurrentPageIndex(0);
      setIsGenerating(false);
      loadRecentNotes();
      addToast('success', `✓ Successfully created your notes!`);
    } catch (err: any) {
      clearAllTimers();
      setIsGenerating(false);
      addToast('error', err.message || 'Failed to create notes. Please try again.');
    }
  };

  // Single Page Regeneration
  const handleRegeneratePage = async (instruction: string, customModifier: string, style?: NoteStyle) => {
    if (!currentDocument) return;
    const pageNum = currentPageIndex + 1;
    setIsGenerating(true);
    setGenerationStep('Preparing your handwritten pages...');

    try {
      const updatedPage = await noteService.regeneratePage(
        currentDocument.id,
        pageNum,
        instruction,
        customModifier,
        style || 'Handwritten'
      );

      const updatedPages = [...currentDocument.pages];
      updatedPages[currentPageIndex] = updatedPage;
      setCurrentDocument({ ...currentDocument, pages: updatedPages });

      setIsRegenerateOpen(false);
      setIsGenerating(false);
      addToast('success', `✓ Page ${pageNum} updated!`);
    } catch (err: any) {
      setIsGenerating(false);
      addToast('error', err.message || 'Failed to regenerate page');
    }
  };

  // In-Place Page Editing
  const handleSavePageEdit = async (updatedContent: PageContent) => {
    if (!currentDocument) return;
    const pageNum = currentPageIndex + 1;

    try {
      const updatedPage = await noteService.updatePageContent(
        currentDocument.id,
        pageNum,
        updatedContent.topicTitle,
        updatedContent.topicSubtitle ? updatedContent : { ...updatedContent, topicSubtitle: currentDocument.pages[currentPageIndex].content.topicSubtitle }
      );

      const updatedPages = [...currentDocument.pages];
      updatedPages[currentPageIndex] = updatedPage;
      setCurrentDocument({ ...currentDocument, pages: updatedPages });

      setIsEditorOpen(false);
      addToast('success', '✓ Page updated!');
    } catch (err: any) {
      addToast('error', err.message || 'Failed to update page');
    }
  };

  // Select document from history
  const handleSelectDocument = async (id: number) => {
    try {
      const doc = await noteService.getDocument(id);
      setCurrentDocument(doc);
      setCurrentPageIndex(0);
      setIsHistoryOpen(false);
      addToast('info', `Opened '${doc.title}'`);
    } catch (err: any) {
      addToast('error', 'Failed to load document');
    }
  };

  // Delete document
  const handleDeleteDocument = async (id: number) => {
    try {
      await noteService.deleteDocument(id);
      if (currentDocument?.id === id) {
        setCurrentDocument(null);
      }
      loadRecentNotes();
      addToast('info', 'Document deleted');
    } catch (err: any) {
      addToast('error', 'Failed to delete document');
    }
  };

  // Rename document
  const handleRenameDocument = async (id: number, newTitle: string) => {
    try {
      const doc = await noteService.renameDocument(id, newTitle);
      if (currentDocument?.id === id) {
        setCurrentDocument(doc);
      }
      loadRecentNotes();
      addToast('success', 'Renamed note title');
    } catch (err: any) {
      addToast('error', 'Failed to rename note');
    }
  };

  const getPaperExportBg = (): string => {
    if (paperStyle === 'chalkboard') return '#0f172a';
    if (paperStyle === 'cream') return '#fcfaf2';
    return '#ffffff';
  };

  // PDF Export (Proportional A4 Slicing — zero vertical squashing!)
  const handleDownloadPdf = async (targetDocId?: number) => {
    const docId = targetDocId || currentDocument?.id;
    if (!docId || !currentDocument) return;
    setIsExporting(true);
    addToast('info', 'Compiling crisp A4 PDF document...');

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise((resolve) => setTimeout(resolve, 260));
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

      const pdf = new jsPDF('p', 'mm', 'a4');
      const a4W = 210;
      const a4H = 297;
      const totalP = currentDocument.pages.length || 1;
      const exportBg = getPaperExportBg();
      let renderedCount = 0;

      for (let i = 0; i < totalP; i++) {
        // Direct high-res canvas export when in Ink Sheet mode (exact A4 ratio, zero DOM artifacts!)
        if (viewMode === 'ink-sheet') {
          const sheetCanvas = document.getElementById(`ink-sheet-canvas-${i + 1}`) as HTMLCanvasElement | null;
          if (sheetCanvas) {
            const imgData = sheetCanvas.toDataURL('image/jpeg', 0.96);
            if (renderedCount > 0) pdf.addPage();
            pdf.addImage(imgData, 'JPEG', 0, 0, a4W, a4H);
            renderedCount++;
            continue;
          }
        }

        const pageEl = document.getElementById(`visual-note-page-${i + 1}`);
        if (pageEl) {
          const canvas = await html2canvas(pageEl, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: exportBg,
          });

          const totalImgHeightMm = (canvas.height * a4W) / canvas.width;

          if (totalImgHeightMm <= 365) {
            // Fit proportionally onto 1 crisp A4 page — never slice mid-diagram or mid-table
            const scaleFit = Math.min(a4W / canvas.width, a4H / canvas.height);
            const drawW = canvas.width * scaleFit;
            const drawH = canvas.height * scaleFit;
            const offsetX = (a4W - drawW) / 2;

            const imgData = canvas.toDataURL('image/jpeg', 0.96);
            if (renderedCount > 0) pdf.addPage();
            pdf.addImage(imgData, 'JPEG', offsetX, 0, drawW, drawH);
            renderedCount++;
          } else {
            // Slice taller canvas into clean A4-proportioned pages (no squishing!)
            const sliceHeightPx = Math.floor((canvas.width * a4H) / a4W);
            let yOffsetPx = 0;
            while (yOffsetPx < canvas.height) {
              const currentSliceH = Math.min(sliceHeightPx, canvas.height - yOffsetPx);
              const sliceCanvas = document.createElement('canvas');
              sliceCanvas.width = canvas.width;
              sliceCanvas.height = currentSliceH;
              const ctx = sliceCanvas.getContext('2d');
              if (ctx) {
                ctx.fillStyle = exportBg;
                ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
                ctx.drawImage(
                  canvas,
                  0,
                  yOffsetPx,
                  canvas.width,
                  currentSliceH,
                  0,
                  0,
                  canvas.width,
                  currentSliceH
                );
                const sliceImg = sliceCanvas.toDataURL('image/jpeg', 0.96);
                const drawH = (currentSliceH * a4W) / canvas.width;
                if (renderedCount > 0) pdf.addPage();
                pdf.addImage(sliceImg, 'JPEG', 0, 0, a4W, drawH);
                renderedCount++;
              }
              yOffsetPx += currentSliceH;
            }
          }
        }
      }

      if (renderedCount > 0) {
        pdf.save(`${currentDocument.title || 'Visual_Notes'}.pdf`);
        setIsExporting(false);
        addToast('success', '✓ PDF Downloaded successfully!');
      } else {
        throw new Error('No pages found for export');
      }
    } catch (e) {
      window.open(noteService.getPdfDownloadUrl(docId), '_blank');
      setIsExporting(false);
    }
  };

  // PNG Image Export
  const handleDownloadPng = async () => {
    const pageNum = currentPageIndex + 1;

    if (viewMode === 'ink-sheet') {
      const sheetCanvas = document.getElementById(`ink-sheet-canvas-${pageNum}`) as HTMLCanvasElement | null;
      if (sheetCanvas) {
        const link = document.createElement('a');
        link.download = `${currentDocument?.title || 'Note'}_Handwritten_Page_${pageNum}.png`;
        link.href = sheetCanvas.toDataURL('image/png');
        link.click();
        addToast('success', `✓ Downloaded Handwritten Page ${pageNum} as PNG!`);
        return;
      }
    }

    const pageEl = document.getElementById(`visual-note-page-${pageNum}`);
    if (!pageEl) return;

    setIsExporting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 120));
      const canvas = await html2canvas(pageEl, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: getPaperExportBg(),
      });
      const link = document.createElement('a');
      link.download = `${currentDocument?.title || 'Note'}_Page_${pageNum}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setIsExporting(false);
      addToast('success', `✓ Downloaded Page ${pageNum} as PNG!`);
    } catch {
      setIsExporting(false);
      addToast('error', 'Failed to generate PNG image');
    }
  };

  // Web Share API
  const handleShare = async () => {
    if (navigator.share && currentDocument) {
      try {
        await navigator.share({
          title: currentDocument.title,
          text: `Check out these handwritten study notes on ${currentDocument.title} created with AI Visual Notes!`,
          url: window.location.href,
        });
      } catch {
        // User canceled
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      addToast('info', 'Link copied to clipboard!');
    }
  };

  // Auth operations
  const handleLogin = async (email: string, pass: string) => {
    setIsAuthLoading(true);
    try {
      const res = await authService.login(email, pass);
      setUser(res.user);
      setIsAuthLoading(false);
      addToast('success', `Welcome back, ${res.user.name}!`);
    } catch (err: any) {
      setIsAuthLoading(false);
      throw err;
    }
  };

  const handleRegister = async (name: string, email: string, pass: string) => {
    setIsAuthLoading(true);
    try {
      const res = await authService.register(name, email, pass);
      setUser(res.user);
      setIsAuthLoading(false);
      addToast('success', `Account created! Welcome, ${res.user.name}.`);
    } catch (err: any) {
      setIsAuthLoading(false);
      throw err;
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    addToast('info', 'Signed out');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Navigation Bar */}
      <Navbar
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onLogout={handleLogout}
        onNewNotes={() => {
          setCurrentDocument(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* Simple User-Friendly Loading Overlay */}
        {isGenerating && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white animate-in fade-in">
            <div className="w-14 h-14 relative mb-4">
              <div className="w-14 h-14 border-4 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
            </div>
            <p className="text-base text-blue-100 font-medium animate-pulse">
              {generationStep}
            </p>
          </div>
        )}

        {/* View Mode: If document is generated or loaded */}
        {currentDocument && currentDocument.pages && currentDocument.pages.length > 0 ? (
          <div>
            {/* Toolbar */}
            <PageToolbar
              currentPage={currentPageIndex + 1}
              totalPages={currentDocument.pages.length}
              topicTitle={currentDocument.title}
              onPageChange={(p) => setCurrentPageIndex(p - 1)}
              zoom={zoom}
              onZoomChange={setZoom}
              viewMode={viewMode}
              onViewModeChange={handleViewModeChange}
              paperStyle={paperStyle}
              onPaperStyleChange={handlePaperStyleChange}
              fontStyle={fontStyle}
              onFontStyleChange={handleFontStyleChange}
              onOpenFlashcards={() => setIsFlashcardsOpen(true)}
              onCopyMarkdown={handleCopyMarkdown}
              onDownloadMarkdown={handleDownloadMarkdown}
              onOpenRegenerate={() => setIsRegenerateOpen(true)}
              onOpenEditor={() => setIsEditorOpen(true)}
              onDownloadPdf={() => handleDownloadPdf()}
              onPrintPdf={handlePrintPdf}
              onDownloadPng={handleDownloadPng}
              onShare={handleShare}
              onBack={() => setCurrentDocument(null)}
              isExporting={isExporting}
            />

            {/* Document Content View */}
            <div className="max-w-5xl mx-auto px-4 py-8 print:p-0 print:max-w-none flex flex-col items-center">
              <div 
                className="w-full flex justify-center transition-transform origin-top print:transform-none"
                style={{ transform: isExporting ? 'none' : `scale(${zoom / 100})` }}
              >
                <div className="space-y-12 print:space-y-0 w-full max-w-[800px] print:max-w-none">
                  {currentDocument.pages.map((page: NotePage, idx: number) => (
                    <div 
                      key={page.id || idx}
                      className={`${idx === currentPageIndex || zoom <= 75 || isExporting ? 'block' : 'hidden'} print:block`}
                    >
                      {viewMode === 'ink-sheet' ? (
                        <HandwrittenSheetCanvas
                          content={page.content}
                          paperStyle={paperStyle}
                          pageNumber={page.pageNumber}
                          totalPages={currentDocument.pages.length}
                        />
                      ) : (
                        <VisualNotePage
                          content={page.content}
                          style="Handwritten"
                          paperStyle={paperStyle}
                          fontStyle={fontStyle}
                          pageNumber={page.pageNumber}
                          totalPages={currentDocument.pages.length}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Home Screen: Single clean textarea & Compact Recent Notes */
          <div className="px-4 py-10 sm:py-16">
            <HeroPromptInput
              onGenerate={handleStartPrompt}
              isLoading={isGenerating}
            />

            <RecentNotesList
              documents={recentDocuments}
              onSelectDocument={handleSelectDocument}
              onDeleteDocument={handleDeleteDocument}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Single Page Regenerate Modal */}
      {currentDocument && currentDocument.pages[currentPageIndex] && (
        <RegeneratePageModal
          isOpen={isRegenerateOpen}
          onClose={() => setIsRegenerateOpen(false)}
          pageNumber={currentPageIndex + 1}
          topicTitle={currentDocument.pages[currentPageIndex].topicTitle}
          onRegenerate={handleRegeneratePage}
          isRegenerating={isGenerating}
          currentStyle="Handwritten"
        />
      )}

      {/* In-Place Content Editor Modal */}
      {currentDocument && currentDocument.pages[currentPageIndex] && (
        <PageEditorModal
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          pageNumber={currentPageIndex + 1}
          initialContent={currentDocument.pages[currentPageIndex].content}
          onSave={handleSavePageEdit}
          isSaving={false}
        />
      )}

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        documents={recentDocuments}
        onSelectDocument={handleSelectDocument}
        onDeleteDocument={handleDeleteDocument}
        onRenameDocument={handleRenameDocument}
        onSearch={(q) => loadRecentNotes(q)}
        onDownloadPdf={handleDownloadPdf}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        isLoading={isAuthLoading}
      />

      {/* Active Recall Flashcards Modal */}
      <FlashcardsModal
        isOpen={isFlashcardsOpen}
        onClose={() => setIsFlashcardsOpen(false)}
        document={currentDocument}
      />
    </div>
  );
}

export default App;
