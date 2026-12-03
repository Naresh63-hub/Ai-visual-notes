import React from 'react';
import { PageContent, NoteStyle, PaperStyle, FontStyle, Section } from '../../types';
import { DiagramRenderer } from './DiagramRenderer';
import { HandUnderline } from '../handwritten/HandUnderline';
import { HandwrittenBox } from '../handwritten/HandwrittenBox';
import { HandwrittenTable } from '../handwritten/HandwrittenTable';
import { MathFormula } from '../common/MathFormula';
import { getHandwritingStyle } from '../../utils/handwritingVariation';

interface VisualNotePageProps {
  content: PageContent;
  style: NoteStyle;
  paperStyle?: PaperStyle;
  fontStyle?: FontStyle;
  pageNumber: number;
  totalPages: number;
}

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];

const SECTION_INK_THEMES = [
  { text: 'ink-crimson', rail: 'border-rose-300/80', bullet: 'text-[#9f1239]', badge: 'bg-rose-50 text-[#9f1239] border-rose-200' },
  { text: 'ink-blue', rail: 'border-blue-300/80', bullet: 'text-[#1d4ed8]', badge: 'bg-blue-50 text-[#1d4ed8] border-blue-200' },
  { text: 'ink-green', rail: 'border-emerald-300/80', bullet: 'text-[#047857]', badge: 'bg-emerald-50 text-[#047857] border-emerald-200' },
  { text: 'ink-purple', rail: 'border-violet-300/80', bullet: 'text-[#6d28d9]', badge: 'bg-violet-50 text-[#6d28d9] border-violet-200' },
];

const renderHighlightChunk = (text: string, highlights?: string[], keyPrefix = 'h'): React.ReactNode => {
  if (!highlights || highlights.length === 0 || !text) return text;
  try {
    const validHighlights = highlights.filter((h) => h && h.trim().length > 1);
    if (validHighlights.length === 0) return text;

    const escaped = validHighlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) => {
      const isMatch = validHighlights.some((h) => h.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <span key={`${keyPrefix}_${i}`} className="hl-yellow font-semibold">
          {part}
        </span>
      ) : (
        part
      );
    });
  } catch {
    return text;
  }
};

/**
 * Renders both inline KaTeX ($...$) expressions and fluorescent highlights cleanly.
 */
const renderWithHighlights = (text: string, highlights?: string[]): React.ReactNode => {
  if (!text) return text;
  // Split inline $...$ LaTeX expressions (avoid currency like $10 followed by space)
  if (!text.includes('$')) {
    return renderHighlightChunk(text, highlights, 'plain');
  }
  const segments = text.split(/(\$[^$\n]{1,120}\$)/g);
  return segments.map((seg, idx) => {
    if (seg.startsWith('$') && seg.endsWith('$') && seg.length > 2) {
      return (
        <MathFormula
          key={`math_${idx}`}
          expression={seg}
          displayMode={false}
          className="inline-block align-middle mx-0.5 text-[0.92em]"
        />
      );
    }
    return <React.Fragment key={`txt_${idx}`}>{renderHighlightChunk(seg, highlights, `s${idx}`)}</React.Fragment>;
  });
};

/**
 * Formats "Key Term: explanation" or "Key Term - explanation" lines using
 * Scrib-inspired multi-ink contrast: Royal Blue lead-in label + Charcoal body ink.
 */
