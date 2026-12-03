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

/**
 * Renders inline KaTeX ($...$) cleanly inside plain text without breaking words.
 */
const renderInlineMath = (text: string): React.ReactNode => {
  if (!text) return text;
  if (!text.includes('$')) return text;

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
    return <React.Fragment key={`txt_${idx}`}>{seg}</React.Fragment>;
  });
};

/**
 * Formats "Key Term: explanation" or "Key Term - explanation" lines using
 * Scrib-inspired 2-ink contrast: Royal Blue lead-in label + Charcoal body ink.
 */
const renderMultiInkLine = (text: string): React.ReactNode => {
  if (!text) return null;
  const match = text.match(/^([A-Za-z0-9\s/()+.,'-]{2,46}?)\s*(?::|—|–|-\s)\s*(.+)$/);
  if (match && !match[1].toLowerCase().startsWith('http')) {
    const [, leadIn, rest] = match;
    return (
      <>
        <span className="font-semibold ink-blue">{leadIn}</span>
        <span className="ink-muted"> — </span>
        <span className="ink-body">{renderInlineMath(rest)}</span>
      </>
    );
  }
  return <span className="ink-body">{renderInlineMath(text)}</span>;
};

const isCompactSection = (sec: Section): boolean => {
  const textLen = sec.content?.length || 0;
  const bulletCount = sec.bulletPoints?.length || 0;
  const maxBulletLen = (sec.bulletPoints || []).reduce((m, b) => Math.max(m, b.length), 0);
  return textLen <= 190 && bulletCount <= 5 && maxBulletLen <= 85;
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
  const extraBaseNumber = sectionBaseNumber + (content.sections?.length || 0);

  let nextHeadingNum = extraBaseNumber;
  const exampleNumber = content.example ? nextHeadingNum++ : null;
  const algoNumber = content.algorithm?.length ? nextHeadingNum++ : null;

  const sectionRows = content.sections ? groupSectionsForLayout(content.sections) : [];

  const renderSectionBlock = (sec: Section, sidx: number) => {
    const displayNum = sectionBaseNumber + sidx;
    // Alternate subtly between Deep Blue and Maroon/Crimson ink headings like neat human notes
    const headingInk = sidx % 2 === 0 ? 'ink-crimson' : 'ink-blue';

    return (
      <div key={sidx} className="space-y-1.5">
        <div className="inline-block max-w-full">
          <h3
            className={`text-lg sm:text-[19px] font-bold ${headingInk} leading-snug`}
            style={getHandwritingStyle(`${seedPrefix}_sec_h_${sidx}`, 'heading')}
          >
            {displayNum}. {sec.heading}
          </h3>
          <HandUnderline
            seed={`${seedPrefix}_sec_u_${sidx}`}
            strokeWidth={1.3}
            strokeColor="currentColor"
            className={headingInk}
          />
        </div>

        <div className="pl-3 sm:pl-4 space-y-1.5">
          {sec.content && (
            <p className="text-[14.5px] sm:text-[15.5px] ink-body leading-relaxed">
              {renderInlineMath(sec.content)}
            </p>
          )}

          {sec.bulletPoints && sec.bulletPoints.length > 0 && (
            <ul className="space-y-1 mt-1">
              {sec.bulletPoints.map((bp, bidx) => (
                <li
                  key={bidx}
                  className="text-[14px] sm:text-[15px] flex items-start gap-2 leading-relaxed"
                >
                  <span className={`${headingInk} font-bold shrink-0 mt-0.5`}>•</span>
                  <span>{renderMultiInkLine(bp)}</span>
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
      className={`a4-page-container paper-${paperStyle} font-style-${fontStyle} relative px-7 py-6 sm:px-11 sm:py-8 border border-slate-200/80 shadow-page overflow-hidden flex flex-col justify-between font-hand`}
      style={{ minHeight: '1130px' }}
    >
      {/* Top Header & Content Flow */}
      <div className="w-full">
        {/* Minimal Meta Line (no extra pills) */}
        <div className="flex items-center justify-between text-xs sm:text-sm ink-muted pb-1.5 mb-3 border-b border-slate-200/70">
          <span>
            {content.categoryBadge || 'Study Notes'}
            {pageNumber > 1 && content.topicTitle ? ` — ${content.topicTitle}` : ''}
          </span>
          <span className="font-semibold ink-title">
            Page {pageNumber} of {totalPages}
          </span>
        </div>

        {/* 1. Centered Double-Underlined Title (Page 1 only; compact continuation header on Page 2+) */}
        {pageNumber === 1 ? (
          <div className="mb-4 text-center">
            <div className="inline-block max-w-full">
              <h1
                className="text-2xl sm:text-3xl font-bold ink-title tracking-normal leading-tight px-2"
                style={getHandwritingStyle(`${seedPrefix}_title`, 'heading')}
              >
                {content.topicTitle}
              </h1>
              <HandUnderline
                seed={`${seedPrefix}_title_u`}
                isDouble={true}
                strokeWidth={1.8}
                strokeColor="currentColor"
                className="mt-0.5 ink-title"
              />
            </div>
          </div>
        ) : (
          <div className="mb-3 text-center">
            <h2 className="text-xl sm:text-2xl font-bold ink-title inline-block">
              {content.topicTitle} <span className="text-sm font-normal ink-muted">(cont.)</span>
            </h2>
            <HandUnderline
              seed={`${seedPrefix}_title_cont_u`}
              strokeWidth={1.4}
              strokeColor="currentColor"
              className="mt-0.5 ink-title max-w-xs mx-auto"
            />
          </div>
        )}

        {/* 2. Definition & Core Concept */}
        {(content.definition || content.purpose || content.mainIdea || content.simpleExplanation) && (
          <div className="mb-4 space-y-3">
            {content.definition && (
              <div>
                <div className="inline-block mb-1">
                  <h3
                    className="text-lg sm:text-[19px] font-bold ink-blue"
                    style={getHandwritingStyle(`${seedPrefix}_def_h`, 'heading')}
                  >
                    {defNumber}. Introduction
                  </h3>
                  <HandUnderline seed={`${seedPrefix}_def_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-blue" />
                </div>
                <div className="pl-3 sm:pl-4 space-y-1">
                  <p className="text-[14.5px] sm:text-[15.5px] ink-body leading-relaxed">
                    {renderInlineMath(content.definition)}
                  </p>
                  {content.purpose && (
                    <p className="text-[14px] sm:text-[15px] leading-relaxed">
                      <span className="font-semibold ink-blue">Purpose: </span>
                      <span className="ink-body">{renderInlineMath(content.purpose)}</span>
                    </p>
                  )}
                </div>
              </div>
            )}

            {(content.mainIdea || content.simpleExplanation) && (
              <div>
                <div className="inline-block mb-1">
                  <h3
                    className="text-lg sm:text-[19px] font-bold ink-crimson"
                    style={getHandwritingStyle(`${seedPrefix}_core_h`, 'heading')}
                  >
                    {coreNumber}. Core Concept
                  </h3>
                  <HandUnderline seed={`${seedPrefix}_core_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-crimson" />
                </div>
                <p className="pl-3 sm:pl-4 text-[14.5px] sm:text-[15.5px] ink-body leading-relaxed">
                  {renderInlineMath(content.mainIdea || content.simpleExplanation || '')}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 3. Structured Topic Sections */}
        {sectionRows.length > 0 && (
          <div className="mb-4 space-y-3.5">
            {sectionRows.map((row, rIdx) => {
              if (row.kind === 'pair') {
                return (
                  <div
                    key={rIdx}
                    className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start"
                  >
                    <div className="md:pr-3 md:border-r md:border-dashed md:border-slate-300/70">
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

        {/* 4. Compact Hand-Drawn Diagram */}
        {content.diagram && (
          <div className="my-3.5">
            <DiagramRenderer diagram={content.diagram} style={style} />
          </div>
        )}

        {/* 5. Clean Comparison Table */}
        {content.comparisonTable && (
          <HandwrittenTable
            table={content.comparisonTable}
            seed={`${seedPrefix}_table`}
          />
        )}

        {/* 6. Formula / Equation */}
        {content.formula && (
          <HandwrittenBox
            seed={`${seedPrefix}_formula_box`}
            strokeColor="#1e3a8a"
            className="my-3.5"
            padding="p-3 sm:p-4"
          >
            <div className="text-center">
              <div className="text-sm sm:text-base font-bold ink-crimson mb-1">
                {content.formula.title || 'Mathematical Formulation'}
              </div>
              <div className="py-1.5 overflow-x-auto max-w-full">
                <MathFormula
                  expression={content.formula.latex || content.formula.expression}
                  className="text-lg sm:text-xl font-bold ink-title"
                />
              </div>
              {content.formula.explanation && (
                <p className="text-[13.5px] sm:text-[14.5px] ink-body mt-1">
                  {renderInlineMath(content.formula.explanation)}
                </p>
              )}
              {content.formula.variables && content.formula.variables.length > 0 && (
                <div className="mt-2 pt-1.5 border-t border-dashed border-slate-300 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs sm:text-sm">
                  {content.formula.variables.map((v, vi) => (
                    <span key={vi}>
                      <span className="font-bold ink-blue font-mono">{v.symbol}</span>
                      <span className="ink-muted">: </span>
                      <span className="ink-body">{v.meaning}</span>
                      {v.unit && <span className="ink-muted"> ({v.unit})</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </HandwrittenBox>
        )}

        {/* 7. Worked Example */}
        {content.example && (
          <div className="my-3.5">
            <div className="inline-block mb-1">
              <h4
                className="text-lg sm:text-[19px] font-bold ink-green"
                style={getHandwritingStyle(`${seedPrefix}_ex_title`, 'heading')}
              >
                {exampleNumber}. Example: {content.example.title}
              </h4>
              <HandUnderline seed={`${seedPrefix}_ex_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-green" />
            </div>

            <div className="pl-3 sm:pl-4 space-y-1">
              {content.example.scenario && (
                <p className="text-[14px] sm:text-[15px] ink-body">
                  {renderInlineMath(content.example.scenario)}
                </p>
              )}

              {content.example.stepByStep && content.example.stepByStep.length > 0 && (
                <ol className="space-y-0.5 pl-1">
                  {content.example.stepByStep.map((s, si) => (
                    <li
                      key={si}
                      className="text-[14px] sm:text-[15px] flex items-start gap-2 leading-relaxed"
                    >
                      <span className="font-semibold ink-blue shrink-0">{si + 1}.</span>
                      <span>{renderMultiInkLine(s)}</span>
                    </li>
                  ))}
                </ol>
              )}

              {content.example.outputOrResult && (
                <div className="pt-1 text-[14.5px] sm:text-[15.5px] font-semibold ink-green">
                  Result: <span className="ink-body font-normal">{renderInlineMath(content.example.outputOrResult)}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 8. Algorithm & Pseudocode */}
        {((content.algorithm && content.algorithm.length > 0) || content.pseudocode) && (
          <div className="my-3.5 space-y-2.5">
            {content.algorithm && content.algorithm.length > 0 && (
              <div>
                <div className="inline-block mb-1">
                  <h4
                    className="text-lg sm:text-[19px] font-bold ink-blue"
                    style={getHandwritingStyle(`${seedPrefix}_algo_h`, 'heading')}
                  >
                    {algoNumber}. Algorithm Steps
                  </h4>
                  <HandUnderline seed={`${seedPrefix}_algo_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-blue" />
                </div>
                <ol className="pl-3 sm:pl-4 space-y-1 mt-1">
                  {content.algorithm.map((step, idx) => {
                    const stepText = step.instruction || step.action || '';
                    const stepNote = step.note || step.explanation || '';
                    const num = step.stepNumber || idx + 1;
                    return (
                      <li key={idx} className="text-[14px] sm:text-[15px] leading-relaxed flex items-start gap-2">
                        <span className="font-semibold ink-blue shrink-0">{num}.</span>
                        <div>
                          <span className="font-semibold ink-title">{stepText}</span>
                          {stepNote && (
                            <span className="ink-body"> — {renderInlineMath(stepNote)}</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {content.pseudocode && (
              <HandwrittenBox
                seed={`${seedPrefix}_pseudo_box`}
                strokeColor="#1e3a8a"
                className="my-2"
                padding="p-3 sm:p-3.5"
              >
                <pre className="font-mono text-xs sm:text-sm ink-body overflow-x-auto leading-relaxed whitespace-pre-wrap">
                  {content.pseudocode}
                </pre>
              </HandwrittenBox>
            )}
          </div>
        )}

        {/* 9. Complexity Summary */}
        {content.complexity && (
          <div className="my-3 pl-3 sm:pl-4 text-[14.5px] sm:text-[15.5px]">
            <span className="font-bold ink-crimson">Complexity: </span>
            <span className="font-semibold ink-blue">Time: </span>
            <span className="ink-body">{content.complexity.timeWorst || content.complexity.timeAverage}</span>
            <span className="ink-muted"> | </span>
            <span className="font-semibold ink-blue">Space: </span>
            <span className="ink-body">{content.complexity.space}</span>
          </div>
        )}

        {/* 10. Advantages & Limitations */}
        {((content.advantages && content.advantages.length > 0) || (content.limitations && content.limitations.length > 0)) && (
          <div className="my-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {content.advantages && content.advantages.length > 0 && (
              <div>
                <h4 className="font-bold text-base sm:text-lg ink-green mb-1">Advantages</h4>
                <ul className="space-y-0.5 pl-2">
                  {content.advantages.map((adv, ai) => (
                    <li key={ai} className="text-[14px] sm:text-[15px] flex items-start gap-2 leading-relaxed">
                      <span className="ink-green font-bold shrink-0">•</span>
                      <span>{renderMultiInkLine(adv)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {content.limitations && content.limitations.length > 0 && (
              <div>
                <h4 className="font-bold text-base sm:text-lg ink-crimson mb-1">Limitations</h4>
                <ul className="space-y-0.5 pl-2">
                  {content.limitations.map((lim, li) => (
                    <li key={li} className="text-[14px] sm:text-[15px] flex items-start gap-2 leading-relaxed">
                      <span className="ink-crimson font-bold shrink-0">•</span>
                      <span>{renderMultiInkLine(lim)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer: Clean Key Takeaways & Exam Note (only shown when present) */}
      {(content.keyPoints?.length || content.quickTakeaways?.length || (content.examTips?.length && content.examTips[0]?.tip) || content.continuesOnNextPage) ? (
        <div className="w-full mt-4 pt-2 border-t border-slate-200/80">
          <div className="space-y-1.5 text-[13.5px] sm:text-[14.5px]">
            {((content.keyPoints && content.keyPoints.length > 0) || (content.quickTakeaways && content.quickTakeaways.length > 0)) && (
              <div>
                <span className="font-bold ink-crimson">Key Takeaways: </span>
                <ul className="space-y-0.5 pl-3 mt-0.5">
                  {content.keyPoints && content.keyPoints.length > 0
                    ? content.keyPoints.slice(0, 3).map((kp, kpi) => (
                        <li key={kpi} className="flex items-start gap-2 leading-snug">
                          <span className="ink-blue font-bold shrink-0">•</span>
                          <span>{renderMultiInkLine(kp.point)}</span>
                        </li>
                      ))
                    : content.quickTakeaways?.slice(0, 3).map((qt, qti) => (
                        <li key={qti} className="flex items-start gap-2 leading-snug">
                          <span className="ink-blue font-bold shrink-0">•</span>
                          <span>{renderMultiInkLine(qt)}</span>
                        </li>
                      ))}
                </ul>
              </div>
            )}

            {content.examTips && content.examTips.length > 0 && content.examTips[0].tip && (
              <div className="pt-1 text-[13.5px] sm:text-[14.5px] leading-snug">
                <span className="font-bold ink-blue">Exam Tip: </span>
                <span className="ink-body">{renderInlineMath(content.examTips[0].tip)}</span>
                {content.examTips[0].mnemonic && (
                  <span className="ink-crimson font-semibold ml-2">
                    ({content.examTips[0].mnemonic})
                  </span>
                )}
              </div>
            )}
          </div>

          {content.continuesOnNextPage && (
            <div className="text-right text-xs sm:text-sm font-semibold ink-blue mt-1">
              Continued on next page →
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
