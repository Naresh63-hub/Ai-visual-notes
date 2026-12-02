import React from 'react';
import DOMPurify from 'dompurify';
import { DiagramData, NoteStyle } from '../../types';
import { HandUnderline } from '../handwritten/HandUnderline';
import { getHandwritingStyle } from '../../utils/handwritingVariation';

interface DiagramRendererProps {
  diagram: DiagramData | undefined;
  style: NoteStyle;
}

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({ diagram }) => {
  if (!diagram) return null;

  const titleSeed = `diag_${diagram.title || 'diagram'}`;

  if (diagram.rawSvg) {
    const sanitizedSvg = DOMPurify.sanitize(diagram.rawSvg, {
      USE_PROFILES: { svg: true, svgFilters: true }
    });

    return (
      <div className="w-full my-4">
        {diagram.title && (
          <div className="mb-2 flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-current ink-blue text-xs font-bold shrink-0">
              ◈
            </span>
            <div className="inline-block">
              <h4
                className="font-hand font-bold text-lg sm:text-xl ink-blue tracking-wide"
                style={getHandwritingStyle(titleSeed, 'heading')}
              >
                {diagram.title}
              </h4>
              <HandUnderline seed={`${titleSeed}_u`} strokeWidth={1.3} strokeColor="currentColor" className="ink-blue" />
            </div>
          </div>
        )}

        <div
          className="w-full overflow-x-auto my-2 flex justify-center items-center bg-white/95 rounded-xl border border-slate-200/80 p-2 shadow-2xs"
          dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
        />

        {diagram.caption && (
          <p
            className="font-hand text-sm sm:text-base ink-muted mt-1.5 text-center italic px-4"
            style={getHandwritingStyle(`${titleSeed}_caption`, 'subtle')}
          >
            ↳ {diagram.caption}
          </p>
        )}
      </div>
    );
  }

  return null;
};