const renderMultiInkLine = (text: string, highlights?: string[]) => {
  if (!text) return null;
  const match = text.match(/^([A-Za-z0-9\s/()+.,'-]{2,46}?)\s*(?::|—|–|-\s)\s*(.+)$/);
  if (match && !match[1].toLowerCase().startsWith('http')) {
    const [, leadIn, rest] = match;
    return (
      <>
        <span className="font-bold ink-blue">{leadIn}: </span>
        <span className="ink-body">{renderWithHighlights(rest, highlights)}</span>
      </>
    );
  }
  return <span className="ink-body">{renderWithHighlights(text, highlights)}</span>;
};

const isCompactSection = (sec: Section): boolean => {
  const textLen = sec.content?.length || 0;
  const bulletCount = sec.bulletPoints?.length || 0;
  const maxBulletLen = (sec.bulletPoints || []).reduce((m, b) => Math.max(m, b.length), 0);
  return textLen <= 210 && bulletCount <= 6 && maxBulletLen <= 95;
};

type SectionRow =
  | { kind: 'single'; section: Section; index: number }
  | { kind: 'pair'; left: { section: Section; index: number }; right: { section: Section; index: number } };

const groupSectionsForLayout = (sections: Section[]): SectionRow[] => {
  const rows: SectionRow[] = [];
  let i = 0;
  while (i < sections.length) {
    const current = sections[i];
    const next = i + 1 < sections.length ? sections[i + 1] : null;
    if (next && isCompactSection(current) && isCompactSection(next)) {
      rows.push({
        kind: 'pair',
        left: { section: current, index: i },
        right: { section: next, index: i + 1 },
      });
      i += 2;
    } else {
      rows.push({ kind: 'single', section: current, index: i });
      i += 1;
    }
  }
  return rows;
};

export const VisualNotePage: React.FC<VisualNotePageProps> = ({
  content,
  style,
  paperStyle = 'plain',
  fontStyle = 'patrick',
  pageNumber,
  totalPages,
}) => {
  const seedPrefix = `p${pageNumber}_${content.topicTitle || 'notes'}`;

  let runningSectionNumber = 1;
  const defNumber = content.definition ? runningSectionNumber++ : null;
  const coreNumber = content.mainIdea || content.simpleExplanation ? runningSectionNumber++ : null;
  const sectionBaseNumber = runningSectionNumber;

  // Build quick visual flow links at the top of the page
  const conceptLinks: { label: string; colorClass: string }[] = [];
  if (content.definition) conceptLinks.push({ label: 'Definition', colorClass: 'border-rose-300 bg-rose-50/70 text-[#9f1239]' });
  if (content.mainIdea || content.simpleExplanation) conceptLinks.push({ label: 'Core Concept', colorClass: 'border-blue-300 bg-blue-50/70 text-[#1d4ed8]' });
  if (content.sections && content.sections.length > 0) {
    content.sections.slice(0, 2).forEach((s) => {
      conceptLinks.push({
        label: s.heading.length > 22 ? s.heading.slice(0, 20) + '…' : s.heading,
        colorClass: 'border-slate-300 bg-slate-50/80 text-[#1e293b]',
      });
    });
  }
  if (content.diagram) conceptLinks.push({ label: 'Diagram', colorClass: 'border-blue-300 bg-blue-50/70 text-[#1d4ed8]' });
  if (content.formula) conceptLinks.push({ label: 'Formula', colorClass: 'border-violet-300 bg-violet-50/70 text-[#6d28d9]' });
  if (content.example) conceptLinks.push({ label: 'Example', colorClass: 'border-emerald-300 bg-emerald-50/70 text-[#047857]' });
  if (content.algorithm?.length) conceptLinks.push({ label: 'Steps & Code', colorClass: 'border-blue-300 bg-blue-50/70 text-[#1d4ed8]' });

  const sectionRows = content.sections ? groupSectionsForLayout(content.sections) : [];

  const renderSectionBlock = (sec: Section, sidx: number) => {
    const theme = SECTION_INK_THEMES[sidx % SECTION_INK_THEMES.length];
    const displayNum = sectionBaseNumber + sidx;
    const badgeNum = CIRCLED_NUMS[displayNum - 1] || `${displayNum}.`;

    return (
      <div key={sidx} className="space-y-1.5">
        <div className="flex items-start gap-2">
          <span className={`text-lg font-bold leading-snug shrink-0 ${theme.text}`}>
            {badgeNum}
          </span>
          <div className="inline-block max-w-full">
            <h3
              className={`text-lg sm:text-xl font-bold ${theme.text}`}
              style={getHandwritingStyle(`${seedPrefix}_sec_h_${sidx}`, 'heading')}
            >
              {sec.heading}
              {sec.badge && (
                <span className={`text-xs font-sans font-semibold ml-2 px-2 py-0.5 rounded-full border align-middle ${theme.badge}`}>
                  {sec.badge}
                </span>
              )}
            </h3>
            <HandUnderline
              seed={`${seedPrefix}_sec_u_${sidx}`}
              strokeWidth={1.4}
              strokeColor="currentColor"
              className={theme.text}
            />
          </div>
        </div>

        <div className={`ml-2.5 pl-3.5 border-l-2 ${theme.rail} space-y-1.5`}>
          {sec.content && (
            <p
              className="text-[15.5px] sm:text-[17px] ink-body leading-snug"
              style={getHandwritingStyle(`${seedPrefix}_sec_c_${sidx}`, 'normal')}
            >
              {renderWithHighlights(sec.content, sec.highlights)}
            </p>
          )}

          {sec.bulletPoints && sec.bulletPoints.length > 0 && (
            <ul className="space-y-1 mt-1">
              {sec.bulletPoints.map((bp, bidx) => (
                <li
                  key={bidx}
                  className="text-[15px] sm:text-[16.5px] flex items-start gap-2.5 leading-snug"
                >
                  <span className={`${theme.bullet} font-bold text-base leading-none shrink-0 mt-1.5`}>
                    ▸
                  </span>
                  <span>{renderMultiInkLine(bp, sec.highlights)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      id={`visual-note-page-${pageNumber}`}
      className={`a4-page-container paper-${paperStyle} font-style-${fontStyle} relative p-7 sm:p-11 border border-slate-200/80 shadow-page overflow-hidden flex flex-col justify-between font-hand`}
      style={{ minHeight: '1130px' }}
    >
      {/* Top Header & Content Flow */}
      <div className="w-full">
        {/* Top Student Header Margin / Meta Line */}
        <div className="flex items-center justify-between border-b border-blue-900/20 pb-2 mb-5 text-sm ink-muted">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className="font-bold ink-blue tracking-wide px-2 py-0.5 rounded bg-blue-50/70 border border-blue-200/70"
              style={getHandwritingStyle(`${seedPrefix}_meta_cat`, 'subtle')}
            >
              {content.categoryBadge || 'Study Notes'}
            </span>
            {content.difficultyLevel && (
              <span className="font-semibold ink-crimson">
                • {content.difficultyLevel}
              </span>
            )}
            {content.pagePartTitle && (
              <span className="font-semibold ink-muted">
                ({content.pagePartTitle})
              </span>
            )}
          </div>

          <div className="text-right flex items-center gap-3 shrink-0">
            {content.isContinuation && (
              <span className="text-xs italic ink-muted">
                [Continued from Page {pageNumber - 1}]
              </span>
            )}
            <span className="font-bold ink-title text-base">
              Page {pageNumber} of {totalPages}
            </span>
          </div>
        </div>

        {/* 1. Centered Multi-Ink Handwritten Title (Scrib-Inspired Header) */}
        <div className="mb-4 text-center">
          <div className="inline-block max-w-full">
            <h1
              className="text-2xl sm:text-3xl font-bold ink-title tracking-tight leading-tight px-2"
              style={getHandwritingStyle(`${seedPrefix}_title`, 'heading')}
            >
              {content.topicTitle}
            </h1>
            <HandUnderline
              seed={`${seedPrefix}_title_u`}
              isDouble={true}
              strokeWidth={2.1}
              strokeColor="currentColor"
              className="mt-1 ink-title"
            />
          </div>

          {content.topicSubtitle && (
            <p
              className="text-lg sm:text-xl ink-muted mt-1.5 italic"
              style={getHandwritingStyle(`${seedPrefix}_subtitle`, 'normal')}
            >
              {content.topicSubtitle}
            </p>
          )}

          {/* Visual Concept Link Map */}
          {conceptLinks.length >= 2 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs font-sans">
              {conceptLinks.map((node, idx) => (
                <React.Fragment key={idx}>
                  <span className={`px-2 py-0.5 rounded-full border font-semibold ${node.colorClass}`}>
                    {node.label}
                  </span>
                  {idx < conceptLinks.length - 1 && (
                    <span className="ink-muted font-bold">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* 2. Definition & Core Intuition (Multi-Ink Linked Flow) */}
        {(content.definition || content.purpose || content.mainIdea || content.simpleExplanation) && (
          <div className="mb-5 space-y-4">
            {content.definition && (
              <div>
                <div className="flex items-start gap-2 mb-1">
                  <span className="text-lg font-bold ink-crimson shrink-0">
                    {CIRCLED_NUMS[(defNumber || 1) - 1] || '1.'}
                  </span>
                  <div className="inline-block">
                    <h3
                      className="text-lg sm:text-xl font-bold ink-crimson"
                      style={getHandwritingStyle(`${seedPrefix}_def_h`, 'heading')}
                    >
                      Definition &amp; Foundations
                    </h3>
                    <HandUnderline seed={`${seedPrefix}_def_u`} strokeWidth={1.5} strokeColor="currentColor" className="ink-crimson" />
                  </div>
                </div>
                <div className="ml-2.5 pl-3.5 border-l-2 border-rose-300/80 space-y-1.5">
                  <p
                    className="text-[15.5px] sm:text-[17px] ink-body leading-snug"
                    style={getHandwritingStyle(`${seedPrefix}_def_body`, 'normal')}
                  >
                    {renderWithHighlights(content.definition)}
                  </p>
                  {content.purpose && (
                    <p
                      className="text-[15px] sm:text-[16.5px] leading-snug"
                      style={getHandwritingStyle(`${seedPrefix}_def_purp`, 'normal')}
                    >
                      <span className="font-bold ink-blue">↳ Purpose: </span>
                      <span className="ink-body">{renderWithHighlights(content.purpose)}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {(content.mainIdea || content.simpleExplanation) && (
              <div>
                <div className="flex items-start gap-2 mb-1">
                  <span className="text-lg font-bold ink-blue shrink-0">
                    {CIRCLED_NUMS[(coreNumber || 2) - 1] || '2.'}
                  </span>
                  <div className="inline-block">
                    <h3
                      className="text-lg sm:text-xl font-bold ink-blue"
                      style={getHandwritingStyle(`${seedPrefix}_core_h`, 'heading')}
                    >
                      Core Concept &amp; Intuition
                    </h3>
                    <HandUnderline seed={`${seedPrefix}_core_u`} strokeWidth={1.5} strokeColor="currentColor" className="ink-blue" />
                  </div>
                </div>
                <div className="ml-2.5 pl-3.5 border-l-2 border-blue-300/80">
                  <p
                    className="text-[15.5px] sm:text-[17px] ink-body leading-snug"
                    style={getHandwritingStyle(`${seedPrefix}_core_body`, 'normal')}
                  >
                    {renderWithHighlights(content.mainIdea || content.simpleExplanation || '')}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. Structured Topic Sections (Smart Single or Side-by-Side Paired Layout) */}
        {sectionRows.length > 0 && (
          <div className="mb-5 space-y-5">
            {sectionRows.map((row, rIdx) => {
              if (row.kind === 'pair') {
                return (
                  <div
                    key={rIdx}
                    className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1 items-start"
                  >
                    <div className="md:pr-3 md:border-r md:border-dashed md:border-slate-300/80">
                      {renderSectionBlock(row.left.section, row.left.index)}
                    </div>
                    <div>
                      {renderSectionBlock(row.right.section, row.right.index)}
                    </div>
                  </div>
                );
              }
              return renderSectionBlock(row.section, row.index);
            })}
          </div>
        )}

        {/* 4. Hand-drawn Diagram */}
        {content.diagram && (
          <div className="my-5">
            <DiagramRenderer diagram={content.diagram} style={style} />
          </div>
        )}

        {/* 5. Structured Comparison Table */}
        {content.comparisonTable && (
          <HandwrittenTable
            table={content.comparisonTable}
            seed={`${seedPrefix}_table`}
          />
        )}

        {/* 6. Formula / Equation in Indigo Multi-Ink Box */}
        {content.formula && (
          <HandwrittenBox
            seed={`${seedPrefix}_formula_box`}
            strokeColor="#6d28d9"
            className="my-5"
            padding="p-4 sm:p-5"
          >
            <div className="text-center">
              <div
                className="text-base sm:text-lg font-bold ink-purple mb-1.5"
                style={getHandwritingStyle(`${seedPrefix}_form_title`, 'heading')}
              >
                ∑ {content.formula.title || 'Mathematical Formulation'}
              </div>
              <div className="py-2 my-1 overflow-x-auto max-w-full">
                <MathFormula
                  expression={content.formula.latex || content.formula.expression}
                  className="text-xl sm:text-2xl font-bold ink-title"
                />
              </div>
              {content.formula.explanation && (
                <p className="text-base sm:text-lg ink-body mt-1.5">
                  {content.formula.explanation}
                </p>
              )}
              {content.formula.variables && content.formula.variables.length > 0 && (
                <div className="mt-3 pt-2 border-t border-dashed border-violet-400/40 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-sm sm:text-base">
                  {content.formula.variables.map((v, vi) => (
                    <div key={vi} className="flex items-center gap-1">
                      <span className="font-bold ink-blue font-mono">{v.symbol}</span>
                      <span className="ink-muted">→</span>
                      <span className="ink-body">{v.meaning}</span>
                      {v.unit && <span className="ink-muted">({v.unit})</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </HandwrittenBox>
        )}

        {/* 7. Worked Example (Emerald Ink Trace & Linked Result) */}
        {content.example && (
          <div className="my-5">
            <div className="flex items-start gap-2 mb-1.5">
              <span className="text-lg font-bold ink-green shrink-0">★</span>
              <div className="inline-block">
                <h4
                  className="text-lg sm:text-xl font-bold ink-green"
                  style={getHandwritingStyle(`${seedPrefix}_ex_title`, 'heading')}
                >
                  Example: {content.example.title}
                </h4>
                <HandUnderline seed={`${seedPrefix}_ex_u`} strokeWidth={1.4} strokeColor="currentColor" className="ink-green" />
              </div>
            </div>

            <div className="ml-2.5 pl-3.5 border-l-2 border-emerald-300/80 space-y-2">
              {content.example.scenario && (
                <p
                  className="text-base sm:text-lg ink-body italic"
                  style={getHandwritingStyle(`${seedPrefix}_ex_scen`, 'normal')}
                >
                  {content.example.scenario}
                </p>
              )}

              {content.example.stepByStep && content.example.stepByStep.length > 0 && (
                <div className="space-y-1">
                  {content.example.stepByStep.map((s, si) => (
                    <div
                      key={si}
                      className="text-base sm:text-lg flex items-start gap-2 py-0.5"
                    >
                      <span className="font-bold ink-green shrink-0 font-mono">→</span>
                      <span className="leading-snug">{renderMultiInkLine(s)}</span>
                    </div>
                  ))}
                </div>
              )}

              {content.example.outputOrResult && (
                <div className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50/80 border border-emerald-300/70 text-base sm:text-lg font-bold text-[#047857]">
                  <span>↳ Result:</span>
                  <span>{content.example.outputOrResult}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 8. Algorithm & Pseudocode (Royal Blue Ink Flow) */}
        {((content.algorithm && content.algorithm.length > 0) || content.pseudocode) && (
          <div className="my-5 space-y-3">
            {content.algorithm && content.algorithm.length > 0 && (
              <div>
                <div className="flex items-start gap-2 mb-1.5">
                  <span className="text-lg font-bold ink-blue shrink-0">⚙</span>
                  <div className="inline-block">
                    <h4
                      className="text-lg sm:text-xl font-bold ink-blue"
                      style={getHandwritingStyle(`${seedPrefix}_algo_h`, 'heading')}
                    >
                      Algorithm Steps
                    </h4>
                    <HandUnderline seed={`${seedPrefix}_algo_u`} strokeWidth={1.4} strokeColor="currentColor" className="ink-blue" />
                  </div>
                </div>
                <div className="ml-2.5 pl-3.5 border-l-2 border-blue-300/80 space-y-2 mt-1.5">
                  {content.algorithm.map((step, idx) => {
                    const stepText = step.instruction || step.action || '';
                    const stepNote = step.note || step.explanation || '';
                    const num = step.stepNumber || idx + 1;
                    return (
                      <div
                        key={idx}
                        className="text-base sm:text-lg flex items-start gap-2.5 py-1"
                      >
                        <span className="font-bold text-[#1d4ed8] shrink-0 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full text-xs sm:text-sm">
                          {CIRCLED_NUMS[num - 1] || `Step ${num}`}
                        </span>
                        <div className="flex-1 leading-snug">
                          <span className="font-bold ink-title">{stepText}</span>
                          {stepNote && (
                            <div className="text-sm sm:text-base ink-body mt-0.5">
                              <span className="ink-green font-bold">↳ </span>
                              {stepNote}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {content.pseudocode && (
              <HandwrittenBox
                seed={`${seedPrefix}_pseudo_box`}
                strokeColor="#1d4ed8"
                className="my-3"
                padding="p-3.5 sm:p-4 pb-4 sm:pb-5"
              >
                <div className="text-xs font-mono font-bold uppercase tracking-wider ink-blue mb-1 border-b border-blue-200/70 pb-1">
                  Pseudocode Implementation
                </div>
                <pre
                  className="font-mono text-sm sm:text-base ink-body overflow-x-auto leading-relaxed whitespace-pre-wrap py-1"
                >
                  {content.pseudocode}
                </pre>
              </HandwrittenBox>
            )}
          </div>
        )}

        {/* 9. Complexity Summary (Multi-Ink Time / Space Badges) */}
        {content.complexity && (
          <div className="my-4 p-3 bg-blue-50/50 rounded-xl border border-blue-200/80">
            <div className="flex flex-wrap items-center gap-2 text-base sm:text-lg">
              <span className="font-bold ink-crimson">Complexity:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[#9f1239] font-bold text-sm sm:text-base">
                Time: {content.complexity.timeWorst || content.complexity.timeAverage}
              </span>
              <span className="ink-muted">•</span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[#1d4ed8] font-bold text-sm sm:text-base">
                Space: {content.complexity.space}
              </span>
            </div>
            {content.complexity.explanation && (
              <p className="text-sm sm:text-base ink-body mt-1.5">
                <span className="ink-green font-bold">↳ </span>
                {content.complexity.explanation}
              </p>
            )}
          </div>
        )}

        {/* 10. Advantages & Limitations (Side-by-Side 2-Color Comparison) */}
        {((content.advantages && content.advantages.length > 0) || (content.limitations && content.limitations.length > 0)) && (
          <div className="my-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {content.advantages && content.advantages.length > 0 && (
              <div className="p-3 rounded-xl border border-emerald-200/70 bg-emerald-50/30 space-y-1">
                <span className="font-bold text-base sm:text-lg ink-green">
                  ✓ Key Advantages
                </span>
                <ul className="space-y-1.5 pl-1 mt-1">
                  {content.advantages.map((adv, ai) => (
                    <li
                      key={ai}
                      className="text-base sm:text-lg flex items-start gap-2 leading-snug"
                    >
                      <span className="text-emerald-700 font-bold shrink-0">✓</span>
                      <span>{renderMultiInkLine(adv)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {content.limitations && content.limitations.length > 0 && (
              <div className="p-3 rounded-xl border border-rose-200/70 bg-rose-50/30 space-y-1">
                <span className="font-bold text-base sm:text-lg ink-crimson">
                  ✗ Limitations / Trade-offs
                </span>
                <ul className="space-y-1.5 pl-1 mt-1">
                  {content.limitations.map((lim, li) => (
                    <li
                      key={li}
                      className="text-base sm:text-lg flex items-start gap-2 leading-snug"
                    >
                      <span className="text-rose-700 font-bold shrink-0">✗</span>
                      <span>{renderMultiInkLine(lim)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer: Hand-Drawn Functional Note Box for Key Takeaways / Exam Tips */}
      <div className="w-full mt-5 pt-3 border-t border-blue-900/20">
        {(content.keyPoints?.length || content.quickTakeaways?.length || content.examTips?.length) ? (
          <HandwrittenBox
            seed={`${seedPrefix}_footer_box`}
            strokeColor="#1e3a8a"
            className="my-1"
            padding="p-3.5 sm:p-4"
          >
            <div className="space-y-2.5">
              {((content.keyPoints && content.keyPoints.length > 0) || (content.quickTakeaways && content.quickTakeaways.length > 0)) && (
                <div>
                  <span className="font-bold text-base sm:text-lg ink-crimson">
                    ★ Key Takeaways:
                  </span>
                  <ul className="space-y-1.5 pl-2 mt-1.5">
                    {content.keyPoints && content.keyPoints.length > 0
                      ? content.keyPoints.slice(0, 4).map((kp, kpi) => (
                          <li
                            key={kpi}
                            className="text-base sm:text-lg flex items-start gap-2.5 leading-snug"
                          >
                            <span className="ink-blue font-bold shrink-0 mt-0.5">→</span>
                            <span>{renderMultiInkLine(kp.point)}</span>
                          </li>
                        ))
                      : content.quickTakeaways?.slice(0, 4).map((qt, qti) => (
                          <li
                            key={qti}
                            className="text-base sm:text-lg flex items-start gap-2.5 leading-snug"
                          >
                            <span className="ink-blue font-bold shrink-0 mt-0.5">→</span>
                            <span>{renderMultiInkLine(qt)}</span>
                          </li>
                        ))}
                  </ul>
                </div>
              )}

              {content.examTips && content.examTips.length > 0 && content.examTips[0].tip && (
                <div className="relative mt-3 p-3.5 sm:p-4 rounded-xl sticky-note-yellow text-[#78350f]">
                  {/* Frosted Tape at top center */}
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 bg-white/70 backdrop-blur-xs border border-white/50 shadow-xs rotate-[-1deg] rounded-xs pointer-events-none" />

                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-amber-900 text-xs tracking-wider uppercase bg-amber-200/70 px-2 py-0.5 rounded">
                      💡 High-Yield Exam Tip:
                    </span>
                  </div>
                  <div className="mt-1 text-base sm:text-lg text-amber-950 font-medium leading-snug">
                    {content.examTips[0].tip}
                  </div>
                  {content.examTips[0].mnemonic && (
                    <div className="mt-2 text-sm sm:text-base font-bold text-amber-900 bg-amber-100/90 border border-amber-300/60 px-2.5 py-0.5 rounded inline-block shadow-2xs">
                      Mnemonic: {content.examTips[0].mnemonic}
                    </div>
                  )}
                </div>
              )}
            </div>
          </HandwrittenBox>
        ) : null}

        {/* Continuation Note */}
        {content.continuesOnNextPage && (
          <div
            className="text-right text-base font-bold ink-blue mt-2 italic"
            style={getHandwritingStyle(`${seedPrefix}_cont_ftr`, 'subtle')}
          >
            Notes continue on next page →
          </div>
        )}
      </div>
    </div>
  );
};
