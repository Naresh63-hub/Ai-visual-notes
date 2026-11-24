import React, { useState, useMemo, useEffect } from 'react';
import { NoteDocument } from '../../types';
import {
  X,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  CheckCircle2,
  Sparkles,
  Download,
  BookOpen
} from 'lucide-react';
import { MathFormula } from '../common/MathFormula';

interface Flashcard {
  id: string;
  category: string;
  question: string;
  answer: string;
  formula?: string;
  bulletPoints?: string[];
  tip?: string;
}

interface FlashcardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: NoteDocument | null;
}

export const FlashcardsModal: React.FC<FlashcardsModalProps> = ({
  isOpen,
  onClose,
  document,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());

  // Generate flashcards from document content
  const flashcards: Flashcard[] = useMemo(() => {
    if (!document || !document.pages) return [];

    const cards: Flashcard[] = [];
    const topic = document.title || 'Topic';

    document.pages.forEach((page, pIdx) => {
      const c = page.content;

      // Card 1: Definition & Purpose
      if (c.definition) {
        cards.push({
          id: `def_${pIdx}`,
          category: 'Core Definition',
          question: `What is ${topic} and what core problem does it solve?`,
          answer: c.definition,
          tip: c.purpose ? `Purpose: ${c.purpose}` : undefined,
        });
      }

      // Card 2: Core Concept / Intuition
      if (c.mainIdea || c.simpleExplanation) {
        cards.push({
          id: `concept_${pIdx}`,
          category: 'Intuitive Mechanism',
          question: `Explain the fundamental concept/analogy of ${c.topicTitle || topic}.`,
          answer: c.mainIdea || c.simpleExplanation || '',
        });
      }

      // Section Cards
      if (c.sections && c.sections.length > 0) {
        c.sections.forEach((sec, sIdx) => {
          cards.push({
            id: `sec_${pIdx}_${sIdx}`,
            category: sec.badge || 'Technical Details',
            question: `Explain: ${sec.heading}`,
            answer: sec.content || 'Key concept breakdown:',
            bulletPoints: sec.bulletPoints,
          });
        });
      }

      // Card: Formula
      if (c.formula) {
        cards.push({
          id: `formula_${pIdx}`,
          category: 'Formulation & Math',
          question: `What is the mathematical formulation for ${c.formula.title || topic}?`,
          answer: c.formula.explanation || 'Mathematical formulation of the concept:',
          formula: c.formula.latex || c.formula.expression,
        });
      }

      // Card: Algorithm Steps
      if (c.algorithm && c.algorithm.length > 0) {
        const steps = c.algorithm.map(
          (s, idx) => `Step ${s.stepNumber || idx + 1}: ${s.instruction || s.action || ''}`
        );
        cards.push({
          id: `algo_${pIdx}`,
          category: 'Algorithm Execution',
          question: `What are the step-by-step procedure steps for ${topic}?`,
          answer: 'Key algorithmic execution stages:',
          bulletPoints: steps,
        });
      }

      // Card: Complexity
      if (c.complexity) {
        cards.push({
          id: `comp_${pIdx}`,
          category: 'Complexity Analysis',
          question: `What are the Time and Space complexities of ${topic}?`,
          answer: `Time: ${c.complexity.timeWorst || c.complexity.timeAverage || 'N/A'} | Space: ${c.complexity.space || 'N/A'}`,
          tip: c.complexity.explanation,
        });
      }

      // Card: Exam Tips & Mnemonics
      if (c.examTips && c.examTips.length > 0 && c.examTips[0].tip) {
        cards.push({
          id: `tip_${pIdx}`,
          category: 'High-Yield Exam Trap',
          question: `What is the high-yield exam tip or common trap for ${topic}?`,
          answer: c.examTips[0].tip,
          tip: c.examTips[0].mnemonic ? `Mnemonic: ${c.examTips[0].mnemonic}` : undefined,
        });
      }
    });

    return cards;
  }, [document]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, flashcards.length]);

  if (!isOpen || flashcards.length === 0) return null;

  const currentCard = flashcards[currentIndex];
  const isMastered = masteredIds.has(currentCard.id);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    const randomIndex = Math.floor(Math.random() * flashcards.length);
    setCurrentIndex(randomIndex);
  };

  const toggleMastered = () => {
    setMasteredIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentCard.id)) {
        next.delete(currentCard.id);
      } else {
        next.add(currentCard.id);
      }
      return next;
    });
  };

  const exportToAnkiCsv = () => {
    if (!document) return;
    const rows = flashcards.map((c) => {
      const q = `"${c.question.replace(/"/g, '""')}"`;
      const a = `"${(c.answer + (c.tip ? ` (Note: ${c.tip})` : '')).replace(/"/g, '""')}"`;
      return `${q},${a}`;
    });
    const csvContent = `Front,Back\n${rows.join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = `${(document.title || 'study_flashcards').replace(/[^a-zA-Z0-9_-]/g, '_')}_anki.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 text-blue-900 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Active Recall Flashcards</h3>
              <p className="text-xs text-slate-500">
                Card {currentIndex + 1} of {flashcards.length} · {masteredIds.size} mastered
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={exportToAnkiCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
              title="Download Anki CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Anki CSV</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-1.5">
          <div
            className="bg-[#1e3a8a] h-1.5 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
          />
        </div>

        {/* Card Body with 3D Flip */}
        <div className="p-6 flex-1 flex flex-col justify-center items-center">
          <div
            onClick={() => setIsFlipped((prev) => !prev)}
            className="w-full h-80 cursor-pointer perspective-1000 select-none"
          >
            <div
              className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT SIDE */}
              <div className="absolute inset-0 w-full h-full backface-hidden bg-white border-2 border-dashed border-blue-200 rounded-2xl p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase text-blue-900 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                    {currentCard.category}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Click or Space to Flip ↺</span>
                </div>

                <div className="my-auto text-center">
                  <h4 className="text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
                    {currentCard.question}
                  </h4>
                </div>

                <div className="text-center text-xs text-slate-400">
                  Question · Press <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600 font-mono">Space</kbd> to reveal
                </div>
              </div>

              {/* BACK SIDE */}
              <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-blue-50/60 border-2 border-blue-600/40 rounded-2xl p-8 flex flex-col justify-between shadow-sm overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider uppercase text-blue-900 bg-white px-3 py-1 rounded-full border border-blue-200 shadow-2xs">
                    Answer / Key Takeaway
                  </span>
                  <span className="text-xs text-blue-800/80 font-medium">Click to Flip Back</span>
                </div>

                <div className="my-auto space-y-3">
                  <p className="text-base sm:text-lg text-slate-800 leading-relaxed font-medium">
                    {currentCard.answer}
                  </p>

                  {currentCard.formula && (
                    <div className="py-2 text-center bg-white rounded-lg p-3 border border-blue-100">
                      <MathFormula expression={currentCard.formula} />
                    </div>
                  )}

                  {currentCard.bulletPoints && currentCard.bulletPoints.length > 0 && (
                    <ul className="space-y-1.5 text-left text-sm sm:text-base text-slate-700">
                      {currentCard.bulletPoints.map((bp, bidx) => (
                        <li key={bidx} className="flex items-start gap-2">
                          <span className="text-blue-900 font-bold">•</span>
                          <span>{bp}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {currentCard.tip && (
                    <div className="mt-2 text-xs sm:text-sm text-blue-950 bg-blue-100/70 p-2.5 rounded-lg border-l-3 border-blue-600">
                      {currentCard.tip}
                    </div>
                  )}
                </div>

                <div className="text-center text-xs text-blue-800/60">
                  Flashcard Answer
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleShuffle}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              title="Shuffle cards"
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button
              onClick={toggleMastered}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                isMastered
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isMastered ? 'Mastered!' : 'Mark Mastered'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2 text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
              title="Previous card (Left Arrow)"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsFlipped((prev) => !prev)}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Flip</span>
            </button>
            <button
              onClick={handleNext}
              className="p-2 text-white bg-[#1e3a8a] hover:bg-[#172554] rounded-lg shadow-xs transition-colors"
              title="Next card (Right Arrow)"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
